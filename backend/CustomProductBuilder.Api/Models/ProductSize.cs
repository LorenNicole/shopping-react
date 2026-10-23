namespace CustomProductBuilder.Api.Models;

public sealed class ProductSize
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public string Name { get; set; } = "";

    public string Abbreviation { get; set; } = "";

    public int SortOrder { get; set; }
}
