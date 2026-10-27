using CustomProductBuilder.Api.Data;
using CustomProductBuilder.Api.Dtos;
using CustomProductBuilder.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CustomProductBuilder.Api.Services;

public sealed class OrderService : IOrderService
{
    private readonly AppDbContext _db;
    private readonly IPricingService _pricing;

    public OrderService(AppDbContext db, IPricingService pricing)
    {
        _db = db;
        _pricing = pricing;
    }

    public async Task<OrderResult> CreateAsync(CreateOrderRequest request, CancellationToken cancellationToken)
    {
        if (request.Items is null || request.Items.Count == 0)
        {
            return OrderResult.Failure("The order must contain at least one item.");
        }

        var settings = await _db.ShopSettings.AsNoTracking().SingleAsync(cancellationToken);
        var errors = new List<string>();
        var invalidKeys = new HashSet<string>();

        foreach (var item in request.Items)
        {
            if (item.Quantity < 1 || item.Quantity > settings.MaxQuantity)
            {
                errors.Add(QuantityMessage(item.ProductId, item.ColorId, item.SizeId, item.DesignId, settings.MaxQuantity));
                invalidKeys.Add(LineKey(item.ProductId, item.ColorId, item.SizeId, item.DesignId));
            }
        }

        var merged = Merge(request.Items);
        foreach (var line in merged)
        {
            var key = LineKey(line.ProductId, line.ColorId, line.SizeId, line.DesignId);
            if (!invalidKeys.Contains(key) && line.Quantity > settings.MaxQuantity)
            {
                errors.Add(
                    $"The combined quantity for product {line.ProductId}, color {line.ColorId}, size {line.SizeId}, design {line.DesignId} cannot exceed {settings.MaxQuantity}.");
            }
        }

        var productIds = merged.Select(line => line.ProductId).Distinct().ToList();
        var products = await _db.Products
            .AsNoTracking()
            .Include(product => product.Colors)
            .Include(product => product.Sizes)
            .Include(product => product.Designs)
            .Where(product => productIds.Contains(product.Id))
            .ToDictionaryAsync(product => product.Id, cancellationToken);

        var adjustmentRows = await _db.PriceAdjustments
            .AsNoTracking()
            .Where(adjustment => productIds.Contains(adjustment.ProductId))
            .ToListAsync(cancellationToken);
        var adjustmentsByProduct = adjustmentRows
            .GroupBy(adjustment => adjustment.ProductId)
            .ToDictionary(group => group.Key, group => _pricing.IndexAdjustments(group));

        var orderItems = new List<OrderItem>();
        foreach (var line in merged)
        {
            if (!products.TryGetValue(line.ProductId, out var product))
            {
                errors.Add($"Product {line.ProductId} does not exist.");
                continue;
            }

            var color = product.Colors.FirstOrDefault(option => option.Id == line.ColorId);
            var size = product.Sizes.FirstOrDefault(option => option.Id == line.SizeId);
            var design = product.Designs.FirstOrDefault(option => option.Id == line.DesignId);

            if (color is null)
            {
                errors.Add($"Color {line.ColorId} is not an option for product {line.ProductId}.");
            }

            if (size is null)
            {
                errors.Add($"Size {line.SizeId} is not an option for product {line.ProductId}.");
            }

            if (design is null)
            {
                errors.Add($"Design {line.DesignId} is not an option for product {line.ProductId}.");
            }

            if (color is null || size is null || design is null || line.Quantity < 1 || line.Quantity > settings.MaxQuantity)
            {
                continue;
            }

            var adjustments = adjustmentsByProduct.GetValueOrDefault(product.Id)
                ?? new Dictionary<PriceAdjustmentKey, decimal>();
            var unitPrice = _pricing.UnitPrice(
                product.BasePrice,
                adjustments,
                line.ColorId,
                line.SizeId,
                line.DesignId);
            var lineTotal = _pricing.LineTotal(unitPrice, line.Quantity);

            orderItems.Add(new OrderItem
            {
                ProductId = product.Id,
                ColorId = color.Id,
                SizeId = size.Id,
                DesignId = design.Id,
                ColorName = color.Name,
                SizeName = size.Name,
                DesignName = design.Name,
                Quantity = line.Quantity,
                UnitPrice = unitPrice,
                LineTotal = lineTotal,
            });
        }

        if (errors.Count > 0)
        {
            return OrderResult.Failure(errors);
        }

        var subtotal = decimal.Round(
            orderItems.Sum(item => item.LineTotal),
            2,
            MidpointRounding.AwayFromZero);
        var shipping = subtotal > 0
            ? decimal.Round(settings.ShippingFlatRate, 2, MidpointRounding.AwayFromZero)
            : 0m;
        var total = decimal.Round(subtotal + shipping, 2, MidpointRounding.AwayFromZero);

        var order = new Order
        {
            CreatedUtc = DateTime.UtcNow,
            Subtotal = subtotal,
            Shipping = shipping,
            Total = total,
            Items = orderItems,
        };

        _db.Orders.Add(order);
        await _db.SaveChangesAsync(cancellationToken);

        var productNames = products.ToDictionary(pair => pair.Key, pair => pair.Value.Name);
        return OrderResult.Success(ToDto(order, productNames));
    }

