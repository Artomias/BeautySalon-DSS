namespace BeautySalon.Core.DTOs.Specialist;

public class CreateSpecialistDto
{
    public Guid UserId { get; set; }
    public string Bio { get; set; } = string.Empty;
    public int ExperienceYears { get; set; }
    public string? PhotoUrl { get; set; }
}