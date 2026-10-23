namespace CustomProductBuilder.Api.Models;

public sealed class PriceAdjustment
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public OptionType OptionType { get; set; }

    public int OptionId { get; set; }

    public decimal Amount { get; set; }
}
