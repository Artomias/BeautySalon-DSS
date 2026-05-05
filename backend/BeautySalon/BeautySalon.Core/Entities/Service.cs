namespace BeautySalon.Core.Entities
{
    public class Service
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int DurationMinutes { get; set; }
        public int DiscomfortLevel { get; set; } // 1 to 10

        public ICollection<Specialist> Specialists { get; set; } = new List<Specialist>();
        public ICollection<ServiceProblem> ServiceProblems { get; set; } = new List<ServiceProblem>();
    }
}
