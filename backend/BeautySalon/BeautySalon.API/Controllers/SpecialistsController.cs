using BeautySalon.Core.DTOs.Specialist;
using BeautySalon.Core.Entities;
using BeautySalon.Core.Entities.Enums;
using BeautySalon.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")] // Керування доступне лише адміну
public class SpecialistsController(BeautySalonDbContext context) : ControllerBase
{
    // GET: api/specialists/available-users
    // Get users who are not yet specialists to allow admin to assign them as specialists
    [HttpGet("available-users")]
    public async Task<IActionResult> GetAvailableUsers()
    {
        var users = await context.Users
            .Where(u => u.Role == UserRole.Client)
            .Select(u => new { u.Id, u.FullName, u.Email })
            .ToListAsync();

        return Ok(users);
    }

    // GET: api/specialists
    [HttpGet]
    [AllowAnonymous] // Allow anyone to view specialists for frontend display
    public async Task<IActionResult> GetSpecialists()
    {
        var specialists = await context.Specialists
            .Include(s => s.User)
            .Select(s => new {
                s.Id,
                s.UserId,
                s.User.FullName,
                s.Bio,
                s.ExperienceYears,
                s.PhotoUrl
            })
            .ToListAsync();

        return Ok(specialists);
    }

    // POST: api/specialists
    [HttpPost]
    public async Task<IActionResult> CreateSpecialist([FromBody] CreateSpecialistDto dto)
    {
        var specialist = new Specialist
        {
            Id = Guid.NewGuid(),
            UserId = dto.UserId,
            Bio = dto.Bio,
            ExperienceYears = dto.ExperienceYears,
            PhotoUrl = dto.PhotoUrl
        };

        var user = await context.Users.FindAsync(dto.UserId);
        if (user == null)
        {
            return NotFound();
        }

        var existingSpecialist = await context.Specialists.AnyAsync(s => s.UserId == dto.UserId);
        if (existingSpecialist)
        {
            return BadRequest("Цей користувач вже є майстром.");
        }

        user.Role = UserRole.Specialist;

        context.Specialists.Add(specialist);
        await context.SaveChangesAsync();
        return Ok();
    }

    // PUT: api/specialists/{id}
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateSpecialist(Guid id, [FromBody] UpdateSpecialistDto dto)
    {
        var specialist = await context.Specialists.FindAsync(id);

        if (specialist == null)
        {
            return NotFound("Майстра не знайдено.");
        }

        specialist.Bio = dto.Bio;
        specialist.ExperienceYears = dto.ExperienceYears;
        specialist.PhotoUrl = dto.PhotoUrl;

        await context.SaveChangesAsync();

        return Ok(new { message = "Профіль успішно оновлено." });
    }

    // DELETE: api/specialists/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteSpecialist(Guid id)
    {
        // 1. Використовуємо Include, щоб одразу підтягнути дані Користувача
        var specialist = await context.Specialists
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (specialist == null)
        {
            return NotFound();
        }

        // 2. Тепер specialist.User точно не null, і ми можемо напряму змінити його роль
        if (specialist.User != null)
        {
            specialist.User.Role = UserRole.Client; // Повертаємо роль клієнта
        }

        // 3. Видаляємо профіль майстра
        context.Specialists.Remove(specialist);

        await context.SaveChangesAsync();
        return Ok();
    }

    // GET: api/specialists/links
    [HttpGet("links")]
    [AllowAnonymous]
    public async Task<IActionResult> GetLinks()
    {
        var links = await context.ServiceSpecialists
            .Include(ss => ss.Service)
            .Include(ss => ss.Specialist).ThenInclude(s => s.User)
            .Select(ss => new {
                ss.ServiceId,
                ss.SpecialistId,
                ServiceName = ss.Service.Name,
                SpecialistName = ss.Specialist.User.FullName
            })
            .ToListAsync();

        return Ok(links);
    }

    // POST: api/specialists/links
    [HttpPost("links")]
    public async Task<IActionResult> SetLink([FromBody] SetServiceSpecialistDto dto)
    {
        var exists = await context.ServiceSpecialists
            .AnyAsync(ss => ss.ServiceId == dto.ServiceId && ss.SpecialistId == dto.SpecialistId);

        if (exists)
        {
            return Ok();
        }

        context.ServiceSpecialists.Add(new ServiceSpecialist
        {
            ServiceId = dto.ServiceId,
            SpecialistId = dto.SpecialistId
        });
        await context.SaveChangesAsync();

        return Ok();
    }

    // DELETE: api/specialists/links/{serviceId}/{specialistId}
    [HttpDelete("links/{serviceId:guid}/{specialistId:guid}")]
    public async Task<IActionResult> DeleteLink(Guid serviceId, Guid specialistId)
    {
        var link = await context.ServiceSpecialists
            .FirstOrDefaultAsync(ss => ss.ServiceId == serviceId && ss.SpecialistId == specialistId);

        if (link == null)
        {
            return Ok();
        }

        context.ServiceSpecialists.Remove(link);
        await context.SaveChangesAsync();

        return Ok();
    }
}