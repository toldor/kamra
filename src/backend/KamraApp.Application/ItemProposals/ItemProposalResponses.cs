using KamraApp.Application.Pantry;
using KamraApp.Application.ShoppingList;
using KamraApp.Domain.Ingredients;
using KamraApp.Domain.ItemProposals;
using KamraApp.Domain.Quantities;

namespace KamraApp.Application.ItemProposals;

// us2_minispec K4. UnitMismatch: the model's unit does not measure the ingredient ("3 darab paprika"), so Unit is
// null and the amount stays. InStock: the household's stock of the ingredient, from the database (the LLM gets none).
public sealed record ItemProposalResponse(
    Guid Id,
    string Text,
    Guid? IngredientId,
    string? IngredientName,
    Dimension? Dimension,
    decimal? Amount,
    Unit? Unit,
    bool UnitMismatch,
    DateOnly? ExpiryDate,
    bool ExpiryEstimated,
    string? ExpiryText,
    InStockResponse? InStock)
{
    public static ItemProposalResponse From(ItemProposal proposal, Ingredient? ingredient, bool unitMismatch, ILookup<Guid, PantryEntry> stock) =>
        new(proposal.Id, proposal.Text, ingredient?.Id, ingredient?.Name, ingredient?.Dimension, proposal.Amount, proposal.Unit, unitMismatch,
            proposal.ExpiryDate, proposal.ExpiryEstimated, proposal.ExpiryText, ingredient is null ? null : InStockResponse.Of(stock[ingredient.Id]));
}

// The total in the unit of the earliest expiring item, that item's expiry date, and the number of items
// (the card says "a legkorábbi" when there are several).
public sealed record InStockResponse(AmountResponse Amount, DateOnly EarliestExpiry, int ItemCount)
{
    // The total, in the unit of the earliest expiring item, with that item's expiry (ux_flows 1. flow, 3. lépés).
    public static InStockResponse? Of(IEnumerable<PantryEntry> entries)
    {
        var items = entries.Select(e => e.Item).ToList();
        if (items.Count == 0)
        {
            return null;
        }

        var earliest = items.MinBy(i => i.ExpiryDate)!;
        return new InStockResponse(AmountResponse.Of(items.Sum(i => i.Quantity), earliest.EnteredUnit)!, earliest.ExpiryDate, items.Count);
    }
}

public sealed record SubmitItemProposalsResponse(IReadOnlyList<ItemProposalResponse> Items)
{
    // The saved proposals of a sentence or of the checked shopping list rows, each with the household's stock of
    // its ingredient (from the database; the LLM gets none).
    public static async Task<SubmitItemProposalsResponse> WithStockAsync(
        IEnumerable<(ItemProposal Proposal, Ingredient? Ingredient, bool UnitMismatch)> created, IPantryRepository pantry, Guid householdId,
        CancellationToken cancellationToken)
    {
        var stock = (await pantry.ListAsync(householdId, PantryFilter.None, cancellationToken)).ToLookup(e => e.Item.IngredientId);
        return new SubmitItemProposalsResponse([.. created.Select(c => ItemProposalResponse.From(c.Proposal, c.Ingredient, c.UnitMismatch, stock))]);
    }
}

public sealed record ItemProposalAvailability(bool Enabled);

// ADR-0007: Created is false for a repeated approval, which returns the first one's pantry item (200 instead of 201).
public sealed record ApprovedItemProposal(PantryItemResponse Item, bool Created);
