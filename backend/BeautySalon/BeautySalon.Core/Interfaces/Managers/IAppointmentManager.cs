using BeautySalon.Core.DTOs.Appointment;

namespace BeautySalon.Core.Interfaces.Managers;

public interface IAppointmentManager
{
    Task<AppointmentDto> CreateAppointmentAsync(Guid clientId, CreateAppointmentDto dto);
    Task<IEnumerable<AppointmentDto>> GetClientAppointmentsAsync(Guid clientId);
    Task<IEnumerable<AppointmentDto>> GetAllAppointmentsAsync();

    Task CancelAppointmentAsync(Guid id, Guid currentUserId, string currentUserRole);
    Task CompleteAppointmentAsync(Guid id);
}