using CustomProductBuilder.Api.Dtos;

namespace CustomProductBuilder.Api.Services;

public interface IProductService
{
    Task<IReadOnlyList<ProductSummaryDto>> ListAsync(CancellationToken cancellationToken);

    Task<ProductSummaryDto?> GetAsync(int id, CancellationToken cancellationToken);

    Task<ProductOptionsDto?> GetOptionsAsync(int id, CancellationToken cancellationToken);
}
