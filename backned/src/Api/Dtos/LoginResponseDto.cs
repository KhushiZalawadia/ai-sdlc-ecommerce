namespace Kartly.Api.Dtos;

/// <summary>Public profile fields returned after a successful login.</summary>
public sealed record LoginResponseDto(string UserId, string Name, string Email);
