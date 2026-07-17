using BeautySalon.Core.Entities;
using BeautySalon.Core.Interfaces.Repositories;
using BeautySalon.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.Infrastructure.Repositories;

public class DssRepository : IDssRepository
{
    private readonly BeautySalonDbContext _context;

    public DssRepository(BeautySalonDbContext context)
    {
        _context = context;
    }

    public async Task<List<ServiceSpecialist>> GetAlternativesAsync(Guid problemId, decimal? maxPrice, int? maxDuration)
    {
        var query = _context.ServiceSpecialists
            .Include(ss => ss.Service)
            .ThenInclude(s => s.ServiceProblems)
            .Include(ss => ss.Specialist)
            .ThenInclude(s => s.User)
            .Where(ss => ss.Service.ServiceProblems.Any(sp => sp.ProblemId == problemId));

        if (maxPrice.HasValue)
        {
            query = query.Where(ss => ss.Service.Price <= maxPrice.Value);
        }

        if (maxDuration.HasValue)
        {
            query = query.Where(ss => ss.Service.DurationMinutes <= maxDuration.Value);
        }

        return await query.ToListAsync();
    }

    public async Task<List<Problem>> GetProblemsAsync()
    {
        return await _context.Problems.ToListAsync();
    }
}