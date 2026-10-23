namespace CustomProductBuilder.Api.Models;

public sealed class ShopSettings
{
    public int Id { get; set; }

    public decimal ShippingFlatRate { get; set; }

    public int MaxQuantity { get; set; }
}
