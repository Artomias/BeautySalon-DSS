using System.ComponentModel.DataAnnotations;

namespace BeautySalon.Core.DTOs.Auth;

public class RegisterDto
{
    [Required]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Ім'я повинно бути від 2 до 50 символів.")]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [EmailAddress(ErrorMessage = "Невірний формат електронної пошти.")]
    public string Email { get; set; } = string.Empty;

    [Required]
    [Phone(ErrorMessage = "Невірний формат номера телефону.")]
    public string Phone { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 6, ErrorMessage = "Пароль має бути від 6 до 100 символів.")]
    public string Password { get; set; } = string.Empty;
}