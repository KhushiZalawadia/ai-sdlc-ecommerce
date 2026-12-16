using FluentValidation;
using Kartly.Api.Dtos;
using Kartly.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Kartly.Api.Controllers;

[ApiController]
[Route("api/v1/auth")]
public sealed class AuthController(
    IAuthService authService,
    IValidator<LoginRequestDto> requestValidator) : ControllerBase
{
    [HttpPost("login")]
    [ProducesResponseType(typeof(LoginResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<LoginResponseDto>> Login(
        [FromBody] LoginRequestDto request,
        CancellationToken cancellationToken)
    {
        var validation = await requestValidator.ValidateAsync(request, cancellationToken);
        if (!validation.IsValid)
        {
            return BadRequest(new
            {
                error = new
                {
                    code = "invalid_request",
                    message = validation.Errors[0].ErrorMessage
                }
            });
        }

        var response = await authService.LoginAsync(request, cancellationToken);
        if (response is null)
        {
            return Unauthorized(new
            {
                error = new
                {
                    code = "invalid_credentials",
                    message = "Email or password is incorrect."
                }
            });
        }

        return Ok(response);
    }
}
