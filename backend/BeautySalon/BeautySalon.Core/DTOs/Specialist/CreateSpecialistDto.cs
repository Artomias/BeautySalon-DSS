using System.ComponentModel.DataAnnotations;

namespace BeautySalon.Core.DTOs.Specialist;

public class CreateSpecialistDto
{
    [Required(ErrorMessage = "Необхідно вказати ідентифікатор користувача.")]
    public Guid UserId { get; set; }

    [MaxLength(1000, ErrorMessage = "Біографія спеціаліста не повинна перевищувати 1000 символів.")]
    public string Bio { get; set; } = string.Empty;

    [Required]
    [Range(0, 50, ErrorMessage = "Досвід роботи повинен бути в діапазоні від 0 до 50 років.")]
    public int ExperienceYears { get; set; }

    [Url(ErrorMessage = "Невірний формат URL-адреси для фотографії.")]
    public string? PhotoUrl { get; set; }
}