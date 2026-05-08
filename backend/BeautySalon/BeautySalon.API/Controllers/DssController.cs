using BeautySalon.Core.DTOs.DSS;
using BeautySalon.Core.Services.DSS;
using BeautySalon.Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DssController : ControllerBase
{
    private readonly BeautySalonDbContext _context;
    private readonly TopsisCalculator _calculator;

    public DssController(BeautySalonDbContext context)
    {
        _context = context;
        _calculator = new TopsisCalculator(); // to-do: inject via DI
    }

    // GET: api/dss/problems
    // Get all problems for dropdown selection in the frontend
    [HttpGet("problems")]
    public async Task<IActionResult> GetProblems()
    {
        var problems = await _context.Problems
            .Select(p => new { p.Id, p.Name })
            .ToListAsync();

        return Ok(problems);
    }

    // POST: api/dss/recommend
    // Main recommendation calculation endpoint
    [HttpPost("recommend")]
    public async Task<IActionResult> GetRecommendation([FromBody] DssRequestDto request)
    {
        // Get all services that can solve the selected problem
        // along with their effectiveness scores
        var servicesForProblem = await _context.ServiceProblems
            .Include(sp => sp.Service)
            .Where(sp => sp.ProblemId == request.ProblemId)
            .ToListAsync();

        if (servicesForProblem.Count == 0)
        {
            return BadRequest("На жаль, у базі немає послуг для вирішення цієї проблеми.");
        }

        // Forming alternatives for the TOPSIS calculation
        var alternatives = new List<Alternative>();
        foreach (var sp in servicesForProblem)
        {
            var alt = new Alternative
            {
                ServiceId = sp.ServiceId,
                ServiceName = sp.Service.Name
            };

            // Filling criteria values for this service
            alt.CriteriaValues.Add("Price", (double)sp.Service.Price);
            alt.CriteriaValues.Add("Duration", sp.Service.DurationMinutes);
            alt.CriteriaValues.Add("Effectiveness", sp.EffectivenessScore);
            alt.CriteriaValues.Add("Discomfort", sp.Service.DiscomfortLevel);

            alternatives.Add(alt);
        }

        // Forming criteria weights based on user input
        var criteria = new List<Criterion>
        {
            new()
            {
                Name = "Price", Weight = request.PriceWeight, 
                Type = CriterionType.Cost
            },
            new()
            {
                Name = "Duration", Weight = request.DurationWeight, 
                Type = CriterionType.Cost
            },
            new()
            {
                Name = "Discomfort", Weight = request.DiscomfortWeight, 
                Type = CriterionType.Cost
            },
            new()
            {
                Name = "Effectiveness", Weight = request.EffectivenessWeight, 
                Type = CriterionType.Benefit
            }
        };

        // Starting the TOPSIS calculation
        var recommendations = _calculator.Calculate(alternatives, criteria);

        // Returning top 3 recommendations to the frontend
        return Ok(recommendations.Take(3));
    }
}