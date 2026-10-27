using CustomProductBuilder.Api.Data;
using CustomProductBuilder.Api.Dtos;
using CustomProductBuilder.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace CustomProductBuilder.Api.Tests;

internal static class TestCatalog
{
    public static AppDbContext Create()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var db = new AppDbContext(options);
        new DbSeeder(db).SeedAsync().GetAwaiter().GetResult();
        return db;
    }

    public static Task<OrderResult> Place(AppDbContext db, CreateOrderRequest request)
    {
        return new OrderService(db, new PricingService()).CreateAsync(request, CancellationToken.None);
    }
}
