using System.Net;
using System.Text.Json;
using Kartly.Api;
using Kartly.Api.Dtos;
using Kartly.Api.Repositaries;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;

namespace Kartly.Api.Tests;

public sealed class ProductDetailEndpointTests
{
    private static readonly Guid ProductId =
        Guid.Parse("2ef53a45-ce34-8faf-e0b3-452ff04ddc4f");

    [Fact]
    public async Task GetProductDetail_ReturnsFlatResponseAndOmitNullFields()
    {
        await using var application = new ProductDetailApiFactory(CreateProductDetail());
        using var client = application.CreateClient();

        using var response = await client.GetAsync($"/api/v1/products/{ProductId}");
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var product = json.RootElement;

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(ProductId.ToString(), product.GetProperty("id").GetString());
        Assert.Equal("Kids Wear", product.GetProperty("categoryName").GetString());
        Assert.Equal("Lorem Ipsum", product.GetProperty("description").GetString());
        Assert.Equal(JsonValueKind.Array, product.GetProperty("colors").ValueKind);
        Assert.Equal(JsonValueKind.Array, product.GetProperty("sizes").ValueKind);
        Assert.False(product.TryGetProperty("brand", out _));
        Assert.False(product.TryGetProperty("discountText", out _));
        Assert.False(product.TryGetProperty("compareAtPrice", out _));
        Assert.False(product.TryGetProperty("category", out _));
    }

    [Fact]
    public async Task GetProductDetail_Returns400ForMalformedId()
    {
        await using var application = new ProductDetailApiFactory();
        using var client = application.CreateClient();

        using var response = await client.GetAsync("/api/v1/products/not-a-guid");
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("invalid_request", json.RootElement.GetProperty("error").GetProperty("code").GetString());
    }

    [Fact]
    public async Task GetProductDetail_Returns404ForUnknownId()
    {
        await using var application = new ProductDetailApiFactory();
        using var client = application.CreateClient();

        using var response = await client.GetAsync($"/api/v1/products/{Guid.NewGuid()}");
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("product_not_found", json.RootElement.GetProperty("error").GetProperty("code").GetString());
    }

    private static ProductDetailResponseDto CreateProductDetail() => new()
    {
        Id = ProductId.ToString(),
        CategoryId = "10000000-0000-4000-8000-000000000001",
        CategoryName = "Kids Wear",
        Name = "Kids Printed T-Shirt 01",
        Description = "Lorem Ipsum",
        Image = "/images/categories/kids-wear.jpg",
        Price = 436.55m,
        Currency = "INR",
        InStock = true,
        Colors = ["Black"],
        Sizes = ["S", "M"]
    };

    private sealed class ProductDetailApiFactory(ProductDetailResponseDto? product = null)
        : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.ConfigureTestServices(services =>
            {
                services.RemoveAll<IProductCatalogRepository>();
                services.AddSingleton<IProductCatalogRepository>(
                    new StubProductCatalogRepository(product));
            });
        }
    }

    private sealed class StubProductCatalogRepository(ProductDetailResponseDto? product)
        : IProductCatalogRepository
    {
        public Task<CategoryProductQueryResult?> GetCategoryWithProductsAsync(
            Guid categoryId,
            CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();
            return Task.FromResult<CategoryProductQueryResult?>(null);
        }

        public Task<ProductDetailResponseDto?> GetProductDetailAsync(
            Guid productId,
            CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();
            return Task.FromResult(
                product is not null && Guid.Parse(product.Id) == productId
                    ? product
                    : null);
        }
    }
}
