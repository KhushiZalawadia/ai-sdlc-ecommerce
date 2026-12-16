using FluentValidation;
using Kartly.Api.Dtos;
using Kartly.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Kartly.Api.Controllers;

[ApiController]
[Route("api/v1/categories/{categoryId}/products")]
public sealed class ProductsController(
    IProductCatalogService productCatalogService,
    IValidator<ProductListRequestDto> requestValidator) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(ProductListResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProductListResponseDto>> GetByCategory(
        [FromRoute] string categoryId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string sort = "default",
        [FromQuery] bool inStockOnly = false,
        CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(categoryId, out var parsedCategoryId))
        {
            return BadRequest(new
            {
                error = new
                {
                    code = "invalid_request",
                    message = "categoryId must be a valid Guid."
                }
            });
        }

        var request = new ProductListRequestDto
        {
            Page = page,
            PageSize = pageSize,
            Sort = sort,
            InStockOnly = inStockOnly
        };

        var validation = await requestValidator.ValidateAsync(request, cancellationToken);
        if (!validation.IsValid)
        {
            return BadRequest(new
            {
                error = new
                {
                    code = "invalid_request",
                    message = validation.Errors[0].ErrorMessage
                }
            });
        }

        try
        {
            var response = await productCatalogService.GetCategoryProductsAsync(
                parsedCategoryId,
                request,
                cancellationToken);

            if (response is null)
            {
                return NotFound(new
                {
                    error = new
                    {
                        code = "category_not_found",
                        message = "The category does not exist."
                    }
                });
            }

            return Ok(response);
        }
        catch (ValidationException exception)
        {
            return BadRequest(new
            {
                error = new
                {
                    code = "invalid_request",
                    message = exception.Errors.FirstOrDefault()?.ErrorMessage
                        ?? "The request is invalid."
                }
            });
        }
    }

    [HttpGet("~/api/v1/products/{productId}")]
    [ProducesResponseType(typeof(ProductDetailResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProductDetailResponseDto>> GetById(
        [FromRoute] string productId,
        CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(productId, out var parsedProductId))
        {
            return BadRequest(new
            {
                error = new
                {
                    code = "invalid_request",
                    message = "productId must be a valid Guid."
                }
            });
        }

        var product = await productCatalogService.GetProductDetailAsync(
            parsedProductId,
            cancellationToken);

        if (product is null)
        {
            return NotFound(new
            {
                error = new
                {
                    code = "product_not_found",
                    message = "The product does not exist."
                }
            });
        }

        return Ok(product);
    }
}
