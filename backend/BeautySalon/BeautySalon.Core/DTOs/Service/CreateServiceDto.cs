using System.ComponentModel.DataAnnotations;

namespace BeautySalon.Core.DTOs.Service;

public class CreateServiceDto
{
    [Required]
    [StringLength(100, MinimumLength = 2,
        ErrorMessage = "Назва повинна бути від 2 до 100 символів.")]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000,
        ErrorMessage = "Опис не повинен перевищувати 1000 символів.")]
    public string Description { get; set; } = string.Empty;

    [Required]
    [Range(0.01, 999999999999999999, 
        ErrorMessage = "Ціна має перевищувати 0 і не перевищувати 18 цифр.")]
    public decimal Price { get; set; }

    [Required]
    [Range(1, 480, ErrorMessage = "Тривалість повинна бути від 1 до 480 хвилин.")]
    public int DurationMinutes { get; set; }

    [Required]
    [Range(1, 10, ErrorMessage = "Рівень дискомфорту повинен бути в діапазоні від 1 до 10.")]
    public int DiscomfortLevel { get; set; }
}