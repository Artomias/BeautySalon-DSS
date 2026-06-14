using BeautySalon.Core.Entities.Enums;

namespace BeautySalon.Core.DTOs.Appointment;

public class AppointmentResponseDto
{
    public Guid Id { get; set; }
    public string ServiceName { get; set; } = string.Empty;
    public string SpecialistName { get; set; } = string.Empty;
    public string ClientName { get; set; } = string.Empty;
    public DateTimeOffset StartTime { get; set; }
    public DateTimeOffset EndTime { get; set; }
    public AppointmentStatus Status { get; set; }
}