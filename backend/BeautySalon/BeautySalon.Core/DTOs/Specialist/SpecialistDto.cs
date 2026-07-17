namespace BeautySalon.Core.DTOs.Specialist;

public class SpecialistDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string FullName { get; set; } = string.Empty; 
    public string Bio { get; set; } = string.Empty; 
    public int ExperienceYears { get; set; }
    public string? PhotoUrl { get; set; } = string.Empty;
}