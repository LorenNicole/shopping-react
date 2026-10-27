using CustomProductBuilder.Api.Dtos;

namespace CustomProductBuilder.Api.Services;

public interface IOrderService
{
    Task<OrderResult> CreateAsync(CreateOrderRequest request, CancellationToken cancellationToken);

    Task<OrderDto?> GetAsync(int id, CancellationToken cancellationToken);
}