    public async Task<OrderDto?> GetAsync(int id, CancellationToken cancellationToken)
    {
        var order = await _db.Orders
            .AsNoTracking()
            .Include(existing => existing.Items)
            .FirstOrDefaultAsync(existing => existing.Id == id, cancellationToken);
        if (order is null)
        {
            return null;
        }

        var productIds = order.Items.Select(item => item.ProductId).Distinct().ToList();
        var productNames = await _db.Products
            .AsNoTracking()
            .Where(product => productIds.Contains(product.Id))
            .ToDictionaryAsync(product => product.Id, product => product.Name, cancellationToken);

        return ToDto(order, productNames);
    }

    private static List<MergedLine> Merge(IReadOnlyList<CreateOrderItemRequest> items)
    {
        var merged = new Dictionary<string, MergedLine>();
        foreach (var item in items)
        {
            var key = LineKey(item.ProductId, item.ColorId, item.SizeId, item.DesignId);
            if (merged.TryGetValue(key, out var existing))
            {
                var combined = (long)existing.Quantity + item.Quantity;
                existing.Quantity = combined > int.MaxValue ? int.MaxValue : (int)combined;
            }
            else
            {
                merged[key] = new MergedLine
                {
                    ProductId = item.ProductId,
                    ColorId = item.ColorId,
                    SizeId = item.SizeId,
                    DesignId = item.DesignId,
                    Quantity = item.Quantity,
                };
            }
        }

        return merged.Values.ToList();
    }

    private static OrderDto ToDto(Order order, IReadOnlyDictionary<int, string> productNames)
    {
        var items = order.Items
            .Select(item => new OrderItemDto(
                item.ProductId,
                productNames.TryGetValue(item.ProductId, out var name) ? name : "",
                item.ColorName,
                item.SizeName,
                item.DesignName,
                item.Quantity,
                item.UnitPrice,
                item.LineTotal))
            .ToList();

        return new OrderDto(order.Id, order.Subtotal, order.Shipping, order.Total, items);
    }

    private static string LineKey(int productId, int colorId, int sizeId, int designId)
    {
        return $"{productId}-{colorId}-{sizeId}-{designId}";
    }

    private static string QuantityMessage(int productId, int colorId, int sizeId, int designId, int maxQuantity)
    {
        return $"Quantity for product {productId}, color {colorId}, size {sizeId}, design {designId} must be from 1 through {maxQuantity}.";
    }

    private sealed class MergedLine
    {
        public int ProductId { get; init; }

        public int ColorId { get; init; }

        public int SizeId { get; init; }

        public int DesignId { get; init; }

        public int Quantity { get; set; }
    }
}
