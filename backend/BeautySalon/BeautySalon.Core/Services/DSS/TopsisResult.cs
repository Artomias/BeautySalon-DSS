namespace BeautySalon.Core.Services.DSS;

public class TopsisResult
{
    public Guid ServiceId { get; set; }
    public string ServiceName { get; set; } = string.Empty;
    public double Score { get; set; } // TOPSIS score (0 to 1)
    public int Rank { get; set; } // rating rank
}