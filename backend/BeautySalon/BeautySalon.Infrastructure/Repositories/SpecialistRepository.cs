using BeautySalon.Core.Entities;
using BeautySalon.Core.Entities.Enums;
using BeautySalon.Core.Interfaces.Repositories;
using BeautySalon.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.Infrastructure.Repositories;

public class SpecialistRepository : ISpecialistRepository
{
    private readonly BeautySalonDbContext _context;

    public SpecialistRepository(BeautySalonDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<User>> GetAvailableUsersAsync() =>
        await _context.Users.Where(u => u.Role == UserRole.Client).ToListAsync();

    public async Task<IEnumerable<Specialist>> GetAllSpecialistsAsync() =>
        await _context.Specialists.Include(s => s.User).ToListAsync();

    public async Task<Specialist?> GetSpecialistByIdAsync(Guid id) =>
        await _context.Specialists.Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == id);

    public async Task<User?> GetUserByIdAsync(Guid id) =>
        await _context.Users.FindAsync(id);

    public async Task<bool> SpecialistExistsForUserAsync(Guid userId) =>
        await _context.Specialists.AnyAsync(s => s.UserId == userId);

    public async Task AddSpecialistAsync(Specialist specialist)
    {
        _context.Specialists.Add(specialist);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateSpecialistAsync(Specialist specialist)
    {
        _context.Specialists.Update(specialist);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteSpecialistAsync(Specialist specialist)
    {
        _context.Specialists.Remove(specialist);
        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<ServiceSpecialist>> GetAllLinksAsync() =>
        await _context.ServiceSpecialists
            .Include(ss => ss.Service)
            .Include(ss => ss.Specialist).ThenInclude(s => s.User)
            .ToListAsync();

    public async Task<ServiceSpecialist?> GetLinkAsync(Guid serviceId, Guid specialistId) =>
        await _context.ServiceSpecialists.FirstOrDefaultAsync(ss => 
            ss.ServiceId == serviceId && ss.SpecialistId == specialistId);

    public async Task AddLinkAsync(ServiceSpecialist link)
    {
        _context.ServiceSpecialists.Add(link);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteLinkAsync(ServiceSpecialist link)
    {
        _context.ServiceSpecialists.Remove(link);
        await _context.SaveChangesAsync();
    }
}