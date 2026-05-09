namespace BeautySalon.Core.DTOs.Appointment;

public class CreateAppointmentDto
{
    public Guid ServiceId { get; set; }
    public Guid SpecialistId { get; set; }
    public DateTimeOffset StartTime { get; set; }
}