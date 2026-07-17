namespace BeautySalon.Core.DTOs.Specialist;

public class AvailableUserDto
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty; 
    public string Email { get; set; } = string.Empty;
}