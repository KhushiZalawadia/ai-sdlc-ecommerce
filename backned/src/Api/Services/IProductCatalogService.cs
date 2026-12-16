using Kartly.Api.Dtos;

namespace Kartly.Api.Services;

public interface IProductCatalogService
{
    Task<ProductListResponseDto?> GetCategoryProductsAsync(
        Guid categoryId,
        ProductListRequestDto request,
        CancellationToken cancellationToken);

    Task<ProductDetailResponseDto?> GetProductDetailAsync(
        Guid productId,
        CancellationToken cancellationToken);
}
