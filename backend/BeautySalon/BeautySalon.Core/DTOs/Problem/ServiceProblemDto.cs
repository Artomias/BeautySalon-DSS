namespace BeautySalon.Core.DTOs.Problem;

public class ServiceProblemDto
{
    public Guid ServiceId { get; set; }
    public Guid ProblemId { get; set; }
    public string ServiceName { get; set; } = string.Empty;
    public string ProblemName { get; set; } = string.Empty;
    public int EffectivenessScore { get; set; }
}