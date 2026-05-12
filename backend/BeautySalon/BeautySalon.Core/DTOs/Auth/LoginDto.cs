using System.ComponentModel.DataAnnotations;

namespace BeautySalon.Core.DTOs.Auth;

public class LoginDto
{
    [Required]
    [EmailAddress(ErrorMessage = "Невірний формат електронної пошти.")]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(6, ErrorMessage = "Пароль має бути не меншим 6 символів.")]
    public string Password { get; set; } = string.Empty;
}