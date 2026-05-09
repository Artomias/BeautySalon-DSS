using BeautySalon.Core.DTOs.DSS;
using BeautySalon.Core.Services.DSS;
using BeautySalon.Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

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

    [HttpGet("problems")]
    public async Task<IActionResult> GetProblems()
    {
        var problems = await _context.Problems
            .Select(p => new { p.Id, p.Name })
            .ToListAsync();

        return Ok(problems);
    }

    [HttpPost("recommend")]
    public async Task<IActionResult> GetRecommendation([FromBody] DssRequestDto request)
    {
        Console.WriteLine($"ОТРИМАНА ВАГА ДОСВІДУ: {request.ExperienceWeight}");

        // Get "Specialist-Service" combinations, where service solves chosen problem.
        var serviceSpecialists = await _context.ServiceSpecialists
            .Include(ss => ss.Service)
                .ThenInclude(s => s.ServiceProblems)
            .Include(ss => ss.Specialist)
                .ThenInclude(s => s.User)
            .Where(ss => ss.Service.ServiceProblems.Any(sp => sp.ProblemId == request.ProblemId))
            .ToListAsync();

        if (serviceSpecialists.Count == 0)
        {
            return BadRequest("На жаль, у базі немає майстрів або послуг для вирішення цієї проблеми.");
        }

        var alternatives = new List<Alternative>();
        foreach (var ss in serviceSpecialists)
        {
            // Calculating effectiveness score for the service based on the problem
            var problemLink = ss.Service.ServiceProblems.First(sp => sp.ProblemId == request.ProblemId);

            var alt = new Alternative
            {
                ServiceId = ss.ServiceId,
                ServiceName = ss.Service.Name,
                SpecialistId = ss.SpecialistId,
                SpecialistName = ss.Specialist.User.FullName,
                ExperienceYears = ss.Specialist.ExperienceYears
            };

            // Filling criteria values for the alternative
            alt.CriteriaValues.Add("Price", (double)ss.Service.Price);
            alt.CriteriaValues.Add("Duration", ss.Service.DurationMinutes);
            alt.CriteriaValues.Add("Effectiveness", problemLink.EffectivenessScore);
            alt.CriteriaValues.Add("Discomfort", ss.Service.DiscomfortLevel);
            alt.CriteriaValues.Add("Experience", ss.Specialist.ExperienceYears);

            alternatives.Add(alt);
        }

        // Forming criteria list with weights and types
        var criteria = new List<Criterion>
        {
            new() { Name = "Price", Weight = request.PriceWeight, Type = CriterionType.Cost },
            new() { Name = "Duration", Weight = request.DurationWeight, Type = CriterionType.Cost },
            new() { Name = "Discomfort", Weight = request.DiscomfortWeight, Type = CriterionType.Cost },
            new() { Name = "Effectiveness", Weight = request.EffectivenessWeight, Type = CriterionType.Benefit },
            new() { Name = "Experience", Weight = request.ExperienceWeight, Type = CriterionType.Benefit }
        };

        var recommendations = _calculator.Calculate(alternatives, criteria);

        // Returning top 6 recommendations
        return Ok(recommendations.Take(6));
    }
}