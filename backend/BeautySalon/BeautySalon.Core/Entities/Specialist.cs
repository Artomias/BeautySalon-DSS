namespace BeautySalon.Core.Entities;

public class Specialist
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public string Bio { get; set; } = string.Empty;
    public int ExperienceYears { get; set; }

    public string? PhotoUrl { get; set; }

    public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
    public ICollection<ServiceSpecialist> ServiceSpecialists { get; set; } = new List<ServiceSpecialist>();
}