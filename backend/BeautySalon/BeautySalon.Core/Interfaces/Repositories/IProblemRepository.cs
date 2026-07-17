using BeautySalon.Core.Entities;

namespace BeautySalon.Core.Interfaces.Repositories;

public interface IProblemRepository
{
    Task<IEnumerable<Problem>> GetAllAsync();
    Task<Problem?> GetByIdAsync(Guid id);
    Task AddAsync(Problem problem);
    Task DeleteAsync(Problem problem);

    // ServiceProblem link management
    Task<IEnumerable<ServiceProblem>> GetAllLinksAsync();
    Task<ServiceProblem?> GetLinkAsync(Guid serviceId, Guid problemId);
    Task AddLinkAsync(ServiceProblem link);
    Task DeleteLinkAsync(ServiceProblem link);
}