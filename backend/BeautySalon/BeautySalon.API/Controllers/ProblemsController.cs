using BeautySalon.Core.DTOs.Problem;
using BeautySalon.Core.Entities;
using BeautySalon.Core.Interfaces.Managers;
using BeautySalon.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class ProblemsController : ControllerBase
{
    private readonly IProblemManager _problemManager;

    public ProblemsController(IProblemManager problemManager)
    {
        _problemManager = problemManager;
    }

    // GET: api/problems
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<ProblemDto>>> GetProblems()
    {
        var problems = await _problemManager.GetProblemsAsync();
        return Ok(problems);
    }

    // POST: api/problems
    [HttpPost]
    public async Task<ActionResult<ProblemDto>> CreateProblem([FromBody] CreateProblemDto dto)
    {
        var problem = await _problemManager.CreateProblemAsync(dto);
        return CreatedAtAction(nameof(GetProblems), new { id = problem.Id }, problem);
    }

    // DELETE: api/problems/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteProblem(Guid id)
    {
        try
        {
            await _problemManager.DeleteProblemAsync(id);
            return Ok();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    // GET: api/problems/links
    // Get all service-problem links with their effectiveness scores
    [HttpGet("links")]
    public async Task<ActionResult<IEnumerable<ServiceProblemDto>>> GetLinks()
    {
        var links = await _problemManager.GetLinksAsync();
        return Ok(links);
    }

    // POST: api/problems/links
    // Create a link or update the effectiveness score
    [HttpPost("links")]
    public async Task<IActionResult> SetLink([FromBody] SetServiceProblemDto dto)
    {
        try
        {
            await _problemManager.CreateLinkAsync(dto);
            return Ok();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // DELETE: api/problems/links/{serviceId}/{problemId}
    [HttpDelete("links/{serviceId:guid}/{problemId:guid}")]
    public async Task<IActionResult> DeleteLink(Guid serviceId, Guid problemId)
    {
        try
        {
            await _problemManager.DeleteLinkAsync(serviceId, problemId);
            return Ok();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }
}