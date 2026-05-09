namespace BeautySalon.Core.Entities;

public class ServiceSpecialist
{
    public Guid ServiceId { get; set; }
    public Service Service { get; set; } = null!;

    public Guid SpecialistId { get; set; }
    public Specialist Specialist { get; set; } = null!;
}