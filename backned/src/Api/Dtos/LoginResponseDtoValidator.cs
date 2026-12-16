using FluentValidation;

namespace Kartly.Api.Dtos;

public sealed class LoginResponseDtoValidator : AbstractValidator<LoginResponseDto>
{
    public LoginResponseDtoValidator()
    {
        RuleFor(response => response.UserId)
            .Must(userId => Guid.TryParse(userId, out _))
            .WithMessage("UserId must be a valid Guid.");
        RuleFor(response => response.Name).NotEmpty();
        RuleFor(response => response.Email)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .EmailAddress();
    }
}
