using BeautySalon.Core.DTOs.DSS;
using BeautySalon.Core.Interfaces.Managers;
using Microsoft.AspNetCore.Mvc;

namespace BeautySalon.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DssController : ControllerBase
{
    private readonly IDssManager _dssManager;

    public DssController(IDssManager dssManager)
    {
        _dssManager = dssManager;
    }

    [HttpGet("problems")]
    public async Task<IActionResult> GetProblems()
    {
        var problems = await _dssManager.GetProblemsAsync();
        return Ok(problems);
    }

    [HttpPost("recommend")]
    public async Task<IActionResult> GetRecommendation([FromBody] DssRequestDto request)
    {
        try
        {
            var recommendations = await _dssManager.GetRecommendationsAsync(request);
            return Ok(recommendations);
        }
        catch (KeyNotFoundException ex)
        {
            return BadRequest(ex.Message);
        }
    }
}