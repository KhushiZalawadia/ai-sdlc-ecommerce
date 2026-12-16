using System.Security.Cryptography;
using System.Text;
using FluentValidation;
using Kartly.Api.Dtos;
using Kartly.Api.Repositaries;

namespace Kartly.Api.Services;

public sealed class AuthService(
    IUserRepository userRepository,
    IValidator<LoginRequestDto> requestValidator,
    IValidator<LoginResponseDto> responseValidator) : IAuthService
{
    public async Task<LoginResponseDto?> LoginAsync(
        LoginRequestDto request,
        CancellationToken cancellationToken)
    {
        await requestValidator.ValidateAndThrowAsync(request, cancellationToken);

        var user = await userRepository.GetByEmailAsync(request.Email, cancellationToken);
        if (user is null || !PasswordsMatch(request.Password, user.Password))
        {
            return null;
        }

        var response = new LoginResponseDto(
            user.Id.ToString(),
            user.Name,
            user.Email);

        await responseValidator.ValidateAndThrowAsync(response, cancellationToken);
        return response;
    }

    private static bool PasswordsMatch(string submittedPassword, string storedPassword)
    {
        var submittedBytes = Encoding.UTF8.GetBytes(submittedPassword);
        var storedBytes = Encoding.UTF8.GetBytes(storedPassword);
        return CryptographicOperations.FixedTimeEquals(submittedBytes, storedBytes);
    }
}
