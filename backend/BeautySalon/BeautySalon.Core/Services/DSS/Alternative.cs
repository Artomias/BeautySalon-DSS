namespace BeautySalon.Core.Services.DSS;

public class Alternative
{
    public Guid ServiceId { get; set; }
    public string ServiceName { get; set; } = string.Empty;
    // Key: criterion name, value: criterion value for this alternative
    public Dictionary<string, double> CriteriaValues { get; set; } = new();
}