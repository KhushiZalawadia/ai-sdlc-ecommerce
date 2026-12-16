    using FluentValidation;
using Kartly.Api.Dtos;
using Kartly.Api.Repositaries;

namespace Kartly.Api.Services;

public sealed class CategoryService(
    ICategoryRepository repository,
    IValidator<CategoryResponseDto> validator) : ICategoryService
{
    public async Task<IReadOnlyList<CategoryResponseDto>> GetAllAsync(CancellationToken cancellationToken)
    {
        var categories = await repository.GetAllAsync(cancellationToken);
        var response = new List<CategoryResponseDto>(categories.Count);

        foreach (var category in categories)
        {
            var item = new CategoryResponseDto
            {
                Id = category.Id.ToString(),
                Name = category.Name,
                Image = category.ImageUrl,
                Discount = category.DiscountText
            };

            await validator.ValidateAndThrowAsync(item, cancellationToken);
            response.Add(item);
        }

        return response;
    }
}
