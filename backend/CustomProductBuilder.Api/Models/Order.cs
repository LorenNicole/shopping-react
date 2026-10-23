namespace CustomProductBuilder.Api.Models;

public sealed class Order
{
    public int Id { get; set; }

    public DateTime CreatedUtc { get; set; }

    public decimal Subtotal { get; set; }

    public decimal Shipping { get; set; }

    public decimal Total { get; set; }

    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
}
