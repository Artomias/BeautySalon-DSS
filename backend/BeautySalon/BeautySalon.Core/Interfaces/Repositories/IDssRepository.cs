using BeautySalon.Core.Entities;

namespace BeautySalon.Core.Interfaces.Repositories;

public interface IDssRepository
{
    Task<List<ServiceSpecialist>> GetAlternativesAsync(Guid problemId, decimal? maxPrice, int? maxDuration);
    Task<List<Problem>> GetProblemsAsync();
}