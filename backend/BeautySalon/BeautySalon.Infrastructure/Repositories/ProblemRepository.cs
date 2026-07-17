using BeautySalon.Core.Entities;
using BeautySalon.Core.Interfaces.Repositories;
using BeautySalon.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.Infrastructure.Repositories;

public class ProblemRepository : IProblemRepository
{
    private readonly BeautySalonDbContext _context;

    public ProblemRepository(BeautySalonDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Problem>> GetAllAsync() => await _context.Problems.ToListAsync();

    public async Task<Problem?> GetByIdAsync(Guid id) => await _context.Problems.FindAsync(id);

    public async Task AddAsync(Problem problem)
    {
        _context.Problems.Add(problem);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Problem problem)
    {
        _context.Problems.Remove(problem);
        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<ServiceProblem>> GetAllLinksAsync()
    {
        return await _context.ServiceProblems
            .Include(sp => sp.Service)
            .Include(sp => sp.Problem)
            .ToListAsync();
    }

    public async Task<ServiceProblem?> GetLinkAsync(Guid serviceId, Guid problemId)
    {
        return await _context.ServiceProblems
            .FirstOrDefaultAsync(sp => sp.ServiceId == serviceId && sp.ProblemId == problemId);
    }

    public async Task AddLinkAsync(ServiceProblem link)
    {
        _context.ServiceProblems.Add(link);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteLinkAsync(ServiceProblem link)
    {
        _context.ServiceProblems.Remove(link);
        await _context.SaveChangesAsync();
    }
}