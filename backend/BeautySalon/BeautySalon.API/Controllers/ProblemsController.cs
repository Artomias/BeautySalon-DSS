using BeautySalon.Core.DTOs.Problem;
using BeautySalon.Core.Entities;
using BeautySalon.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class ProblemsController(BeautySalonDbContext context) : ControllerBase
{
    // GET: api/problems
    [HttpGet]
    [AllowAnonymous] // Дозволяємо читати всім (для опитувальника)
    public async Task<IActionResult> GetProblems()
    {
        return Ok(await context.Problems.ToListAsync());
    }

    // POST: api/problems
    [HttpPost]
    public async Task<IActionResult> CreateProblem([FromBody] CreateProblemDto dto)
    {
        var problem = new Problem { Id = Guid.NewGuid(), Name = dto.Name };
        context.Problems.Add(problem);
        await context.SaveChangesAsync();
        return Ok(problem);
    }

    // DELETE: api/problems/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProblem(Guid id)
    {
        var problem = await context.Problems.FindAsync(id);
        if (problem == null) return NotFound();

        context.Problems.Remove(problem);
        await context.SaveChangesAsync();
        return Ok();
    }

    // GET: api/problems/links
    // Get all service-problem links with their effectiveness scores
    [HttpGet("links")]
    public async Task<IActionResult> GetLinks()
    {
        var links = await context.ServiceProblems
            .Include(sp => sp.Service)
            .Include(sp => sp.Problem)
            .Select(sp => new {
                sp.ServiceId,
                sp.ProblemId,
                ServiceName = sp.Service.Name,
                ProblemName = sp.Problem.Name,
                sp.EffectivenessScore
            })
            .ToListAsync();

        return Ok(links);
    }

    // POST: api/problems/links
    // Create a link or update the effectiveness score
    [HttpPost("links")]
    public async Task<IActionResult> SetLink([FromBody] SetServiceProblemDto dto)
    {
        var existingLink = await context.ServiceProblems
            .FirstOrDefaultAsync(sp => sp.ServiceId == dto.ServiceId && 
                                       sp.ProblemId == dto.ProblemId);

        if (existingLink != null)
        {
            existingLink.EffectivenessScore = dto.EffectivenessScore;
        }
        else
        {
            context.ServiceProblems.Add(new ServiceProblem
            {
                ServiceId = dto.ServiceId,
                ProblemId = dto.ProblemId,
                EffectivenessScore = dto.EffectivenessScore
            });
        }

        await context.SaveChangesAsync();
        return Ok();
    }

    // DELETE: api/problems/links/{serviceId}/{problemId}
    [HttpDelete("links/{serviceId}/{problemId}")]
    public async Task<IActionResult> DeleteLink(Guid serviceId, Guid problemId)
    {
        var link = await context.ServiceProblems
            .FirstOrDefaultAsync(sp => sp.ServiceId == serviceId && sp.ProblemId == problemId);

        if (link == null)
        {
            return Ok();
        }

        context.ServiceProblems.Remove(link);
        await context.SaveChangesAsync();
        return Ok();
    }
}