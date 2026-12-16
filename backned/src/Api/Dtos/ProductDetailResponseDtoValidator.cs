using FluentValidation;

namespace Kartly.Api.Dtos;

public sealed class ProductDetailResponseDtoValidator : AbstractValidator<ProductDetailResponseDto>
{
    public ProductDetailResponseDtoValidator()
    {
        RuleFor(product => product.Id)
            .Must(id => Guid.TryParse(id, out _));
        RuleFor(product => product.CategoryId)
            .Must(categoryId => Guid.TryParse(categoryId, out _));
        RuleFor(product => product.CategoryName).NotEmpty();
        RuleFor(product => product.Name).NotEmpty();
        RuleFor(product => product.Description).NotEmpty();
        RuleFor(product => product.Image).NotEmpty();
        RuleFor(product => product.Price).GreaterThanOrEqualTo(0);
        RuleFor(product => product.Currency).NotEmpty();
        RuleFor(product => product.CompareAtPrice)
            .Must(price => !price.HasValue || price.Value >= 0);
        RuleFor(product => product.DiscountText)
            .Must(text => text is null || !string.IsNullOrWhiteSpace(text));
        RuleFor(product => product.DiscountPercent)
            .Must(percent => !percent.HasValue || percent.Value is >= 0 and <= 100);
        RuleFor(product => product.Rating)
            .Must(rating => !rating.HasValue || rating.Value is >= 0 and <= 5);
        RuleFor(product => product.ReviewCount)
            .Must(reviewCount => !reviewCount.HasValue || reviewCount.Value >= 0);
        RuleFor(product => product.Brand)
            .Must(brand => brand is null || !string.IsNullOrWhiteSpace(brand));
        RuleFor(product => product.Colors).NotNull();
        RuleForEach(product => product.Colors).NotEmpty();
        RuleFor(product => product.Sizes).NotNull();
        RuleForEach(product => product.Sizes).NotEmpty();
    }
}
