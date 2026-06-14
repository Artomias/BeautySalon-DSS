using BeautySalon.Core.DTOs.Appointment;
using BeautySalon.Core.Entities;
using BeautySalon.Core.Entities.Enums;
using BeautySalon.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace BeautySalon.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AppointmentsController(BeautySalonDbContext context) : ControllerBase
{
    // POST: api/appointments
    [HttpPost]
    public async Task<ActionResult<AppointmentResponseDto>> CreateAppointment(
        [FromBody] CreateAppointmentDto dto)
    {
        // Get user ID from claims
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out var clientId))
        {
            return Unauthorized("Не вдалося ідентифікувати користувача.");
        }

        var client = await context.Users.FindAsync(clientId);

        // Check if the service exists
        var service = await context.Services.FindAsync(dto.ServiceId);
        if (service == null)
        {
            return NotFound("Послугу не знайдено.");
        }

        // Calculate end time based on service duration
        var endTime = dto.StartTime.AddMinutes(service.DurationMinutes);

        // Specialist selection logic:
        Specialist? specialist = null;

        if (dto.SpecialistId != Guid.Empty)
        {
            // А: Client comes from DSS result with a specific specialist
            specialist = await context.Specialists
                .Include(s => s.User)
                .FirstOrDefaultAsync(s => s.Id == dto.SpecialistId);

            if (specialist == null) return NotFound("Обраного майстра не знайдено.");

            // Check if this specialist provides the selected service
            var providesService = await context.ServiceSpecialists
                .AnyAsync(ss => ss.ServiceId == dto.ServiceId && ss.SpecialistId == dto.SpecialistId);

            if (!providesService) return BadRequest("Цей майстер не надає обрану послугу.");
        }
        else
        {
            //B: Client comes from service catalog
            // Знаходимо першого вільного майстра, який вміє робити ЦЮ послугу.
            specialist = await context.Specialists
                .Include(s => s.User)
                .Where(s => s.ServiceSpecialists.Any(ss => ss.ServiceId == dto.ServiceId))
                .FirstOrDefaultAsync();

            if (specialist == null) return NotFound("Для цієї послуги поки не призначено жодного майстра.");
        }

        // Overlapping appointment check
        var isBusy = await context.Appointments.AnyAsync(a =>
            a.SpecialistId == specialist.Id &&
            a.Status != AppointmentStatus.Cancelled &&
            ((dto.StartTime >= a.StartTime && dto.StartTime < a.EndTime) ||
             (endTime > a.StartTime && endTime <= a.EndTime)));

        if (isBusy) return BadRequest("На жаль, цей час у майстра вже зайнято. Оберіть інший.");

        // Create appointment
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

        context.Appointments.Add(appointment);
        await context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetMyAppointments), new { id = appointment.Id },
            new AppointmentResponseDto
            {
                Id = appointment.Id,
                ServiceName = service.Name,
                SpecialistName = specialist.User.FullName ?? "Майстер",
                ClientName = client?.FullName ?? "Клієнт",
                StartTime = appointment.StartTime,
                EndTime = appointment.EndTime,
                Status = appointment.Status
            });
    }

    // GET: api/appointments/my
    [HttpGet("my")]
    public async Task<ActionResult<IEnumerable<AppointmentResponseDto>>> GetMyAppointments()
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out var clientId))
            return Unauthorized();

        var appointments = await context.Appointments
            .Include(a => a.Service)
            .Include(a => a.Specialist).ThenInclude(s => s.User)
            .Where(a => a.ClientId == clientId)
            .OrderByDescending(a => a.StartTime)
            .Select(a => new AppointmentResponseDto
            {
                Id = a.Id,
                ServiceName = a.Service.Name,
                SpecialistName = a.Specialist.User.FullName,
                ClientName = a.Client.FullName,
                StartTime = a.StartTime,
                EndTime = a.EndTime,
                Status = a.Status
            })
            .ToListAsync();

        return Ok(appointments);
    }

    // GET: api/appointments
    // Get all appointments (Admin only)
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IEnumerable<AppointmentResponseDto>>> GetAllAppointments()
    {
        var appointments = await context.Appointments
            .OrderByDescending(a => a.StartTime)
            .Select(a => new AppointmentResponseDto
            {
                Id = a.Id,
                ServiceName = a.Service.Name,
                SpecialistName = a.Specialist.User.FullName,
                ClientName = a.Client.FullName,
                StartTime = a.StartTime,
                EndTime = a.EndTime,
                Status = a.Status
            })
            .ToListAsync();

        return Ok(appointments);
    }

    // PATCH: api/appointments/{id}/cancel
    // Cancel appointment (Admin or Client who made the appointment)
    [HttpPatch("{id:guid}/cancel")]
    public async Task<IActionResult> CancelAppointment(Guid id)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var userRole = User.FindFirstValue(ClaimTypes.Role);

        var appointment = await context.Appointments.FindAsync(id);
        if (appointment == null) return NotFound("Запис не знайдено.");

        if (userRole != "Admin" && appointment.ClientId.ToString() != userIdString)
        {
            return Forbid("Ви не можете скасувати чужий запис.");
        }

        if (appointment.Status != AppointmentStatus.Scheduled)
        {
            return BadRequest("Можна скасувати лише заплановані візити.");
        }

        appointment.Status = AppointmentStatus.Cancelled;
        await context.SaveChangesAsync();

        return Ok();
    }

    // PATCH: api/appointments/{id}/complete
    // Complete appointment (Admin only)
    [HttpPatch("{id:guid}/complete")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CompleteAppointment(Guid id)
    {
        var appointment = await context.Appointments.FindAsync(id);
        if (appointment == null) return NotFound("Запис не знайдено.");

        if (appointment.Status != AppointmentStatus.Scheduled)
        {
            return BadRequest("Тільки заплановані візити можна відмітити як виконані.");
        }

        appointment.Status = AppointmentStatus.Completed;
        await context.SaveChangesAsync();

        return Ok();
    }
}