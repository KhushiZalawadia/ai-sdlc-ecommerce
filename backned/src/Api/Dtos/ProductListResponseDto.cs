namespace Kartly.Api.Dtos;

public sealed class ProductListResponseDto
{
    public required string CategoryId { get; init; }
    public required string CategoryName { get; init; }
    public required int Page { get; init; }
    public required int PageSize { get; init; }
    public required int TotalCount { get; init; }
    public required int TotalPages { get; init; }
    public required IReadOnlyList<ProductResponseDto> Items { get; init; }
}
