using System.ComponentModel.DataAnnotations;

namespace BeautySalon.Core.DTOs.Problem;

public class SetServiceProblemDto
{
    [Required(ErrorMessage = "Необхідно вказати послугу.")]
    public Guid ServiceId { get; set; }
    [Required(ErrorMessage = "Необхідно вказати проблему.")]
    public Guid ProblemId { get; set; }
    [Required]
    [Range(1, 10, ErrorMessage = "Оцінка ефективності повинна бути в діапазоні від 1 до 10.")]
    public int EffectivenessScore { get; set; }
}