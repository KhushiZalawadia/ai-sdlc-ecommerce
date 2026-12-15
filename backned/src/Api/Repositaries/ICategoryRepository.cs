using Kartly.Api.Entities;

namespace Kartly.Api.Repositaries;

public interface ICategoryRepository
{
    Task<IReadOnlyList<Category>> GetAllAsync(CancellationToken cancellationToken);
}
