using System.Text.Json;
using System.Text.Json.Serialization;
using CustomProductBuilder.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CustomProductBuilder.Api.Data;

public sealed class DbSeeder
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        Converters = { new JsonStringEnumConverter() },
    };

    private readonly AppDbContext _db;

    public DbSeeder(AppDbContext db)
    {
        _db = db;
    }

    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        if (await _db.Products.AnyAsync(cancellationToken))
        {
            return;
        }

        var products = await ReadAsync<List<ProductSeed>>("products.json", cancellationToken);
        var colors = await ReadAsync<List<ColorSeed>>("colors.json", cancellationToken);
        var sizes = await ReadAsync<List<SizeSeed>>("sizes.json", cancellationToken);
        var designs = await ReadAsync<List<DesignSeed>>("designs.json", cancellationToken);
        var pricing = await ReadAsync<PricingSeed>("pricing.json", cancellationToken);

        if (products.Count == 0)
        {
            throw new InvalidOperationException("Seed file products.json did not contain any products.");
        }

        _db.Products.AddRange(products.Select(product => new Product
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            BasePrice = product.BasePrice,
        }));

        _db.ProductColors.AddRange(colors.Select(color => new ProductColor
        {
            Id = color.Id,
            ProductId = color.ProductId,
            Name = color.Name,
            Hex = color.Hex,
            SortOrder = color.SortOrder,
        }));

        _db.ProductSizes.AddRange(sizes.Select(size => new ProductSize
        {
            Id = size.Id,
            ProductId = size.ProductId,
            Name = size.Name,
            Abbreviation = size.Abbreviation,
            SortOrder = size.SortOrder,
        }));

        _db.ArtworkDesigns.AddRange(designs.Select(design => new ArtworkDesign
        {
            Id = design.Id,
            ProductId = design.ProductId,
            Name = design.Name,
            ArtworkKey = design.ArtworkKey,
            SortOrder = design.SortOrder,
        }));

        _db.PriceAdjustments.AddRange(pricing.Adjustments.Select(adjustment => new PriceAdjustment
        {
            Id = adjustment.Id,
            ProductId = adjustment.ProductId,
            OptionType = adjustment.OptionType,
            OptionId = adjustment.OptionId,
            Amount = adjustment.Amount,
        }));

        _db.ShopSettings.Add(new ShopSettings
        {
            Id = 1,
            ShippingFlatRate = pricing.ShippingFlatRate,
            MaxQuantity = pricing.MaxQuantity,
        });

        await _db.SaveChangesAsync(cancellationToken);
    }

    private static async Task<T> ReadAsync<T>(string fileName, CancellationToken cancellationToken)
    {
        var path = Path.Combine(AppContext.BaseDirectory, "SeedData", fileName);
        await using var stream = File.OpenRead(path);
        var value = await JsonSerializer.DeserializeAsync<T>(stream, JsonOptions, cancellationToken);
        if (value is null)
        {
            throw new InvalidOperationException($"Seed file {fileName} was empty.");
        }

        return value;
    }
}
