using System.Net;
using System.Text.Json;
using Kartly.Api.Entities;
using Kartly.Api.Repositaries;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;

namespace Kartly.Api.Tests;

public sealed class CategoriesEndpointTests
{
    [Fact]
    public async Task GetCategories_IsPublicAndReturnsArrayWithOptionalDiscountOmitted()
    {
        await using var application = new CategoriesApiFactory();
        using var client = application.CreateClient();

        using var response = await client.GetAsync("/api/v1/categories");
        var payload = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(payload);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(JsonValueKind.Array, json.RootElement.ValueKind);
        Assert.Equal(2, json.RootElement.GetArrayLength());
        var items = json.RootElement.EnumerateArray().ToArray();
        Assert.Equal("Kids Wear", items[0].GetProperty("name").GetString());
        Assert.Equal("UP TO 60% OFF", items[0].GetProperty("discount").GetString());
        Assert.Equal("/images/categories/size-inclusive-styles.jpg", items[1].GetProperty("image").GetString());
        Assert.False(items[1].TryGetProperty("discount", out _));
    }

    [Fact]
    public async Task GetCategories_ReturnsEmptyArrayWhenNoRowsExist()
    {
        await using var application = new CategoriesApiFactory([]);
        using var client = application.CreateClient();

        using var response = await client.GetAsync("/api/v1/categories");
        var payload = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("[]", payload);
    }

    private sealed class CategoriesApiFactory(IReadOnlyList<Category>? categories = null)
        : WebApplicationFactory<Program>
    {
        private readonly IReadOnlyList<Category> _categories = categories ??
        [
            new Category
            {
                Id = Guid.Parse("10000000-0000-4000-8000-000000000001"),
                Name = "Kids Wear",
                ImageUrl = "/images/categories/kids-wear.jpg",
                DiscountText = "UP TO 60% OFF"
            },
            new Category
            {
                Id = Guid.Parse("10000000-0000-4000-8000-000000000002"),
                Name = "Size-Inclusive Styles",
                ImageUrl = "/images/categories/size-inclusive-styles.jpg",
                DiscountText = null
            }
        ];

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.ConfigureTestServices(services =>
            {
                services.RemoveAll<ICategoryRepository>();
                services.AddSingleton<ICategoryRepository>(new StubCategoryRepository(_categories));
            });
        }
    }

    private sealed class StubCategoryRepository(IReadOnlyList<Category> categories) : ICategoryRepository
    {
        public Task<IReadOnlyList<Category>> GetAllAsync(CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();
            return Task.FromResult(categories);
        }
    }
}
