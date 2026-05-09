namespace BeautySalon.Core.Services.DSS;

public class Alternative
{
    public Guid Id { get; set; } = Guid.NewGuid(); // unique Id for DSS

    public Guid ServiceId { get; set; }
    public string ServiceName { get; set; } = string.Empty;

    public Guid SpecialistId { get; set; }
    public string SpecialistName { get; set; } = string.Empty;
    public int ExperienceYears { get; set; }

    public Dictionary<string, double> CriteriaValues { get; set; } = new();
}