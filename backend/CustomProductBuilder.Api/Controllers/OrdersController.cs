using CustomProductBuilder.Api.Dtos;
using CustomProductBuilder.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace CustomProductBuilder.Api.Controllers;

[ApiController]
[Route("api/orders")]
public sealed class OrdersController : ControllerBase
{
    private readonly IOrderService _orders;

    public OrdersController(IOrderService orders)
    {
        _orders = orders;
    }

    [HttpPost]
    public async Task<ActionResult<OrderDto>> Create(CreateOrderRequest request, CancellationToken cancellationToken)
    {
        var result = await _orders.CreateAsync(request, cancellationToken);
        if (!result.Succeeded || result.Order is null)
        {
            foreach (var error in result.Errors)
            {
                ModelState.AddModelError("items", error);
            }

            return ValidationProblem(ModelState);
        }

        return CreatedAtAction(nameof(Get), new { id = result.Order.Id }, result.Order);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDto>> Get(int id, CancellationToken cancellationToken)
    {
        var order = await _orders.GetAsync(id, cancellationToken);
        return order is null ? NotFound() : Ok(order);
    }
}
