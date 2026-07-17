using BeautySalon.Core.Entities.Enums;

namespace BeautySalon.Core.Entities;

public class User
{
    public Guid Id { get; set; }
    public UserRole Role { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;

    public Specialist? SpecialistProfile { get; set; }
    public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
}