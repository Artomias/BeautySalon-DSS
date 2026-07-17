using BeautySalon.Core.Entities;

namespace BeautySalon.Core.Interfaces.Repositories;

public interface ISpecialistRepository
{
    Task<IEnumerable<User>> GetAvailableUsersAsync();
    Task<IEnumerable<Specialist>> GetAllSpecialistsAsync();
    Task<Specialist?> GetSpecialistByIdAsync(Guid id);
    Task<User?> GetUserByIdAsync(Guid id);
    Task<bool> SpecialistExistsForUserAsync(Guid userId);
    Task AddSpecialistAsync(Specialist specialist);
    Task UpdateSpecialistAsync(Specialist specialist);
    Task DeleteSpecialistAsync(Specialist specialist);

    // ServiceSpecialist links management
    Task<IEnumerable<ServiceSpecialist>> GetAllLinksAsync();
    Task<ServiceSpecialist?> GetLinkAsync(Guid serviceId, Guid specialistId);
    Task AddLinkAsync(ServiceSpecialist link);
    Task DeleteLinkAsync(ServiceSpecialist link);
}