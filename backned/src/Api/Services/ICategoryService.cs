using Kartly.Api.Dtos;

namespace Kartly.Api.Services;

public interface ICategoryService
{
    Task<IReadOnlyList<CategoryResponseDto>> GetAllAsync(CancellationToken cancellationToken);
}
