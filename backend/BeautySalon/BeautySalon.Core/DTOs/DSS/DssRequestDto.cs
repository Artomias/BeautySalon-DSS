using System.ComponentModel.DataAnnotations;

namespace BeautySalon.Core.DTOs.DSS;

public class DssRequestDto
{
    // to-do: add multiple problem selection?
    [Required(ErrorMessage = "Необхідно вказати ідентифікатор проблеми.")]
    public Guid ProblemId { get; set; }

    // Criteria importance scores (1 to 10)
    [Required]
    [Range(1, 10, ErrorMessage = "Вага критерію повинна бути від в діапазоні 1 до 10.")]
    public double PriceWeight { get; set; }

    [Required]
    [Range(1, 10, ErrorMessage = "Вага критерію повинна бути від в діапазоні 1 до 10.")]
    public double DurationWeight { get; set; }

    [Required]
    [Range(1, 10, ErrorMessage = "Вага критерію повинна бути від в діапазоні 1 до 10.")]
    public double EffectivenessWeight { get; set; }

    [Required]
    [Range(1, 10, ErrorMessage = "Вага критерію повинна бути від в діапазоні 1 до 10.")]
    public double DiscomfortWeight { get; set; }

    [Required]
    [Range(1, 10, ErrorMessage = "Вага критерію повинна бути від в діапазоні 1 до 10.")]
    public double ExperienceWeight { get; set; }

    public decimal? MaxPrice { get; set; }
    public int? MaxDuration { get; set; }
}