using BeautySalon.Core.DTOs.Specialist;
using BeautySalon.Core.Entities;
using BeautySalon.Core.Entities.Enums;
using BeautySalon.Core.Interfaces.Managers;
using BeautySalon.Core.Interfaces.Repositories;

namespace BeautySalon.Application.Managers;

public class SpecialistManager : ISpecialistManager
{
    private readonly ISpecialistRepository _repository;

    public SpecialistManager(ISpecialistRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<AvailableUserDto>> GetAvailableUsersAsync()
    {
        var users = await _repository.GetAvailableUsersAsync();
        return users.Select(u => new AvailableUserDto
        {
            Id = u.Id, FullName = u.FullName, Email = u.Email
        });
    }

    public async Task<IEnumerable<SpecialistDto>> GetSpecialistsAsync()
    {
        var specialists = await _repository.GetAllSpecialistsAsync();
        return specialists.Select(s => new SpecialistDto
        {
            Id = s.Id,
            UserId = s.UserId,
            FullName = s.User?.FullName ?? "Невідомо",
            Bio = s.Bio,
            ExperienceYears = s.ExperienceYears,
            PhotoUrl = s.PhotoUrl
        });
    }

    public async Task CreateSpecialistAsync(CreateSpecialistDto dto)
    {
        var user = await _repository.GetUserByIdAsync(dto.UserId);
        if (user == null) throw new KeyNotFoundException("Користувача не знайдено.");

        if (await _repository.SpecialistExistsForUserAsync(dto.UserId))
            throw new InvalidOperationException("Цей користувач вже є майстром.");

        user.Role = UserRole.Specialist;

        var specialist = new Specialist
        {
            Id = Guid.NewGuid(),
            UserId = dto.UserId,
            Bio = dto.Bio,
            ExperienceYears = dto.ExperienceYears,
            PhotoUrl = dto.PhotoUrl
        };

        await _repository.AddSpecialistAsync(specialist);
    }

    public async Task UpdateSpecialistAsync(Guid id, UpdateSpecialistDto dto)
    {
        var specialist = await _repository.GetSpecialistByIdAsync(id);
        if (specialist == null) throw new KeyNotFoundException("Майстра не знайдено.");

        specialist.Bio = dto.Bio;
        specialist.ExperienceYears = dto.ExperienceYears;
        specialist.PhotoUrl = dto.PhotoUrl;

        await _repository.UpdateSpecialistAsync(specialist);
    }

    public async Task DeleteSpecialistAsync(Guid id)
    {
        var specialist = await _repository.GetSpecialistByIdAsync(id);
        if (specialist == null) throw new KeyNotFoundException("Майстра не знайдено.");

        if (specialist.User != null)
        {
            specialist.User.Role = UserRole.Client;
        }

        await _repository.DeleteSpecialistAsync(specialist);
    }

    public async Task<IEnumerable<SetServiceSpecialistDto>> GetLinksAsync()
    {
        var links = await _repository.GetAllLinksAsync();
        return links.Select(ss => new SetServiceSpecialistDto
        {
            ServiceId = ss.ServiceId,
            SpecialistId = ss.SpecialistId,
            ServiceName = ss.Service?.Name ?? string.Empty,
            SpecialistName = ss.Specialist?.User?.FullName ?? string.Empty
        });
    }

    public async Task CreateLinkAsync(SetServiceSpecialistDto dto)
    {
        var existingLink = await _repository.GetLinkAsync(dto.ServiceId, 
            dto.SpecialistId);
        if (existingLink != null) return;

        await _repository.AddLinkAsync(new ServiceSpecialist
        {
            ServiceId = dto.ServiceId,
            SpecialistId = dto.SpecialistId
        });
    }

    public async Task DeleteLinkAsync(Guid serviceId, Guid specialistId)
    {
        var link = await _repository.GetLinkAsync(serviceId, specialistId);
        if (link != null)
        {
            await _repository.DeleteLinkAsync(link);
        }
    }
}