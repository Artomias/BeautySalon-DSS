namespace BeautySalon.Core.DTOs.Specialist;

public class UpdateSpecialistDto
{
    public string Bio { get; set; } = string.Empty;
    public int ExperienceYears { get; set; }
    public string? PhotoUrl { get; set; }
}