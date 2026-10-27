using System.Text.Json;
using CustomProductBuilder.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace CustomProductBuilder.Api.Tests;

public sealed class OrderServiceTests
{
    [Fact]
    public async Task Navy_extra_large_wave_quantity_2_totals_83()
    {
        await using var db = TestCatalog.Create();
        var result = await TestCatalog.Place(db,Request((2, 4, 3, 2)));

        Assert.True(result.Succeeded);
        var item = Assert.Single(result.Order!.Items);
        Assert.Equal("Navy", item.ColorName);
        Assert.Equal("Extra Large", item.SizeName);
        Assert.Equal("Wave", item.DesignName);
        Assert.Equal(2, item.Quantity);
        Assert.Equal(39m, item.UnitPrice);
        Assert.Equal(78m, item.LineTotal);
        Assert.Equal(78m, result.Order.Subtotal);
        Assert.Equal(5m, result.Order.Shipping);
        Assert.Equal(83m, result.Order.Total);
    }

    [Fact]
    public async Task White_small_mountain_line_quantity_1_totals_33()
    {
        await using var db = TestCatalog.Create();
        var result = await TestCatalog.Place(db,Request((1, 1, 1, 1)));

        Assert.True(result.Succeeded);
        var item = Assert.Single(result.Order!.Items);
        Assert.Equal(28m, item.UnitPrice);
        Assert.Equal(28m, result.Order.Subtotal);
        Assert.Equal(5m, result.Order.Shipping);
        Assert.Equal(33m, result.Order.Total);
    }

    [Fact]
    public async Task Quantity_0_is_rejected_and_saves_nothing()
    {
        await using var db = TestCatalog.Create();
        var result = await TestCatalog.Place(db,Request((2, 4, 3, 0)));

        Assert.False(result.Succeeded);
        Assert.Contains(result.Errors, error => error.Contains("must be from 1 through", StringComparison.Ordinal));
        Assert.Equal(0, await db.Orders.CountAsync());
    }

    [Fact]
    public async Task Unknown_design_is_rejected_and_saves_nothing()
    {
        await using var db = TestCatalog.Create();
        var result = await TestCatalog.Place(db,Request((2, 4, 99, 1)));

        Assert.False(result.Succeeded);
        Assert.Contains(result.Errors, error => error.Contains("Design 99", StringComparison.Ordinal));
        Assert.Equal(0, await db.Orders.CountAsync());
    }

    [Fact]
    public async Task Empty_item_list_is_rejected_and_saves_nothing()
    {
        await using var db = TestCatalog.Create();
        var result = await TestCatalog.Place(db,new CreateOrderRequest());

        Assert.False(result.Succeeded);
        Assert.Contains("The order must contain at least one item.", result.Errors);
        Assert.Equal(0, await db.Orders.CountAsync());
    }

    [Fact]
    public async Task Identical_lines_merge_before_the_total_is_calculated()
    {
        await using var db = TestCatalog.Create();
        var result = await TestCatalog.Place(db,Request((2, 4, 3, 1), (2, 4, 3, 1)));

        Assert.True(result.Succeeded);
        var item = Assert.Single(result.Order!.Items);
        Assert.Equal(2, item.Quantity);
        Assert.Equal(78m, item.LineTotal);
        Assert.Equal(83m, result.Order.Total);
    }

    [Fact]
    public async Task A_client_supplied_price_does_not_change_the_calculated_total()
    {
        await using var db = TestCatalog.Create();
        var request = JsonSerializer.Deserialize<CreateOrderRequest>(
            """
            {
              "items": [
                {
                  "productId": 1,
                  "colorId": 2,
                  "sizeId": 4,
                  "designId": 3,
                  "quantity": 2,
                  "unitPrice": 1,
                  "lineTotal": 2
                }
              ]
            }
            """,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

        var result = await TestCatalog.Place(db,request!);

        Assert.True(result.Succeeded);
        Assert.Equal(39m, Assert.Single(result.Order!.Items).UnitPrice);
        Assert.Equal(83m, result.Order.Total);
    }

    private static CreateOrderRequest Request(params (int ColorId, int SizeId, int DesignId, int Quantity)[] lines)
    {
        return new CreateOrderRequest
        {
            Items = lines.Select(line => new CreateOrderItemRequest
            {
                ProductId = 1,
                ColorId = line.ColorId,
                SizeId = line.SizeId,
                DesignId = line.DesignId,
                Quantity = line.Quantity,
            }).ToList(),
        };
    }
}
