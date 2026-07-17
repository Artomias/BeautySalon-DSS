using BeautySalon.Core.DTOs.Appointment;
using BeautySalon.Core.Entities;
using BeautySalon.Core.Entities.Enums;
using BeautySalon.Core.Interfaces.Managers;
using BeautySalon.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace BeautySalon.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AppointmentsController : ControllerBase
{
    private readonly IAppointmentManager _appointmentManager;

    public AppointmentsController(IAppointmentManager appointmentManager)
    {
        _appointmentManager = appointmentManager;
    }

    // POST: api/appointments
    [HttpPost]
    public async Task<ActionResult<AppointmentDto>> CreateAppointment(
        [FromBody] CreateAppointmentDto dto)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out var clientId))
        {
            return Unauthorized("Не вдалося ідентифікувати користувача.");
        }

        try
        {
            var appointmentDto = await _appointmentManager.CreateAppointmentAsync(clientId, dto);
            return CreatedAtAction(nameof(GetMyAppointments),
                new { id = appointmentDto.Id }, appointmentDto);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(ex.Message);
        }
    }

    // GET: api/appointments/my
    [HttpGet("my")]
    public async Task<ActionResult<IEnumerable<AppointmentDto>>> GetMyAppointments()
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out var clientId))
        {
            return Unauthorized();
        }

        var appointments = await 
            _appointmentManager.GetClientAppointmentsAsync(clientId);
        return Ok(appointments);
    }

    // GET: api/appointments
    // Get all appointments (Admin only)
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IEnumerable<AppointmentDto>>> GetAllAppointments()
    {
        var appointments = await _appointmentManager.GetAllAppointmentsAsync();
        return Ok(appointments);
    }

    // PATCH: api/appointments/{id}/cancel
    // Cancel appointment (Admin or Client who made the appointment)
    [HttpPatch("{id:guid}/cancel")]
    public async Task<IActionResult> CancelAppointment(Guid id)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var userRole = User.FindFirstValue(ClaimTypes.Role);

        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, 
                out var currentUserId))
        {
            return Unauthorized();
        }

        try
        {
            await _appointmentManager.CancelAppointmentAsync(id, currentUserId, userRole ?? string.Empty);
            return Ok();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(403, ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // PATCH: api/appointments/{id}/complete
    // Complete appointment (Admin only)
    [HttpPatch("{id:guid}/complete")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CompleteAppointment(Guid id)
    {
        try
        {
            await _appointmentManager.CompleteAppointmentAsync(id);
            return Ok();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }
}