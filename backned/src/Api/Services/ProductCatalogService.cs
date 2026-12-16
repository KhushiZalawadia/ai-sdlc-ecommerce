using FluentValidation;
using Kartly.Api.Dtos;
using Kartly.Api.Entities;
using Kartly.Api.Repositaries;

namespace Kartly.Api.Services;

public sealed class ProductCatalogService(
    IProductCatalogRepository repository,
    IValidator<ProductResponseDto> productValidator,
    IValidator<ProductListResponseDto> responseValidator,
    IValidator<ProductListRequestDto> requestValidator,
    IValidator<ProductDetailResponseDto> productDetailValidator) : IProductCatalogService
{
    public async Task<ProductDetailResponseDto?> GetProductDetailAsync(
        Guid productId,
        CancellationToken cancellationToken)
    {
        var product = await repository.GetProductDetailAsync(productId, cancellationToken);
        if (product is not null)
        {
            await productDetailValidator.ValidateAndThrowAsync(product, cancellationToken);
        }

        return product;
    }

    public async Task<ProductListResponseDto?> GetCategoryProductsAsync(
        Guid categoryId,
        ProductListRequestDto request,
        CancellationToken cancellationToken)
    {
        await requestValidator.ValidateAndThrowAsync(request, cancellationToken);

        var result = await repository.GetCategoryWithProductsAsync(categoryId, cancellationToken);
        if (result is null)
        {
            return null;
        }

        IEnumerable<Product> filtered = result.Products;
        if (request.InStockOnly)
        {
            filtered = filtered.Where(product => product.InStock);
        }

        var matching = filtered.ToList();
        var ordered = ApplySort(matching, request.Sort);

        var totalCount = ordered.Count;
        var totalPages = totalCount == 0
            ? 0
            : (int)Math.Ceiling(totalCount / (double)request.PageSize);

        if (totalCount == 0)
        {
            if (request.Page != 1)
            {
                throw new ValidationException("Page must be 1 when the category has no products.");
            }
        }
        else if (request.Page > totalPages)
        {
            throw new ValidationException("Page exceeds the available number of pages.");
        }

        var paged = ordered
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToList();

        var items = new List<ProductResponseDto>(paged.Count);
        foreach (var product in paged)
        {
            var item = new ProductResponseDto
            {
                Id = product.Id.ToString(),
                Name = product.Name,
                Image = product.ImageUrl,
                Price = product.InStock ? product.Price : null,
                CompareAtPrice = product.CompareAtPrice,
                Currency = product.Currency,
                DiscountText = product.DiscountText,
                DiscountPercent = product.DiscountPercent,
                InStock = product.InStock,
                Rating = product.Rating,
                ReviewCount = product.ReviewCount,
                Brand = product.Brand,
                Colors = product.Colors is null ? null : product.Colors.ToArray(),
                Sizes = product.Sizes is null ? null : product.Sizes.ToArray()
            };

            await productValidator.ValidateAndThrowAsync(item, cancellationToken);
            items.Add(item);
        }

        var response = new ProductListResponseDto
        {
            CategoryId = result.Category.Id.ToString(),
            CategoryName = result.Category.Name,
            Page = request.Page,
            PageSize = request.PageSize,
            TotalCount = totalCount,
            TotalPages = totalPages,
            Items = items
        };

        await responseValidator.ValidateAndThrowAsync(response, cancellationToken);
        return response;
    }

    private static IReadOnlyList<Product> ApplySort(
        IReadOnlyCollection<Product> products,
        string sort)
    {
        return sort switch
        {
            "price_asc" => products
                .OrderBy(product => product.Price is null)
                .ThenBy(product => product.Price)
                .ThenBy(product => product.Id)
                .ToList(),
            "price_desc" => products
                .OrderBy(product => product.Price is null)
                .ThenByDescending(product => product.Price)
                .ThenBy(product => product.Id)
                .ToList(),
            "newest" => products
                .OrderByDescending(product => product.CreatedAt)
                .ThenBy(product => product.Id)
                .ToList(),
            "popular" => products
                .OrderByDescending(product => product.ReviewCount ?? 0)
                .ThenBy(product => product.Id)
                .ToList(),
            _ => products
                .OrderByDescending(product => product.CreatedAt)
                .ThenBy(product => product.Id)
                .ToList()
        };
    }
}
