using BeautySalon.Core.DTOs.Service;

namespace BeautySalon.Core.Interfaces.Managers;

public interface IServiceManager
{
    Task<IEnumerable<ServiceDto>> GetServicesAsync(ServiceFilterDto filter);
    Task<ServiceDto> CreateServiceAsync(CreateServiceDto dto);
    Task UpdateServiceAsync(Guid id, CreateServiceDto dto);
    Task DeleteServiceAsync(Guid id);
}