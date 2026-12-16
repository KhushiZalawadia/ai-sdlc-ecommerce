using System.Text;
using Kartly.Api.Data;
using Kartly.Api.Dtos;
using Kartly.Api.Middleware;
using Kartly.Api.Repositaries;
using Kartly.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddDbContext<CategoryDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    if (string.IsNullOrWhiteSpace(connectionString))
    {
        throw new InvalidOperationException(
            "The ConnectionStrings:DefaultConnection configuration value is required.");
    }

    options.UseNpgsql(connectionString);
});
builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();
builder.Services.AddScoped<ICategoryService, CategoryService>();
builder.Services.AddScoped<IProductCatalogRepository, ProductCatalogRepository>();
builder.Services.AddScoped<IProductCatalogService, ProductCatalogService>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<FluentValidation.IValidator<CategoryResponseDto>,
    Kartly.Api.Dtos.CategoryResponseDtoValidator>();
builder.Services.AddScoped<FluentValidation.IValidator<ProductResponseDto>,
    Kartly.Api.Dtos.ProductResponseDtoValidator>();
builder.Services.AddScoped<FluentValidation.IValidator<ProductDetailResponseDto>,
    Kartly.Api.Dtos.ProductDetailResponseDtoValidator>();
builder.Services.AddScoped<FluentValidation.IValidator<ProductListResponseDto>,
    Kartly.Api.Dtos.ProductListResponseDtoValidator>();
builder.Services.AddScoped<FluentValidation.IValidator<ProductListRequestDto>,
    Kartly.Api.Dtos.ProductListRequestDtoValidator>();
builder.Services.AddScoped<FluentValidation.IValidator<LoginRequestDto>,
    Kartly.Api.Dtos.LoginRequestDtoValidator>();
builder.Services.AddScoped<FluentValidation.IValidator<LoginResponseDto>,
    Kartly.Api.Dtos.LoginResponseDtoValidator>();

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        var signingKey = builder.Configuration["Jwt:SigningKey"];
        var issuer = builder.Configuration["Jwt:Issuer"];
        var audience = builder.Configuration["Jwt:Audience"];

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = !string.IsNullOrWhiteSpace(signingKey),
            IssuerSigningKey = string.IsNullOrWhiteSpace(signingKey)
                ? null
                : new SymmetricSecurityKey(Encoding.UTF8.GetBytes(signingKey)),
            ValidateIssuer = !string.IsNullOrWhiteSpace(issuer),
            ValidIssuer = issuer,
            ValidateAudience = !string.IsNullOrWhiteSpace(audience),
            ValidAudience = audience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(1)
        };
    });
builder.Services.AddAuthorization();

var app = builder.Build();

app.UseMiddleware<ApiExceptionMiddleware>();
app.UseMiddleware<RequestIdMiddleware>();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

public partial class Program;
