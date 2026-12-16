using FluentValidation;

namespace Kartly.Api.Dtos;

public sealed class ProductListResponseDtoValidator : AbstractValidator<ProductListResponseDto>
{
    public ProductListResponseDtoValidator()
    {
        RuleFor(response => response.CategoryId).NotEmpty();
        RuleFor(response => response.CategoryName).NotEmpty();
        RuleFor(response => response.Page).GreaterThanOrEqualTo(1);
        RuleFor(response => response.PageSize).InclusiveBetween(1, 100);
        RuleFor(response => response.TotalCount).GreaterThanOrEqualTo(0);
        RuleFor(response => response.TotalPages).GreaterThanOrEqualTo(0);
        RuleFor(response => response.Items).NotNull();
    }
}
