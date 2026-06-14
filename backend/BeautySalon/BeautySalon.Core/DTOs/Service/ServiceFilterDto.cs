namespace BeautySalon.Core.DTOs.Service;

public class ServiceFilterDto
{
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public int? MaxDuration { get; set; }
    public Guid? ProblemId { get; set; }
}