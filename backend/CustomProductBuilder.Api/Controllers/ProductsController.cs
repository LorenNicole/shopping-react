using CustomProductBuilder.Api.Dtos;
using CustomProductBuilder.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace CustomProductBuilder.Api.Controllers;

[ApiController]
[Route("api/products")]
public sealed class ProductsController : ControllerBase
{
    private readonly IProductService _products;

    public ProductsController(IProductService products)
    {
        _products = products;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ProductSummaryDto>>> List(CancellationToken cancellationToken)
    {
        var products = await _products.ListAsync(cancellationToken);
        return Ok(products);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductSummaryDto>> Get(int id, CancellationToken cancellationToken)
    {
        var product = await _products.GetAsync(id, cancellationToken);
        return product is null ? NotFound() : Ok(product);
    }

    [HttpGet("{id:int}/options")]
    public async Task<ActionResult<ProductOptionsDto>> GetOptions(int id, CancellationToken cancellationToken)
    {
        var options = await _products.GetOptionsAsync(id, cancellationToken);
        return options is null ? NotFound() : Ok(options);
    }
}
