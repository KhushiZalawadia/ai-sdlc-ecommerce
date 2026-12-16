using FluentValidation;

namespace Kartly.Api.Dtos;

public sealed class ProductListRequestDto
{
    public int Page { get; init; } = 1;
    public int PageSize { get; init; } = 20;
    public string Sort { get; init; } = "default";
    public bool InStockOnly { get; init; }
}

public sealed class ProductListRequestDtoValidator : AbstractValidator<ProductListRequestDto>
{
    public ProductListRequestDtoValidator()
    {
        RuleFor(request => request.Page).GreaterThanOrEqualTo(1);
        RuleFor(request => request.PageSize).InclusiveBetween(1, 100);
        RuleFor(request => request.Sort)
            .Must(sort => sort is "default" or "price_asc" or "price_desc" or "newest" or "popular")
            .WithMessage("Sort must be default, price_asc, price_desc, newest, or popular.");
    }
}
