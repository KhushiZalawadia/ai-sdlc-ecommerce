using System.Text.Json;
using FluentValidation;
using Kartly.Api.Dtos;
using Kartly.Api.Entities;
using Kartly.Api.Repositaries;
using Kartly.Api.Services;
using Xunit;

namespace Kartly.Api.Tests;

public sealed class CategoryServiceTests
{
    [Fact]
    public async Task GetAllAsync_MapsCategoriesAndPreservesNullDiscount()
    {
        var repository = new StubCategoryRepository(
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
        ]);
        var service = new CategoryService(repository, new CategoryResponseDtoValidator());

        var result = await service.GetAllAsync(CancellationToken.None);
        var json = JsonSerializer.Serialize(result);
        using var document = JsonDocument.Parse(json);
        var items = document.RootElement.EnumerateArray().ToArray();

        Assert.Equal(2, result.Count);
        Assert.Equal("Kids Wear", result[0].Name);
        Assert.Equal("/images/categories/kids-wear.jpg", result[0].Image);
        Assert.Equal("UP TO 60% OFF", result[0].Discount);
        Assert.Equal("Size-Inclusive Styles", result[1].Name);
        Assert.False(items[1].TryGetProperty("discount", out _));
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAnEmptyListWhenRepositoryIsEmpty()
    {
        var service = new CategoryService(
            new StubCategoryRepository([]),
            new CategoryResponseDtoValidator());

        var result = await service.GetAllAsync(CancellationToken.None);

        Assert.Empty(result);
    }

    [Fact]
    public async Task GetAllAsync_RejectsInvalidPersistedCategoryData()
    {
        var service = new CategoryService(
            new StubCategoryRepository(
            [
                new Category { Name = "", ImageUrl = "/images/categories/missing-name.jpg" }
            ]),
            new CategoryResponseDtoValidator());

        await Assert.ThrowsAsync<ValidationException>(
            () => service.GetAllAsync(CancellationToken.None));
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
