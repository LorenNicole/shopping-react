using CustomProductBuilder.Api.Models;

namespace CustomProductBuilder.Api.Data;

internal sealed class ProductSeed
{
    public int Id { get; set; }

    public string Name { get; set; } = "";

    public string Description { get; set; } = "";

    public decimal BasePrice { get; set; }
}

internal sealed class ColorSeed
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public string Name { get; set; } = "";

    public string Hex { get; set; } = "";

    public int SortOrder { get; set; }
}

internal sealed class SizeSeed
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public string Name { get; set; } = "";

    public string Abbreviation { get; set; } = "";

    public int SortOrder { get; set; }
}

internal sealed class DesignSeed
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public string Name { get; set; } = "";

    public string ArtworkKey { get; set; } = "";

    public int SortOrder { get; set; }
}

internal sealed class PriceAdjustmentSeed
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public OptionType OptionType { get; set; }

    public int OptionId { get; set; }

    public decimal Amount { get; set; }
}

internal sealed class PricingSeed
{
    public decimal ShippingFlatRate { get; set; }

    public int MaxQuantity { get; set; }

    public List<PriceAdjustmentSeed> Adjustments { get; set; } = [];
}
