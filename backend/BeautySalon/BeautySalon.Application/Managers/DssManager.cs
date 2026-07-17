using BeautySalon.Core.DTOs.DSS;
using BeautySalon.Core.Entities.DSS;
using BeautySalon.Core.Interfaces.DSS;
using BeautySalon.Core.Interfaces.Managers;
using BeautySalon.Core.Interfaces.Repositories;
using BeautySalon.Core.Services.DSS;

namespace BeautySalon.Application.Managers;

public class DssManager : IDssManager
{
    private readonly IDssRepository _repository;
    private readonly ITopsisCalculator _calculator;

    public DssManager(IDssRepository repository, ITopsisCalculator calculator)
    {
        _repository = repository;
        _calculator = calculator;
    }

    public async Task<IEnumerable<object>> GetProblemsAsync()
    {
        var problems = await _repository.GetProblemsAsync();
        return problems.Select(p => new { p.Id, p.Name });
    }

    public async Task<IEnumerable<DssResultDto>> GetRecommendationsAsync(DssRequestDto request)
    {
        var serviceSpecialists = await _repository.GetAlternativesAsync(
            request.ProblemId, request.MaxPrice, request.MaxDuration);

        if (serviceSpecialists.Count == 0)
        {
            throw new KeyNotFoundException("На жаль, за вашими критеріями та обмеженнями не знайдено жодної послуги.");
        }

        var alternatives = new List<Alternative>();
        foreach (var ss in serviceSpecialists)
        {
            var problemLink = ss.Service.ServiceProblems.First(sp => sp.ProblemId == request.ProblemId);

            var alt = new Alternative
            {
                ServiceId = ss.ServiceId,
                ServiceName = ss.Service.Name,
                ServiceDescription = ss.Service.Description,
                Price = ss.Service.Price,
                DurationMinutes = ss.Service.DurationMinutes,
                SpecialistId = ss.SpecialistId,
                SpecialistName = ss.Specialist.User.FullName,
                ExperienceYears = ss.Specialist.ExperienceYears
            };

            alt.CriteriaValues.Add("Price", (double)ss.Service.Price);
            alt.CriteriaValues.Add("Duration", ss.Service.DurationMinutes);
            alt.CriteriaValues.Add("Effectiveness", problemLink.EffectivenessScore);
            alt.CriteriaValues.Add("Discomfort", ss.Service.DiscomfortLevel);
            alt.CriteriaValues.Add("Experience", ss.Specialist.ExperienceYears);

            alternatives.Add(alt);
        }

        var criteria = new List<Criterion>
        {
            new() { Name = "Price", Weight = request.PriceWeight, Type = CriterionType.Cost },
            new() { Name = "Duration", Weight = request.DurationWeight, Type = CriterionType.Cost },
            new() { Name = "Discomfort", Weight = request.DiscomfortWeight, Type = CriterionType.Cost },
            new() { Name = "Effectiveness", Weight = request.EffectivenessWeight, Type = CriterionType.Benefit },
            new() { Name = "Experience", Weight = request.ExperienceWeight, Type = CriterionType.Benefit }
        };

        var recommendations = _calculator.Calculate(alternatives, criteria);

        return recommendations.Take(3);
    }
}