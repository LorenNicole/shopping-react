using CustomProductBuilder.Api.Models;

namespace CustomProductBuilder.Api.Services;

public sealed class PricingService : IPricingService
{
    public IReadOnlyDictionary<PriceAdjustmentKey, decimal> IndexAdjustments(IEnumerable<PriceAdjustment> adjustments)
    {
        return adjustments.ToDictionary(
            adjustment => new PriceAdjustmentKey(adjustment.OptionType, adjustment.OptionId),
            adjustment => adjustment.Amount);
    }

    public decimal UnitPrice(
        decimal basePrice,
        IReadOnlyDictionary<PriceAdjustmentKey, decimal> adjustments,
        int colorId,
        int sizeId,
        int designId)
    {
        var color = Adjustment(adjustments, OptionType.Color, colorId);
        var size = Adjustment(adjustments, OptionType.Size, sizeId);
        var design = Adjustment(adjustments, OptionType.Design, designId);
        return Round(basePrice + color + size + design);
    }

    public decimal LineTotal(decimal unitPrice, int quantity)
    {
        return Round(unitPrice * quantity);
    }

    private static decimal Adjustment(
        IReadOnlyDictionary<PriceAdjustmentKey, decimal> adjustments,
        OptionType optionType,
        int optionId)
    {
        return adjustments.TryGetValue(new PriceAdjustmentKey(optionType, optionId), out var amount)
            ? amount
            : 0m;
    }

    private static decimal Round(decimal amount)
    {
        return decimal.Round(amount, 2, MidpointRounding.AwayFromZero);
    }
}
