using Kartly.Api.Data;
using Kartly.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kartly.Api.Repositaries;

public sealed class UserRepository(CategoryDbContext dbContext) : IUserRepository
{
    public Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken)
    {
        return dbContext.Users
            .AsNoTracking()
            .SingleOrDefaultAsync(user => user.Email == email, cancellationToken);
    }
}
