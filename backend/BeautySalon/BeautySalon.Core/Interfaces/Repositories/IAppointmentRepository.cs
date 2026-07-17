using BeautySalon.Core.Entities;

namespace BeautySalon.Core.Interfaces.Repositories;

public interface IAppointmentRepository
{
    Task<Service?> GetServiceByIdAsync(Guid id);
    Task<Specialist?> GetSpecialistByIdAsync(Guid id);

    Task<bool> SpecialistProvidesServiceAsync(Guid serviceId, Guid specialistId);

    Task<Specialist?> GetFirstAvailableSpecialistForServiceAsync(Guid serviceId);

    Task<bool> IsSpecialistBusyAsync(Guid specialistId, DateTimeOffset startTime, DateTimeOffset endTime);

    Task AddAsync(Appointment appointment);
    Task<Appointment?> GetByIdAsync(Guid id);

    Task<IEnumerable<Appointment>> GetByClientIdAsync(Guid clientId);
    Task<IEnumerable<Appointment>> GetAllAsync();

    Task UpdateAsync(Appointment appointment);
}