using System.ComponentModel.DataAnnotations;

namespace BeautySalon.Core.DTOs.Appointment;

public class CreateAppointmentDto : IValidatableObject
{
    [Required(ErrorMessage = "Необхідно вказати ідентифікатор послуги.")]
    public Guid ServiceId { get; set; }

    //[Required(ErrorMessage = "Необхідно вказати ідентифікатор клієнта.")]
    public Guid ClientId { get; set; }

    [Required(ErrorMessage = "Необхідно вказати ідентифікатор спеціаліста.")]
    public Guid SpecialistId { get; set; }

    [Required(ErrorMessage = "Необхідно обрати час візиту.")]
    [DataType(DataType.DateTime, ErrorMessage = "Невірний формат дати та часу.")]
    public DateTimeOffset StartTime { get; set; }

    // Implement IValidatableObject to validate that the appointment time is not in the past
    // and falls within working hours
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        // Check if the appointment time is in the past (allowing a small buffer of 5 minutes)
        if (StartTime < DateTimeOffset.UtcNow.AddMinutes(-5))
        {
            yield return new ValidationResult(
                "Час запису не може бути у минулому.",
                new[] { nameof(StartTime) }
            );
        }

        // Check if the appointment time is within working hours (9:00 to 18:00)
        var localTime = StartTime.ToLocalTime();
        if (localTime.Hour is < 9 or >= 18)
        {
            yield return new ValidationResult(
                "Салон працює з 09:00 до 18:00.",
                new[] { nameof(StartTime) }
            );
        }
    }
}