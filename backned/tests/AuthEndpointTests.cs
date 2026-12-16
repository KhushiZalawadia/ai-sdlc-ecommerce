using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Kartly.Api;
using Kartly.Api.Entities;
using Kartly.Api.Repositaries;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;

namespace Kartly.Api.Tests;

public sealed class AuthEndpointTests
{
    private static readonly Guid UserId =
        Guid.Parse("20000000-0000-4000-8000-000000000001");

    [Fact]
    public async Task Login_ReturnsPublicUserFieldsWithoutCredentials()
    {
        await using var application = new AuthApiFactory(CreateUser());
        using var client = application.CreateClient();

        using var response = await client.PostAsJsonAsync(
            "/api/v1/auth/Login",
            new { email = "test@kartly.dev", password = "test1234" });
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var user = json.RootElement;

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(UserId.ToString(), user.GetProperty("userId").GetString());
        Assert.Equal("stylishlisy", user.GetProperty("name").GetString());
        Assert.Equal("test@kartly.dev", user.GetProperty("email").GetString());
        Assert.False(user.TryGetProperty("password", out _));
        Assert.False(user.TryGetProperty("passwordHash", out _));
        Assert.False(user.TryGetProperty("token", out _));
    }

    [Fact]
    public async Task Login_ReturnsSameGenericUnauthorizedResponseForUnknownEmailAndWrongPassword()
    {
        await using var application = new AuthApiFactory(CreateUser());
        using var client = application.CreateClient();

        using var wrongPassword = await client.PostAsJsonAsync(
            "/api/v1/auth/login",
            new { email = "test@kartly.dev", password = "wrong-password" });
        var wrongPasswordBody = await wrongPassword.Content.ReadAsStringAsync();

        using var unknownEmail = await client.PostAsJsonAsync(
            "/api/v1/auth/login",
            new { email = "unknown@kartly.dev", password = "wrong-password" });
        var unknownEmailBody = await unknownEmail.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.Unauthorized, wrongPassword.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, unknownEmail.StatusCode);
        Assert.Equal(wrongPasswordBody, unknownEmailBody);

        using var json = JsonDocument.Parse(wrongPasswordBody);
        Assert.Equal(
            "invalid_credentials",
            json.RootElement.GetProperty("error").GetProperty("code").GetString());
    }

    [Theory]
    [InlineData("not-an-email", "test1234")]
    [InlineData("test@kartly.dev", "")]
    public async Task Login_Returns400ForMalformedOrMissingCredentials(string email, string password)
    {
        await using var application = new AuthApiFactory(CreateUser());
        using var client = application.CreateClient();

        using var response = await client.PostAsJsonAsync(
            "/api/v1/auth/login",
            new { email, password });
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(
            "invalid_request",
            json.RootElement.GetProperty("error").GetProperty("code").GetString());
        Assert.Equal(0, application.UserRepository.LookupCount);
    }

    [Theory]
    [InlineData("{\"email\":\"test@kartly.dev\"}")]
    [InlineData("{\"password\":\"test1234\"}")]
    public async Task Login_Returns400WhenCredentialFieldsAreOmitted(string body)
    {
        await using var application = new AuthApiFactory(CreateUser());
        using var client = application.CreateClient();
        using var content = new StringContent(
            body,
            System.Text.Encoding.UTF8,
            "application/json");

        using var response = await client.PostAsync("/api/v1/auth/login", content);
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(
            "invalid_request",
            json.RootElement.GetProperty("error").GetProperty("code").GetString());
        Assert.Equal(0, application.UserRepository.LookupCount);
    }

    private static User CreateUser() => new()
    {
        Id = UserId,
        Name = "stylishlisy",
        Email = "test@kartly.dev",
        Password = "test1234"
    };

    private sealed class AuthApiFactory : WebApplicationFactory<Program>
    {
        public AuthApiFactory(params User[] users)
        {
            UserRepository = new StubUserRepository(users);
        }

        public StubUserRepository UserRepository { get; }

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.ConfigureAppConfiguration((_, configuration) =>
            {
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["ConnectionStrings:DefaultConnection"] =
                        "Host=localhost;Database=kartly_tests;Username=postgres;Password=postgres"
                });
            });

            builder.ConfigureTestServices(services =>
            {
                services.RemoveAll<IUserRepository>();
                services.AddSingleton<IUserRepository>(UserRepository);
            });
        }
    }

    public sealed class StubUserRepository(IReadOnlyList<User> users) : IUserRepository
    {
        public int LookupCount { get; private set; }

        public Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();
            LookupCount++;
            return Task.FromResult(users.SingleOrDefault(user => user.Email == email));
        }
    }
}
