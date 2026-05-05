namespace BeautySalon.Core.Entities
{
    public class ServiceProblem
    {
        public Guid ServiceId { get; set; }
        public Service Service { get; set; } = null!;

        public Guid ProblemId { get; set; }
        public Problem Problem { get; set; } = null!;

        public int EffectivenessScore { get; set; } // 1 to 10
    }
}
