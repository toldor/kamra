using KamraApp.Application.Common;
using KamraApp.Application.Ingredients;
using KamraApp.Application.ItemProposals;
using KamraApp.Application.Pantry;

namespace KamraApp.Application.ShoppingList;

// Stretch 2 (pipaltak_minispec S1-S5): the checked rows become item proposals and leave the list in one save. The
// user completes and approves them on the Készlet page like a sentence's proposals (US-2); no LLM.
public sealed class ProposeCheckedItems(IShoppingListRepository shopping, IItemProposalRepository proposals, IIngredientRepository ingredients,
    IIngredientLocks locks, IPantryRepository pantry, ICurrentHousehold household, TimeProvider time)
{
    public Task<SubmitItemProposalsResponse> ExecuteAsync(CancellationToken cancellationToken)
    {
        // Red skeleton (spec-first): the dependencies are read only to keep the build green.
        _ = (shopping, proposals, ingredients, locks, pantry, household, time);
        throw new NotImplementedException();
    }
}
