using BeautySalon.Core.Entities.Enums;

namespace BeautySalon.Core.DTOs.Service;

public class AuthResponseDto
{
    public Guid UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public string Token { get; set; } = string.Empty;
}