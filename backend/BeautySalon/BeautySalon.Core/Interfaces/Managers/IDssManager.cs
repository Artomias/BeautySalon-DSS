using BeautySalon.Core.DTOs.DSS;

namespace BeautySalon.Core.Interfaces.Managers;

public interface IDssManager
{
    Task<IEnumerable<DssResultDto>> GetRecommendationsAsync(DssRequestDto request);
    Task<IEnumerable<object>> GetProblemsAsync();
}