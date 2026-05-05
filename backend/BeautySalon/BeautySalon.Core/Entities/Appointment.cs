using BeautySalon.Core.Entities.Enums;

namespace BeautySalon.Core.Entities
{
    public class Appointment
    {
        public Guid Id { get; set; }
        public Guid ClientId { get; set; }
        public User Client { get; set; } = null!;

        public Guid SpecialistId { get; set; }
        public Specialist Specialist { get; set; } = null!;

        public Guid ServiceId { get; set; }
        public Service Service { get; set; } = null!;

        public DateTimeOffset StartTime { get; set; }
        public DateTimeOffset EndTime { get; set; }
        public AppointmentStatus Status { get; set; }
    }
}
