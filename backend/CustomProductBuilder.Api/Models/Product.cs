namespace CustomProductBuilder.Api.Models;

public sealed class Product
{
    public int Id { get; set; }

    public string Name { get; set; } = "";

    public string Description { get; set; } = "";

    public decimal BasePrice { get; set; }

    public ICollection<ProductColor> Colors { get; set; } = new List<ProductColor>();

    public ICollection<ProductSize> Sizes { get; set; } = new List<ProductSize>();

    public ICollection<ArtworkDesign> Designs { get; set; } = new List<ArtworkDesign>();
}
