namespace BeautySalon.Core.Entities
{
    public class Problem
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;

        public ICollection<ServiceProblem> ServiceProblems { get; set; } = new List<ServiceProblem>();
    }
}
