namespace Kartly.Api.Entities;

public sealed class Product
{
    public Guid Id { get; set; }

    public Guid CategoryId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string? Brand { get; set; }

    public string ImageUrl { get; set; } = string.Empty;

    public decimal? Price { get; set; }

    public decimal? CompareAtPrice { get; set; }

    public string Currency { get; set; } = "INR";

    public string? DiscountText { get; set; }

    public int? DiscountPercent { get; set; }

    public bool InStock { get; set; }

    public decimal? Rating { get; set; }

    public int? ReviewCount { get; set; }

    public string[]? Colors { get; set; }

    public string[]? Sizes { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public Category? Category { get; set; }
}
