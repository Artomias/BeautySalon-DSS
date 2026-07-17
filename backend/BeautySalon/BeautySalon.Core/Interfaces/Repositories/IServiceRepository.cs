using BeautySalon.Core.Entities;

namespace BeautySalon.Core.Interfaces.Repositories;

public interface IServiceRepository
{
    IQueryable<Service> GetAllAsQueryable();
    Task<Service?> GetByIdAsync(Guid id);
    Task AddAsync(Service service);
    Task UpdateAsync(Service service);
    Task DeleteAsync(Service service);
}