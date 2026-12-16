using Kartly.Api.Dtos;

namespace Kartly.Api.Services;

public interface IAuthService
{
    Task<LoginResponseDto?> LoginAsync(
        LoginRequestDto request,
        CancellationToken cancellationToken);
}
