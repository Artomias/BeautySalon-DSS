using BeautySalon.Core.Entities;
using BeautySalon.Core.Entities.Enums;
using BeautySalon.Core.Interfaces.Repositories;
using BeautySalon.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.Infrastructure.Repositories;

public class AppointmentRepository : IAppointmentRepository
{
    private readonly BeautySalonDbContext _context;

    public AppointmentRepository(BeautySalonDbContext context)
    {
        _context = context;
    }

    public async Task<Service?> GetServiceByIdAsync(Guid id) =>
        await _context.Services.FindAsync(id);

    public async Task<Specialist?> GetSpecialistByIdAsync(Guid id) =>
        await _context.Specialists.Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == id);

    public async Task<bool> SpecialistProvidesServiceAsync(Guid serviceId, Guid specialistId) =>
        await _context.ServiceSpecialists.AnyAsync(ss => 
            ss.ServiceId == serviceId && ss.SpecialistId == specialistId);

    public async Task<Specialist?> GetFirstAvailableSpecialistForServiceAsync(Guid serviceId) =>
        await _context.Specialists
            .Include(s => s.User)
            .Where(s => s.ServiceSpecialists.Any(ss => ss.ServiceId == serviceId))
            .FirstOrDefaultAsync();

    public async Task<bool> IsSpecialistBusyAsync(Guid specialistId, DateTimeOffset startTime,
        DateTimeOffset endTime) =>
        await _context.Appointments.AnyAsync(a =>
            a.SpecialistId == specialistId &&
            a.Status != AppointmentStatus.Cancelled &&
            ((startTime >= a.StartTime && startTime < a.EndTime) ||
             (endTime > a.StartTime && endTime <= a.EndTime)));

    public async Task AddAsync(Appointment appointment)
    {
        _context.Appointments.Add(appointment);
        await _context.SaveChangesAsync();
    }

    public async Task<Appointment?> GetByIdAsync(Guid id) =>
        await _context.Appointments.FindAsync(id);

    public async Task<IEnumerable<Appointment>> GetByClientIdAsync(Guid clientId) =>
        await _context.Appointments
            .Include(a => a.Service)
            .Include(a => a.Specialist).ThenInclude(s => s.User)
            .Include(a => a.Client)
            .Where(a => a.ClientId == clientId)
            .OrderByDescending(a => a.StartTime)
            .ToListAsync();

    public async Task<IEnumerable<Appointment>> GetAllAsync() =>
        await _context.Appointments
            .Include(a => a.Service)
            .Include(a => a.Specialist).ThenInclude(s => s.User)
            .Include(a => a.Client)
            .OrderByDescending(a => a.StartTime)
            .ToListAsync();

    public async Task UpdateAsync(Appointment appointment)
    {
        _context.Appointments.Update(appointment);
        await _context.SaveChangesAsync();
    }
}