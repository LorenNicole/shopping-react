using CustomProductBuilder.Api.Dtos;

namespace CustomProductBuilder.Api.Services;

public sealed class OrderResult
{
    private OrderResult(OrderDto? order, IReadOnlyList<string> errors)
    {
        Order = order;
        Errors = errors;
    }

    public OrderDto? Order { get; }

    public IReadOnlyList<string> Errors { get; }

    public bool Succeeded => Order is not null && Errors.Count == 0;

    public static OrderResult Success(OrderDto order)
    {
        return new OrderResult(order, []);
    }

    public static OrderResult Failure(string error)
    {
        return new OrderResult(null, [error]);
    }

    public static OrderResult Failure(IReadOnlyList<string> errors)
    {
        return new OrderResult(null, errors);
    }
}
