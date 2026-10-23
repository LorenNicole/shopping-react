namespace CustomProductBuilder.Api.Models;

public sealed class ProductColor
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public string Name { get; set; } = "";

    public string Hex { get; set; } = "";

    public int SortOrder { get; set; }
}
