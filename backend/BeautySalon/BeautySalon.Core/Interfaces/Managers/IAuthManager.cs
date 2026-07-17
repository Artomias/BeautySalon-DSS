using BeautySalon.Core.DTOs.Auth;

namespace BeautySalon.Core.Interfaces.Managers;

public interface IAuthManager
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
}