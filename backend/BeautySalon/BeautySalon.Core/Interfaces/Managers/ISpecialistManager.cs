using BeautySalon.Core.DTOs.Specialist;

namespace BeautySalon.Core.Interfaces.Managers;

public interface ISpecialistManager
{
    Task<IEnumerable<AvailableUserDto>> GetAvailableUsersAsync();
    Task<IEnumerable<SpecialistDto>> GetSpecialistsAsync();
    Task CreateSpecialistAsync(CreateSpecialistDto dto);
    Task UpdateSpecialistAsync(Guid id, UpdateSpecialistDto dto);
    Task DeleteSpecialistAsync(Guid id);

    Task<IEnumerable<SetServiceSpecialistDto>> GetLinksAsync();
    Task CreateLinkAsync(SetServiceSpecialistDto dto);
    Task DeleteLinkAsync(Guid serviceId, Guid specialistId);
}