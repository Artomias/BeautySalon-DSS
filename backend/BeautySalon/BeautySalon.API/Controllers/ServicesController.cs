using BeautySalon.Core.DTOs.Service;
using BeautySalon.Core.Entities;
using BeautySalon.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ServicesController : ControllerBase
{
    private readonly BeautySalonDbContext _context;

    public ServicesController (BeautySalonDbContext context)
    {
        _context = context;
    }

    // GET: api/services
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ServiceDto>>> GetServices([FromQuery] ServiceFilterDto filter)
    {
        var query = _context.Services.AsQueryable();

        if (filter.MinPrice.HasValue)
            query = query.Where(s => s.Price >= filter.MinPrice.Value);

        if (filter.MaxPrice.HasValue)
            query = query.Where(s => s.Price <= filter.MaxPrice.Value);

        if (filter.MaxDuration.HasValue)
            query = query.Where(s => s.DurationMinutes <= filter.MaxDuration.Value);

        if (filter.ProblemId.HasValue)
        {
            query = query.Where(s => s.ServiceProblems.Any(sp => sp.ProblemId == filter.ProblemId.Value));
        }

        // 3. Виконуємо запит та перетворюємо у DTO
        var services = await query
            .Select(s => new ServiceDto
            {
                Id = s.Id,
                Name = s.Name,
                Description = s.Description,
                Price = s.Price,
                DurationMinutes = s.DurationMinutes,
                DiscomfortLevel = s.DiscomfortLevel
            })
            .ToListAsync();

        return Ok(services);
    }

    // POST: api/services
    //to-do: add validation, error handling
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<ServiceDto>> CreateService([FromBody] CreateServiceDto dto)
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

        _context.Services.Add(service);
        await _context.SaveChangesAsync();

        var responseDto = new ServiceDto
        {
            Id = service.Id,
            Name = service.Name,
            Description = service.Description,
            Price = service.Price,
            DurationMinutes = service.DurationMinutes
        };

        // Return 201 Created
        return CreatedAtAction(nameof(GetServices), new { id = service.Id }, responseDto);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateService(Guid id, [FromBody] CreateServiceDto dto)
    {
        var service = await _context.Services.FindAsync(id);

        if (service == null)
        {
            return NotFound("Послугу не знайдено.");
        }

        service.Name = dto.Name;
        service.Description = dto.Description;
        service.Price = dto.Price;
        service.DurationMinutes = dto.DurationMinutes;
        service.DiscomfortLevel = dto.DiscomfortLevel;

        await _context.SaveChangesAsync();

        return Ok();
    }

    // DELETE: api/services/{id}
    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteService(Guid id)
    {
        var service = await _context.Services.FindAsync(id);

        if (service == null)
        {
            return NotFound("Послугу не знайдено.");
        }

        _context.Services.Remove(service);
        await _context.SaveChangesAsync();

        return Ok();
    }
}