using FluentValidation;

namespace Kartly.Api.Dtos;

public sealed class ProductResponseDtoValidator : AbstractValidator<ProductResponseDto>
{
    public ProductResponseDtoValidator()
    {
        RuleFor(product => product.Id).NotEmpty();
        RuleFor(product => product.Name).NotEmpty();
        RuleFor(product => product.Image).NotEmpty();
        RuleFor(product => product.Currency).NotEmpty();
        RuleFor(product => product.Brand)
            .Must(brand => brand is null || !string.IsNullOrWhiteSpace(brand));
        RuleFor(product => product.Price)
            .Must((product, price) => !product.InStock || price.HasValue)
            .WithMessage("In-stock products must include a price.");
        RuleFor(product => product.Price)
            .Must(price => !price.HasValue || price.Value >= 0);
        RuleFor(product => product.CompareAtPrice)
            .Must(price => !price.HasValue || price.Value >= 0);
        RuleFor(product => product.DiscountPercent)
            .Must(percent => !percent.HasValue || percent.Value is >= 0 and <= 100);
    }
}
