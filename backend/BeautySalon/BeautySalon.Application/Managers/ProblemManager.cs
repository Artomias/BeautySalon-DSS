using BeautySalon.Core.DTOs.Problem;
using BeautySalon.Core.Entities;
using BeautySalon.Core.Interfaces.Managers;
using BeautySalon.Core.Interfaces.Repositories;

namespace BeautySalon.Application.Managers;

public class ProblemManager : IProblemManager
{
    private readonly IProblemRepository _repository;

    public ProblemManager(IProblemRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<ProblemDto>> GetProblemsAsync()
    {
        var problems = await _repository.GetAllAsync();
        return problems.Select(p => new ProblemDto { Id = p.Id, Name = p.Name });
    }

    public async Task<ProblemDto> CreateProblemAsync(CreateProblemDto dto)
    {
        var problem = new Problem { Id = Guid.NewGuid(), Name = dto.Name };
        await _repository.AddAsync(problem);
        return new ProblemDto { Id = problem.Id, Name = problem.Name };
    }

    public async Task DeleteProblemAsync(Guid id)
    {
        var problem = await _repository.GetByIdAsync(id);
        if (problem == null) throw new KeyNotFoundException("Проблему не знайдено.");

        await _repository.DeleteAsync(problem);
    }

    public async Task<IEnumerable<ServiceProblemDto>> GetLinksAsync()
    {
        var links = await _repository.GetAllLinksAsync();
        return links.Select(l => new ServiceProblemDto
        {
            ServiceId = l.ServiceId,
            ProblemId = l.ProblemId,
            ServiceName = l.Service.Name,
            ProblemName = l.Problem.Name,
            EffectivenessScore = l.EffectivenessScore
        });
    }

    public async Task CreateLinkAsync(SetServiceProblemDto dto)
    {
        var existingLink = await _repository.GetLinkAsync(dto.ServiceId, dto.ProblemId);
        if (existingLink != null)
        {
            throw new InvalidOperationException("Цей зв'язок вже існує.");
        }

        var link = new ServiceProblem
        {
            ServiceId = dto.ServiceId,
            ProblemId = dto.ProblemId,
            EffectivenessScore = dto.EffectivenessScore
        };

        await _repository.AddLinkAsync(link);
    }

    public async Task DeleteLinkAsync(Guid serviceId, Guid problemId)
    {
        var link = await _repository.GetLinkAsync(serviceId, problemId);
        if (link == null) throw new KeyNotFoundException("Зв'язок не знайдено.");

        await _repository.DeleteLinkAsync(link);
    }
}