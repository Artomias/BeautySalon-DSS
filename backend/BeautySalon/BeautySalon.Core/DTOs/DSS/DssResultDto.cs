namespace BeautySalon.Core.DTOs.DSS;

public class DssResultDto
{
    public Guid ServiceId { get; set; }
    public string ServiceName { get; set; } = string.Empty;

    public string ServiceDescription { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int DurationMinutes { get; set; }

    public Guid SpecialistId { get; set; }
    public string SpecialistName { get; set; } = string.Empty;
    public int ExperienceYears { get; set; }

    public double Score { get; set; } // TOPSIS score (0 to 1)
    public int Rank { get; set; } // rating rank
}