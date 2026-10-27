using CustomProductBuilder.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace CustomProductBuilder.Api.Tests;

public sealed class PricingServiceTests
{
    [Fact]
    public async Task White_small_and_mountain_line_stay_at_the_base_price()
    {
        await using var db = TestCatalog.Create();
        var pricing = new PricingService();
        var product = await db.Products.SingleAsync();
        var adjustments = pricing.IndexAdjustments(await db.PriceAdjustments.ToListAsync());

        var price = pricing.UnitPrice(product.BasePrice, adjustments, colorId: 1, sizeId: 1, designId: 1);

        Assert.Equal(28m, price);
    }

    [Fact]
    public async Task Navy_extra_large_and_wave_cost_39()
    {
        await using var db = TestCatalog.Create();
        var pricing = new PricingService();
        var product = await db.Products.SingleAsync();
        var adjustments = pricing.IndexAdjustments(await db.PriceAdjustments.ToListAsync());

        var price = pricing.UnitPrice(product.BasePrice, adjustments, colorId: 2, sizeId: 4, designId: 3);

        Assert.Equal(39m, price);
        Assert.Equal(78m, pricing.LineTotal(price, 2));
    }
}
