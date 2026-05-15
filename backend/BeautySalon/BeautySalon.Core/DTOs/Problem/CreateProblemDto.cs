using System.ComponentModel.DataAnnotations;

namespace BeautySalon.Core.DTOs.Problem;

public class CreateProblemDto
{
    [Required]
    public string Name { get; set; } = string.Empty;
}