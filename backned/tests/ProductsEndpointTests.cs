using System.Net;
using System.Text.Json;
using Kartly.Api;
using Kartly.Api.Dtos;
using Kartly.Api.Entities;
using Kartly.Api.Repositaries;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;

namespace Kartly.Api.Tests;

public sealed class ProductsEndpointTests
{
    private static readonly Guid CategoryId =
        Guid.Parse("10000000-0000-4000-8000-000000000001");

    [Fact]
    public async Task GetProducts_ReturnsEnvelopeAndEmptyItemsForEmptyCategory()
    {
        await using var application = new ProductsApiFactory(CategoryId, []);
        using var client = application.CreateClient();

        using var response = await client.GetAsync(
            $"/api/v1/categories/{CategoryId}/products?page=1&pageSize=20&sort=default");
        var payload = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(payload);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(CategoryId.ToString(), json.RootElement.GetProperty("categoryId").GetString());
        Assert.Equal(0, json.RootElement.GetProperty("totalCount").GetInt32());
        Assert.Equal(0, json.RootElement.GetProperty("totalPages").GetInt32());
        Assert.Equal(JsonValueKind.Array, json.RootElement.GetProperty("items").ValueKind);
        Assert.Equal(0, json.RootElement.GetProperty("items").GetArrayLength());
    }

    [Fact]
    public async Task GetProducts_Returns404ForUnknownCategory()
    {
        await using var application = new ProductsApiFactory();
        using var client = application.CreateClient();

        using var response = await client.GetAsync(
            $"/api/v1/categories/{Guid.NewGuid()}/products");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task GetProducts_Returns400ForMalformedCategoryId()
    {
        await using var application = new ProductsApiFactory();
        using var client = application.CreateClient();

        using var response = await client.GetAsync(
            "/api/v1/categories/not-a-guid/products");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task GetProducts_Returns400ForOutOfRangePageSize()
    {
        await using var application = new ProductsApiFactory(CategoryId, []);
        using var client = application.CreateClient();

        using var response = await client.GetAsync(
            $"/api/v1/categories/{CategoryId}/products?pageSize=101");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private sealed class ProductsApiFactory(
        Guid? categoryId = null,
        IReadOnlyList<Product>? products = null)
        : WebApplicationFactory<Program>
    {
        private readonly Guid _categoryId = categoryId ?? Guid.NewGuid();
        private readonly IReadOnlyList<Product> _products = products ?? [];

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.ConfigureTestServices(services =>
            {
                services.RemoveAll<IProductCatalogRepository>();
                services.AddSingleton<IProductCatalogRepository>(
                    new StubProductCatalogRepository(_categoryId, _products));
            });
        }
    }

    private sealed class StubProductCatalogRepository(
        Guid categoryId,
        IReadOnlyList<Product> products) : IProductCatalogRepository
    {
        private readonly Guid _categoryId = categoryId;
        private readonly IReadOnlyList<Product> _products = products;

        public Task<CategoryProductQueryResult?> GetCategoryWithProductsAsync(
            Guid requestedCategoryId,
            CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();
            if (requestedCategoryId != _categoryId)
            {
                return Task.FromResult<CategoryProductQueryResult?>(null);
            }

            var category = new Category
            {
                Id = _categoryId,
                Name = "Kids Wear",
                ImageUrl = "/images/categories/kids-wear.jpg"
            };

            return Task.FromResult<CategoryProductQueryResult?>(
                new CategoryProductQueryResult(category, _products));
        }

        public Task<ProductDetailResponseDto?> GetProductDetailAsync(
            Guid productId,
            CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();
            return Task.FromResult<ProductDetailResponseDto?>(null);
        }
    }
}
