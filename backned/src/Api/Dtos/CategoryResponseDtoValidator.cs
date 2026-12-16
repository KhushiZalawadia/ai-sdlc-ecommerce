using FluentValidation;

namespace Kartly.Api.Dtos;

public sealed class CategoryResponseDtoValidator : AbstractValidator<CategoryResponseDto>
{
    public CategoryResponseDtoValidator()
    {
        RuleFor(category => category.Id).NotEmpty();
        RuleFor(category => category.Name).NotEmpty();
        RuleFor(category => category.Image).NotEmpty();
        RuleFor(category => category.Discount)
            .Must(discount => discount is null || !string.IsNullOrWhiteSpace(discount))
            .WithMessage("Discount must be omitted or contain display text.");
    }
}
