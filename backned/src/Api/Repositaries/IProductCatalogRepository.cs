using Kartly.Api.Entities;
using Kartly.Api.Dtos;

namespace Kartly.Api.Repositaries;

public sealed record CategoryProductQueryResult(Category Category, IReadOnlyList<Product> Products);

public interface IProductCatalogRepository
{
    Task<CategoryProductQueryResult?> GetCategoryWithProductsAsync(
        Guid categoryId,
        CancellationToken cancellationToken);

    Task<ProductDetailResponseDto?> GetProductDetailAsync(
        Guid productId,
        CancellationToken cancellationToken);
}
