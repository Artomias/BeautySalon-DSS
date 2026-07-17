using BeautySalon.Core.Services.DSS;

namespace BeautySalon.Core.Entities.DSS;

public class Criterion
{
    public string Name { get; set; } = string.Empty;
    public double Weight { get; set; }
    public CriterionType Type { get; set; }
}