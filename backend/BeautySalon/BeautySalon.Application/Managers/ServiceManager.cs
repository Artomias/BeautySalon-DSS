using BeautySalon.Core.DTOs.Service;
using BeautySalon.Core.Entities;
using BeautySalon.Core.Interfaces.Managers;
using BeautySalon.Core.Interfaces.Repositories;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.Application.Managers;

public class ServiceManager : IServiceManager
{
    private readonly IServiceRepository _repository;

    public ServiceManager(IServiceRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<ServiceDto>> GetServicesAsync(ServiceFilterDto filter)
    {
        var query = _repository.GetAllAsQueryable();

        if (filter.MinPrice.HasValue)
            query = query.Where(s => s.Price >= filter.MinPrice.Value);

        if (filter.MaxPrice.HasValue)
            query = query.Where(s => s.Price <= filter.MaxPrice.Value);

        if (filter.MaxDuration.HasValue)
            query = query.Where(s => s.DurationMinutes <= filter.MaxDuration.Value);

        if (filter.ProblemId.HasValue)
            query = query.Where(s => s.ServiceProblems.Any(sp => sp.ProblemId == filter.ProblemId.Value));

        var services = await query.Select(s => new ServiceDto
        {
            Id = s.Id,
            Name = s.Name,
            Description = s.Description,
            Price = s.Price,
            DurationMinutes = s.DurationMinutes,
            DiscomfortLevel = s.DiscomfortLevel
        }).ToListAsync();

        return services;
    }

    public async Task<ServiceDto> CreateServiceAsync(CreateServiceDto dto)
    {
        var service = new Service
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            Description = dto.Description,
            Price = dto.Price,
            DurationMinutes = dto.DurationMinutes,
            DiscomfortLevel = dto.DiscomfortLevel
        };

        await _repository.AddAsync(service);

        return new ServiceDto
        {
            Id = service.Id,
            Name = service.Name,
            Description = service.Description,
            Price = service.Price,
            DurationMinutes = service.DurationMinutes
        };
    }

    public async Task UpdateServiceAsync(Guid id, CreateServiceDto dto)
    {
        var service = await _repository.GetByIdAsync(id);

        if (service == null)
        {
            throw new KeyNotFoundException("Послугу не знайдено.");
        }

        service.Name = dto.Name;
        service.Description = dto.Description;
        service.Price = dto.Price;
        service.DurationMinutes = dto.DurationMinutes;
        service.DiscomfortLevel = dto.DiscomfortLevel;

        await _repository.UpdateAsync(service);
    }

    public async Task DeleteServiceAsync(Guid id)
    {
        var service = await _repository.GetByIdAsync(id);

        if (service == null)
        {
            throw new KeyNotFoundException("Послугу не знайдено.");
        }

        await _repository.DeleteAsync(service);
    }
}