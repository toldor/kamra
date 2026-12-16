using KamraApp.Application.Common;
using KamraApp.Application.Ingredients;
using KamraApp.Application.ItemProposals;
using KamraApp.Application.Pantry;
using KamraApp.Domain.Ingredients;
using KamraApp.Domain.ItemProposals;
using KamraApp.Domain.Pantry;

namespace KamraApp.Application.ShoppingList;

// Stretch 2 (pipaltak_minispec S1-S5): the checked rows become item proposals and leave the list in one save. The
// user completes and approves them on the Készlet page like a sentence's proposals (US-2); no LLM.
public sealed class ProposeCheckedItems(IShoppingListRepository shopping, IItemProposalRepository proposals, IIngredientRepository ingredients,
    IIngredientLocks locks, IPantryRepository pantry, ICurrentHousehold household, TimeProvider time)
{
    public async Task<SubmitItemProposalsResponse> ExecuteAsync(CancellationToken cancellationToken)
    {
        var householdId = household.HouseholdId;
        var names = (await shopping.ListItemsAsync(householdId, cancellationToken))
            .Where(e => e.Item.Checked).ToDictionary(e => e.Item.IngredientId, e => e.IngredientName);
        var created = new List<(ItemProposal Proposal, Ingredient? Ingredient, bool UnitMismatch)>();
        if (names.Count > 0)
        {
            // S4, ADR-0008 6.: the rows are read again inside their locks, so a second request finds them gone and a
            // row unchecked meanwhile stays on the list.
            await locks.LockAsync(householdId, names.Keys, cancellationToken);
            var visible = (await ingredients.ListVisibleAsync(householdId, null, cancellationToken)).ToDictionary(i => i.Id);
            var now = time.GetUtcNow();
            var today = Today.Of(now);
            foreach (var (ingredientId, name) in names)
            {
                var item = await shopping.FindItemByIngredientAsync(householdId, ingredientId, cancellationToken);
                if (item is not { Checked: true })
                {
                    continue;
                }

                // S3: the row's amount (none for a row without one) and the category's estimate, marked as estimated.
                // A retired ingredient is no longer visible: the proposal keeps the row's name without an ingredient,
                // and the user picks one on the card, as for a sentence's unmatched word.
                var ingredient = visible.GetValueOrDefault(ingredientId);
                var estimate = ingredient is null ? null : Categories.EstimateExpiry(ingredient.DefaultCategory, today);
                created.Add((ItemProposal.Create(householdId, name, ingredient?.Id, item.Amount, item.EnteredUnit, estimate,
                    estimate is not null, null, now), ingredient, false));
                shopping.RemoveItem(item);
            }
        }

        if (created.Count > 0)
        {
            // One DbContext: this save commits the removed rows too, and ends the locks' transaction.
            proposals.AddRange(created.Select(c => c.Proposal));
            await proposals.SaveChangesAsync(cancellationToken);
        }

        return await SubmitItemProposalsResponse.WithStockAsync(created, pantry, householdId, cancellationToken);
    }
}
