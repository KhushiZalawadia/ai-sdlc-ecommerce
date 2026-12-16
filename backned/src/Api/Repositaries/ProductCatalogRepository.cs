using Kartly.Api.Data;
using Kartly.Api.Dtos;
using Kartly.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kartly.Api.Repositaries;

public sealed class ProductCatalogRepository(CategoryDbContext dbContext) : IProductCatalogRepository
{
    public async Task<CategoryProductQueryResult?> GetCategoryWithProductsAsync(
        Guid categoryId,
        CancellationToken cancellationToken)
    {
        var rows = await (
            from joinedCategory in dbContext.Categories.AsNoTracking()
            join product in dbContext.Products.AsNoTracking()
                on joinedCategory.Id equals product.CategoryId
                into productGroup
            where joinedCategory.Id == categoryId
            from product in productGroup.DefaultIfEmpty()
            select new { Category = joinedCategory, Product = product }
        ).ToListAsync(cancellationToken);

        if (rows.Count == 0)
        {
            return null;
        }

        var category = rows[0].Category;
        var products = rows
            .Where(row => row.Product is not null)
            .Select(row => row.Product!)
            .ToList();

        return new CategoryProductQueryResult(category, products);
    }

    public Task<ProductDetailResponseDto?> GetProductDetailAsync(
        Guid productId,
        CancellationToken cancellationToken)
    {
        return (
            from product in dbContext.Products.AsNoTracking()
            join category in dbContext.Categories.AsNoTracking()
                on product.CategoryId equals category.Id
            where product.Id == productId
            select new ProductDetailResponseDto
            {
                Id = product.Id.ToString(),
                CategoryId = product.CategoryId.ToString(),
                CategoryName = category.Name,
                Name = product.Name,
                Description = product.Description,
                Image = product.ImageUrl,
                Price = product.Price!.Value,
                CompareAtPrice = product.CompareAtPrice,
                Currency = product.Currency,
                DiscountText = product.DiscountText,
                DiscountPercent = product.DiscountPercent,
                InStock = product.InStock,
                Rating = product.Rating,
                ReviewCount = product.ReviewCount,
                Brand = product.Brand,
                Colors = product.Colors ?? Array.Empty<string>(),
                Sizes = product.Sizes ?? Array.Empty<string>()
            }
        ).SingleOrDefaultAsync(cancellationToken);
    }
}
