namespace BeautySalon.Core.DTOs.DSS;

public class DssRequestDto
{
    // to-do: add multiple problem selection?
    public Guid ProblemId { get; set; }

    // Criteria importance scores (1 to 10)
    public double PriceWeight { get; set; }
    public double DurationWeight { get; set; }
    public double EffectivenessWeight { get; set; }
    public double DiscomfortWeight { get; set; }
    public double ExperienceWeight { get; set; }
}