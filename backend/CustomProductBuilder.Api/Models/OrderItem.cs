namespace CustomProductBuilder.Api.Models;

public sealed class OrderItem
{
    public int Id { get; set; }

    public int OrderId { get; set; }

    public int ProductId { get; set; }

    public int ColorId { get; set; }

    public int SizeId { get; set; }

    public int DesignId { get; set; }

    public string ColorName { get; set; } = "";

    public string SizeName { get; set; } = "";

    public string DesignName { get; set; } = "";

    public int Quantity { get; set; }

    public decimal UnitPrice { get; set; }

    public decimal LineTotal { get; set; }
}
