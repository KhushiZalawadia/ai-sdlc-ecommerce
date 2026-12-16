using System.Text.Json.Serialization;

namespace Kartly.Api.Dtos;

public sealed class CategoryResponseDto
{
    public required string Id { get; init; }
    public required string Name { get; init; }

    public required string Image { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Discount { get; init; }
}
