using CustomProductBuilder.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CustomProductBuilder.Api.Data;

public sealed class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Product> Products => Set<Product>();

    public DbSet<ProductColor> ProductColors => Set<ProductColor>();

    public DbSet<ProductSize> ProductSizes => Set<ProductSize>();

    public DbSet<ArtworkDesign> ArtworkDesigns => Set<ArtworkDesign>();

    public DbSet<PriceAdjustment> PriceAdjustments => Set<PriceAdjustment>();

    public DbSet<ShopSettings> ShopSettings => Set<ShopSettings>();

    public DbSet<Order> Orders => Set<Order>();

    public DbSet<OrderItem> OrderItems => Set<OrderItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Product>().Property(product => product.BasePrice).HasPrecision(18, 2);
        modelBuilder.Entity<PriceAdjustment>().Property(adjustment => adjustment.Amount).HasPrecision(18, 2);
        modelBuilder.Entity<ShopSettings>().Property(settings => settings.ShippingFlatRate).HasPrecision(18, 2);
        modelBuilder.Entity<Order>().Property(order => order.Subtotal).HasPrecision(18, 2);
        modelBuilder.Entity<Order>().Property(order => order.Shipping).HasPrecision(18, 2);
        modelBuilder.Entity<Order>().Property(order => order.Total).HasPrecision(18, 2);
        modelBuilder.Entity<OrderItem>().Property(item => item.UnitPrice).HasPrecision(18, 2);
        modelBuilder.Entity<OrderItem>().Property(item => item.LineTotal).HasPrecision(18, 2);

        modelBuilder.Entity<ProductColor>()
            .HasOne<Product>()
            .WithMany(product => product.Colors)
            .HasForeignKey(color => color.ProductId);

        modelBuilder.Entity<ProductSize>()
            .HasOne<Product>()
            .WithMany(product => product.Sizes)
            .HasForeignKey(size => size.ProductId);

        modelBuilder.Entity<ArtworkDesign>()
            .HasOne<Product>()
            .WithMany(product => product.Designs)
            .HasForeignKey(design => design.ProductId);

        modelBuilder.Entity<PriceAdjustment>()
            .Property(adjustment => adjustment.OptionType)
            .HasConversion<string>();

        modelBuilder.Entity<OrderItem>()
            .HasOne<Order>()
            .WithMany(order => order.Items)
            .HasForeignKey(item => item.OrderId);
    }
}
