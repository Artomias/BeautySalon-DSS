using BeautySalon.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace BeautySalon.Infrastructure.Data;

public class BeautySalonDbContext(DbContextOptions<BeautySalonDbContext> options)
    : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Specialist> Specialists => Set<Specialist>();
    public DbSet<Service> Services => Set<Service>();
    public DbSet<Problem> Problems => Set<Problem>();
    public DbSet<ServiceProblem> ServiceProblems => Set<ServiceProblem>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public DbSet<ServiceSpecialist> ServiceSpecialists { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure many-to-many relationship between Service and Specialist
        modelBuilder.Entity<ServiceSpecialist>()
            .HasKey(ss => new { ss.ServiceId, ss.SpecialistId });

        // Configure many-to-many relationship between Service and Problem
        modelBuilder.Entity<ServiceProblem>()
            .HasKey(sp => new { sp.ServiceId, sp.ProblemId });

        // Configure relationships for Appointment with restricted delete behavior
        modelBuilder.Entity<Appointment>()
            .HasOne(a => a.Client)
            .WithMany(u => u.Appointments)
            .HasForeignKey(a => a.ClientId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Appointment>()
            .HasOne(a => a.Specialist)
            .WithMany(s => s.Appointments)
            .HasForeignKey(a => a.SpecialistId)
            .OnDelete(DeleteBehavior.Restrict);

        // Index to optimize queries for appointments by specialist and start time
        modelBuilder.Entity<Appointment>()
            .HasIndex(a => new { a.SpecialistId, a.StartTime });
    }
}