using BeautySalon.Core.DTOs.User;

namespace BeautySalon.Core.Interfaces.Managers;

public interface IUserManager
{
    Task<UserProfileDto> GetProfileAsync(Guid userId);
    Task UpdateProfileAsync(Guid userId, UpdateProfileDto dto);
}