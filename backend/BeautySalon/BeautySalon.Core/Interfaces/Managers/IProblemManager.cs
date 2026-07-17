using BeautySalon.Core.DTOs.Problem;

namespace BeautySalon.Core.Interfaces.Managers;

public interface IProblemManager
{
    Task<IEnumerable<ProblemDto>> GetProblemsAsync();
    Task<ProblemDto> CreateProblemAsync(CreateProblemDto dto);
    Task DeleteProblemAsync(Guid id);

    Task<IEnumerable<ServiceProblemDto>> GetLinksAsync();
    Task CreateLinkAsync(SetServiceProblemDto dto);
    Task DeleteLinkAsync(Guid serviceId, Guid problemId);
}