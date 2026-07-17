namespace BeautySalon.Core.DTOs.Specialist;

public class SetServiceSpecialistDto
{
    public Guid ServiceId { get; set; }
    public Guid SpecialistId { get; set; }
    public string ServiceName { get; set; } = string.Empty; 
    public string SpecialistName { get; set; } = string.Empty;
}