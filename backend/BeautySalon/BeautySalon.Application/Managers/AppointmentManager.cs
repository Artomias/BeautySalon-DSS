using BeautySalon.Core.DTOs.Appointment;
using BeautySalon.Core.Entities;
using BeautySalon.Core.Entities.Enums;
using BeautySalon.Core.Interfaces.Managers;
using BeautySalon.Core.Interfaces.Repositories;

namespace BeautySalon.Application.Managers;

public class AppointmentManager : IAppointmentManager
{
    private readonly IAppointmentRepository _repository;
    // Нам потрібен репозиторій спеціалістів, щоб отримати ім'я клієнта при створенні запису
    private readonly ISpecialistRepository _userRepository;

    public AppointmentManager(IAppointmentRepository repository, 
        ISpecialistRepository userRepository)
    {
        _repository = repository;
        _userRepository = userRepository;
    }

    public async Task<AppointmentDto> CreateAppointmentAsync(Guid clientId, 
        CreateAppointmentDto dto)
    {
        var client = await _userRepository.GetUserByIdAsync(clientId);
        if (client == null) throw new UnauthorizedAccessException("Користувача не знайдено.");

        var service = await _repository.GetServiceByIdAsync(dto.ServiceId);
        if (service == null) throw new KeyNotFoundException("Послугу не знайдено.");

        var endTime = dto.StartTime.AddMinutes(service.DurationMinutes);
        Specialist? specialist = null;

        if (dto.SpecialistId != Guid.Empty)
        {
            specialist = await _repository.GetSpecialistByIdAsync(dto.SpecialistId);
            if (specialist == null) throw new KeyNotFoundException(
                "Обраного майстра не знайдено.");

            var providesService = await _repository.SpecialistProvidesServiceAsync(
                dto.ServiceId, dto.SpecialistId);
            if (!providesService) throw new InvalidOperationException(
                "Цей майстер не надає обрану послугу.");
        }
        else
        {
            specialist = await _repository.GetFirstAvailableSpecialistForServiceAsync(dto.ServiceId);
            if (specialist == null) throw new KeyNotFoundException(
                "Для цієї послуги поки не призначено жодного майстра.");
        }

        var isBusy = await _repository.IsSpecialistBusyAsync(specialist.Id, dto.StartTime, endTime);
        if (isBusy) throw new InvalidOperationException(
            "На жаль, цей час у майстра вже зайнято. Оберіть інший.");

        var appointment = new Appointment
        {
            Id = Guid.NewGuid(),
            ClientId = clientId,
            SpecialistId = specialist.Id,
            ServiceId = service.Id,
            StartTime = dto.StartTime,
            EndTime = endTime,
            Status = AppointmentStatus.Scheduled
        };

        await _repository.AddAsync(appointment);

        return new AppointmentDto
        {
            Id = appointment.Id,
            ServiceName = service.Name,
            SpecialistName = specialist.User?.FullName ?? "Майстер",
            ClientName = client.FullName,
            StartTime = appointment.StartTime,
            EndTime = appointment.EndTime,
            Status = appointment.Status
        };
    }

    public async Task<IEnumerable<AppointmentDto>> GetClientAppointmentsAsync(Guid clientId)
    {
        var appointments = await _repository.GetByClientIdAsync(clientId);
        return MapToDtoList(appointments);
    }

    public async Task<IEnumerable<AppointmentDto>> GetAllAppointmentsAsync()
    {
        var appointments = await _repository.GetAllAsync();
        return MapToDtoList(appointments);
    }

    public async Task CancelAppointmentAsync(Guid id, Guid currentUserId, string currentUserRole)
    {
        var appointment = await _repository.GetByIdAsync(id);
        if (appointment == null) throw new KeyNotFoundException("Запис не знайдено.");

        if (currentUserRole != "Admin" && appointment.ClientId != currentUserId)
        {
            throw new UnauthorizedAccessException("Ви не можете скасувати чужий запис.");
        }

        if (appointment.Status != AppointmentStatus.Scheduled)
        {
            throw new InvalidOperationException("Можна скасувати лише заплановані візити.");
        }

        appointment.Status = AppointmentStatus.Cancelled;
        await _repository.UpdateAsync(appointment);
    }

    public async Task CompleteAppointmentAsync(Guid id)
    {
        var appointment = await _repository.GetByIdAsync(id);
        if (appointment == null) throw new KeyNotFoundException("Запис не знайдено.");

        if (appointment.Status != AppointmentStatus.Scheduled)
        {
            throw new InvalidOperationException(
                "Тільки заплановані візити можна відмітити як виконані.");
        }

        appointment.Status = AppointmentStatus.Completed;
        await _repository.UpdateAsync(appointment);
    }

    private static IEnumerable<AppointmentDto> MapToDtoList(IEnumerable<Appointment> appointments)
    {
        return appointments.Select(a => new AppointmentDto
        {
            Id = a.Id,
            ServiceName = a.Service?.Name ?? "",
            SpecialistName = a.Specialist?.User?.FullName ?? "",
            ClientName = a.Client?.FullName ?? "",
            StartTime = a.StartTime,
            EndTime = a.EndTime,
            Status = a.Status
        });
    }
}