using Kartly.Api.Entities;

namespace Kartly.Api.Repositaries;

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken);
}
