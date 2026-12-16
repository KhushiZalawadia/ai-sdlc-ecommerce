using System.Text.Json.Serialization;

namespace Kartly.Api.Dtos;

public sealed class ProductDetailResponseDto
{
    public required string Id { get; init; }
    public required string CategoryId { get; init; }
    public required string CategoryName { get; init; }
    public required string Name { get; init; }
    public required string Description { get; init; }
    public required string Image { get; init; }
    public required decimal Price { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public decimal? CompareAtPrice { get; init; }

    public required string Currency { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DiscountText { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? DiscountPercent { get; init; }

    public required bool InStock { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public decimal? Rating { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? ReviewCount { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Brand { get; init; }

    public IReadOnlyList<string> Colors { get; init; } = Array.Empty<string>();

    public IReadOnlyList<string> Sizes { get; init; } = Array.Empty<string>();
}
