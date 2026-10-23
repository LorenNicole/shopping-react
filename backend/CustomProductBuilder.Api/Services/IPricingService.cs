using CustomProductBuilder.Api.Models;

namespace CustomProductBuilder.Api.Services;

public readonly record struct PriceAdjustmentKey(OptionType OptionType, int OptionId);

public interface IPricingService
{
    IReadOnlyDictionary<PriceAdjustmentKey, decimal> IndexAdjustments(IEnumerable<PriceAdjustment> adjustments);

    decimal UnitPrice(
        decimal basePrice,
        IReadOnlyDictionary<PriceAdjustmentKey, decimal> adjustments,
        int colorId,
        int sizeId,
        int designId);

    decimal LineTotal(decimal unitPrice, int quantity);
}
