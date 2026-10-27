namespace CustomProductBuilder.Api.Dtos;

public sealed class CreateOrderRequest
{
    public List<CreateOrderItemRequest> Items { get; set; } = [];
}

public sealed class CreateOrderItemRequest
{
    public int ProductId { get; set; }

    public int ColorId { get; set; }

    public int SizeId { get; set; }

    public int DesignId { get; set; }

    public int Quantity { get; set; }
}

public sealed record OrderItemDto(
    int ProductId,
    string ProductName,
    string ColorName,
    string SizeName,
    string DesignName,
    int Quantity,
    decimal UnitPrice,
    decimal LineTotal);

public sealed record OrderDto(
    int Id,
    decimal Subtotal,
    decimal Shipping,
    decimal Total,
    IReadOnlyList<OrderItemDto> Items);
