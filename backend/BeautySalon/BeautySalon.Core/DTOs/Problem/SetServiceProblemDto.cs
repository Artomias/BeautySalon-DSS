namespace BeautySalon.Core.DTOs.Problem;

public class SetServiceProblemDto
{
    public Guid ServiceId { get; set; }
    public Guid ProblemId { get; set; }
    public int EffectivenessScore { get; set; }
}