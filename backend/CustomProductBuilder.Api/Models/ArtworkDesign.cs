namespace CustomProductBuilder.Api.Models;

public sealed class ArtworkDesign
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public string Name { get; set; } = "";

    public string ArtworkKey { get; set; } = "";

    public int SortOrder { get; set; }
}
