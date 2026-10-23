using CustomProductBuilder.Api.Models;

namespace CustomProductBuilder.Api.Dtos;

public sealed record ProductSummaryDto(int Id, string Name, string Description, decimal BasePrice);

public sealed record ColorOptionDto(int Id, string Name, string Hex, int SortOrder);

public sealed record SizeOptionDto(int Id, string Name, string Abbreviation, int SortOrder);

public sealed record DesignOptionDto(int Id, string Name, string ArtworkKey, int SortOrder);

public sealed record PriceAdjustmentDto(OptionType OptionType, int OptionId, decimal Amount);

public sealed record ProductOptionsDto(
    IReadOnlyList<ColorOptionDto> Colors,
    IReadOnlyList<SizeOptionDto> Sizes,
    IReadOnlyList<DesignOptionDto> Designs,
    IReadOnlyList<PriceAdjustmentDto> Adjustments,
    decimal ShippingFlatRate,
    int MaxQuantity);
