using CustomProductBuilder.Api.Data;
using CustomProductBuilder.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace CustomProductBuilder.Api.Services;

public sealed class ProductService : IProductService
{
    private readonly AppDbContext _db;

    public ProductService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<ProductSummaryDto>> ListAsync(CancellationToken cancellationToken)
    {
        return await _db.Products
            .AsNoTracking()
            .OrderBy(product => product.Id)
            .Select(product => new ProductSummaryDto(
                product.Id,
                product.Name,
                product.Description,
                product.BasePrice))
            .ToListAsync(cancellationToken);
    }

    public async Task<ProductSummaryDto?> GetAsync(int id, CancellationToken cancellationToken)
    {
        return await _db.Products
            .AsNoTracking()
            .Where(product => product.Id == id)
            .Select(product => new ProductSummaryDto(
                product.Id,
                product.Name,
                product.Description,
                product.BasePrice))
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<ProductOptionsDto?> GetOptionsAsync(int id, CancellationToken cancellationToken)
    {
        var exists = await _db.Products
            .AsNoTracking()
            .AnyAsync(product => product.Id == id, cancellationToken);
        if (!exists)
        {
            return null;
        }

        var colors = await _db.ProductColors
            .AsNoTracking()
            .Where(color => color.ProductId == id)
            .OrderBy(color => color.SortOrder)
            .Select(color => new ColorOptionDto(color.Id, color.Name, color.Hex, color.SortOrder))
            .ToListAsync(cancellationToken);

        var sizes = await _db.ProductSizes
            .AsNoTracking()
            .Where(size => size.ProductId == id)
            .OrderBy(size => size.SortOrder)
            .Select(size => new SizeOptionDto(size.Id, size.Name, size.Abbreviation, size.SortOrder))
            .ToListAsync(cancellationToken);

        var designs = await _db.ArtworkDesigns
            .AsNoTracking()
            .Where(design => design.ProductId == id)
            .OrderBy(design => design.SortOrder)
            .Select(design => new DesignOptionDto(design.Id, design.Name, design.ArtworkKey, design.SortOrder))
            .ToListAsync(cancellationToken);

        var adjustments = await _db.PriceAdjustments
            .AsNoTracking()
            .Where(adjustment => adjustment.ProductId == id)
            .OrderBy(adjustment => adjustment.OptionType)
            .ThenBy(adjustment => adjustment.OptionId)
            .Select(adjustment => new PriceAdjustmentDto(
                adjustment.OptionType,
                adjustment.OptionId,
                adjustment.Amount))
            .ToListAsync(cancellationToken);

        var settings = await _db.ShopSettings.AsNoTracking().SingleAsync(cancellationToken);

        return new ProductOptionsDto(
            colors,
            sizes,
            designs,
            adjustments,
            settings.ShippingFlatRate,
            settings.MaxQuantity);
    }
}
