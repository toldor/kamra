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
        var checkedIds = (await shopping.ListItemsAsync(householdId, cancellationToken))
            .Where(e => e.Item.Checked).Select(e => e.Item.IngredientId).ToList();
        if (checkedIds.Count == 0)
        {
            return new SubmitItemProposalsResponse([]);
        }

        // S4, ADR-0008 6.: the rows are read again inside their locks, so a second request finds them gone and a row
        // unchecked meanwhile stays on the list.
        await locks.LockAsync(householdId, checkedIds, cancellationToken);
        var visible = (await ingredients.ListVisibleAsync(householdId, null, cancellationToken)).ToDictionary(i => i.Id);
        var now = time.GetUtcNow();
        var today = Today.Of(now);
        var created = new List<(ItemProposal Proposal, Ingredient Ingredient)>();
        foreach (var ingredientId in checkedIds)
        {
            var item = await shopping.FindItemByIngredientAsync(householdId, ingredientId, cancellationToken);
            if (item is not { Checked: true })
            {
                continue;
            }

            // S3: the row's amount (none for a row without one) and the category's estimate, marked as estimated.
            var ingredient = visible[ingredientId];
            var estimate = Categories.EstimateExpiry(ingredient.DefaultCategory, today);
            created.Add((ItemProposal.Create(householdId, ingredient.Name, ingredient.Id, item.Amount, item.EnteredUnit, estimate,
                estimate is not null, null, now), ingredient));
            shopping.RemoveItem(item);
        }

        if (created.Count == 0)
        {
            return new SubmitItemProposalsResponse([]);
        }

        // One DbContext: this save commits the removed rows too, and ends the locks' transaction.
        proposals.AddRange(created.Select(c => c.Proposal));
        await proposals.SaveChangesAsync(cancellationToken);

        var stock = (await pantry.ListAsync(householdId, PantryFilter.None, cancellationToken)).ToLookup(e => e.Item.IngredientId);
        return new SubmitItemProposalsResponse([.. created.Select(c => SubmitItemProposals.Response(c.Proposal, c.Ingredient, false, stock))]);
    }
}
