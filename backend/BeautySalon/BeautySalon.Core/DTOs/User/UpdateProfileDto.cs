using System.ComponentModel.DataAnnotations;

namespace BeautySalon.Core.DTOs.User;

public class UpdateProfileDto
{
    [Required(ErrorMessage = "Вкажіть ваше ім'я.")]
    [MaxLength(150)]
    public string FullName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Вкажіть номер телефону.")]
    [Phone(ErrorMessage = "Невірний формат номеру.")]
    [MaxLength(20)]
    public string Phone { get; set; } = string.Empty;
}