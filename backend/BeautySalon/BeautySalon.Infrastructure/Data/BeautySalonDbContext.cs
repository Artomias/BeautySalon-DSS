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

        // Configure User entity
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Role)
                .IsRequired()
                .HasDefaultValue(0)
                .HasConversion<string>()
                .HasMaxLength(50);

            entity.Property(e => e.FullName)
                .IsRequired()
                .HasMaxLength(50);

            entity.Property(e => e.Email)
                .IsRequired()
                .HasMaxLength(50);

            entity.HasIndex(e => e.Email).IsUnique();
        });

        // Configure Specialist entity
        modelBuilder.Entity<Specialist>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Bio)
                .HasMaxLength(1000);

            entity.Property(e => e.ExperienceYears)
                .IsRequired()
                .HasDefaultValue(0);

            entity.Property(e => e.PhotoUrl)
                .HasMaxLength(2048);
        });

        // Configure Service entity
        modelBuilder.Entity<Service>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Name)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.Description)
                .HasMaxLength(1000);

            entity.Property(e => e.Price)
                .IsRequired()
                .HasColumnType("decimal(18,0)");

            entity.Property(e => e.DurationMinutes)
                .IsRequired();

            entity.Property(e => e.DiscomfortLevel)
                .IsRequired();
        });

        // Configure Problem entity
        modelBuilder.Entity<Problem>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Name)
                .IsRequired()
                .HasMaxLength(50);

            entity.HasIndex(e => e.Name).IsUnique();
        });

        // Configure Appointment entity
        modelBuilder.Entity<Appointment>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.StartTime).IsRequired();
            entity.Property(e => e.EndTime).IsRequired();

            entity.Property(e => e.Status)
                .IsRequired()
                .HasConversion<string>()
                .HasMaxLength(50);

            // Restrict delete behavior to prevent cascading deletes
            entity.HasOne(a => a.Client)
                .WithMany(u => u.Appointments)
                .HasForeignKey(a => a.ClientId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(a => a.Specialist)
                .WithMany(s => s.Appointments)
                .HasForeignKey(a => a.SpecialistId)
                .OnDelete(DeleteBehavior.Restrict);

            // Start time index for efficient querying of appointments by specialist and time
            entity.HasIndex(a => new { a.SpecialistId, a.StartTime });
        });

        // Configure many-to-many relationship between Service and Specialist
        modelBuilder.Entity<ServiceSpecialist>()
            .HasKey(ss => new { ss.ServiceId, ss.SpecialistId });

        // Configure many-to-many relationship between Service and Problem
        modelBuilder.Entity<ServiceProblem>(entity =>
        {
            entity.HasKey(sp => new { sp.ServiceId, sp.ProblemId });

            entity.Property(sp => sp.EffectivenessScore)
                .IsRequired();
        });
    }
}