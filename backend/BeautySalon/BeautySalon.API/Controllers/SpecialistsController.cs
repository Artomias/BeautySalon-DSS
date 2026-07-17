using BeautySalon.Core.DTOs.Specialist;
using BeautySalon.Core.Entities;
using BeautySalon.Core.Entities.Enums;
using BeautySalon.Core.Interfaces.Managers;
using BeautySalon.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class SpecialistsController : ControllerBase
{
    private readonly ISpecialistManager _specialistManager;

    public SpecialistsController(ISpecialistManager specialistManager)
    {
        _specialistManager = specialistManager;
    }

    // GET: api/specialists/available-users
    // Get users who are not yet specialists to allow admin to assign them as specialists
    [HttpGet("available-users")]
    public async Task<IActionResult> GetAvailableUsers()
    {
        var users = await _specialistManager.GetAvailableUsersAsync();
        return Ok(users);
    }

    // GET: api/specialists
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetSpecialists()
    {
        var specialists = await _specialistManager.GetSpecialistsAsync();
        return Ok(specialists);
    }

    // POST: api/specialists
    [HttpPost]
    public async Task<IActionResult> CreateSpecialist([FromBody] CreateSpecialistDto dto)
    {
        try
        {
            await _specialistManager.CreateSpecialistAsync(dto);
            return Ok();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // PUT: api/specialists/{id}
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateSpecialist(Guid id, [FromBody] UpdateSpecialistDto dto)
    {
        try
        {
            await _specialistManager.UpdateSpecialistAsync(id, dto);
            return Ok(new { message = "Профіль успішно оновлено." });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    // DELETE: api/specialists/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteSpecialist(Guid id)
    {
        try
        {
            await _specialistManager.DeleteSpecialistAsync(id);
            return Ok();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // GET: api/specialists/links
    [HttpGet("links")]
    [AllowAnonymous]
    public async Task<IActionResult> GetLinks()
    {
        var links = await _specialistManager.GetLinksAsync();
        return Ok(links);
    }

    // POST: api/specialists/links
    [HttpPost("links")]
    public async Task<IActionResult> SetLink([FromBody] SetServiceSpecialistDto dto)
    {
        await _specialistManager.CreateLinkAsync(dto);
        return Ok();
    }

    // DELETE: api/specialists/links/{serviceId}/{specialistId}
    [HttpDelete("links/{serviceId:guid}/{specialistId:guid}")]
    public async Task<IActionResult> DeleteLink(Guid serviceId, Guid specialistId)
    {
        await _specialistManager.DeleteLinkAsync(serviceId, specialistId);
        return Ok();
    }
}