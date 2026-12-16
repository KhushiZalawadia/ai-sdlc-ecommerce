namespace Kartly.Api.Dtos;

/// <summary>Credentials submitted to sign in an existing Kartly user.</summary>
public sealed record LoginRequestDto
{
    public string Email { get; init; } = string.Empty;

    public string Password { get; init; } = string.Empty;
}
