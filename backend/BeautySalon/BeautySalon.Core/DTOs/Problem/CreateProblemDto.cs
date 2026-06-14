using System.ComponentModel.DataAnnotations;

namespace BeautySalon.Core.DTOs.Problem;

public class CreateProblemDto
{
    [Required]
    [StringLength(50, MinimumLength = 2,
        ErrorMessage = "Назва повинна бути від 2 до 50 символів.")]
    public string Name { get; set; } = string.Empty;
}