using Kartly.Api.Data;
using Kartly.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kartly.Api.Repositaries;

public sealed class CategoryRepository(CategoryDbContext dbContext) : ICategoryRepository
{
    public async Task<IReadOnlyList<Category>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await dbContext.Categories
            .AsNoTracking()
            .OrderBy(category => category.Id)
            .ToListAsync(cancellationToken);
    }
}
