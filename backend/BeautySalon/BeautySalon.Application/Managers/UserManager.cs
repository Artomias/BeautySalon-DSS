using BeautySalon.Core.DTOs.User;
using BeautySalon.Core.Interfaces.Managers;
using BeautySalon.Core.Interfaces.Repositories;

namespace BeautySalon.Application.Managers;

public class UserManager : IUserManager
{
    private readonly IUserRepository _userRepository;

    public UserManager(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<UserProfileDto> GetProfileAsync(Guid userId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            throw new KeyNotFoundException("Користувача не знайдено.");
        }

        return new UserProfileDto
        {
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone
        };
    }

    public async Task UpdateProfileAsync(Guid userId, UpdateProfileDto dto)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            throw new KeyNotFoundException("Користувача не знайдено.");
        }

        user.FullName = dto.FullName;
        user.Phone = dto.Phone;

        await _userRepository.UpdateAsync(user);
    }
}