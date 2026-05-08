namespace BeautySalon.Core.Services.DSS;

public class TopsisCalculator
{
    public List<TopsisResult> Calculate(List<Alternative> alternatives, List<Criterion> criteria)
    {
        if (alternatives.Count == 0 || criteria.Count == 0)
        {
            return new List<TopsisResult>();
        }

        // Нормалізація ваг (сума всіх ваг буде дорівнювати 1)
        var weightSum = criteria.Sum(c => c.Weight);
        if (weightSum <= 0)
        {
            throw new ArgumentException("Сума ваг повинна бути більшою за 0");
        }

        foreach (var c in criteria)
        {
            c.Weight /= weightSum;
        }

        // 2. Побудова зваженої нормалізованої матриці
        var normalizedMatrix = new Dictionary<Guid, Dictionary<string, double>>();

        foreach (var criterion in criteria)
        {
            // Знаменник: корінь із суми квадратів усіх значень за цим критерієм
            var denominator = Math.Sqrt(alternatives.Sum(a => Math.Pow(a.CriteriaValues[criterion.Name], 2)));

            foreach (var alt in alternatives)
            {
                if (!normalizedMatrix.TryGetValue(alt.ServiceId, out var value1))
                {
                    value1 = new Dictionary<string, double>();
                    normalizedMatrix[alt.ServiceId] = value1;
                }

                // Нормалізоване значення помножене на вагу критерію
                var value = alt.CriteriaValues[criterion.Name];
                var normalizedValue = denominator == 0 ? 0 : value / denominator;
                value1[criterion.Name] = normalizedValue * criterion.Weight;
            }
        }

        // 3. Визначення ідеального (A+) та антиідеального (A-) рішень
        var idealPositive = new Dictionary<string, double>();
        var idealNegative = new Dictionary<string, double>();

        foreach (var criterion in criteria)
        {
            var columnValues = alternatives.Select(a => normalizedMatrix[a.ServiceId][criterion.Name]).ToList();

            if (criterion.Type == CriterionType.Benefit)
            {
                idealPositive[criterion.Name] = columnValues.Max();
                idealNegative[criterion.Name] = columnValues.Min();
            }
            else // CriterionType.Cost
            {
                idealPositive[criterion.Name] = columnValues.Min();
                idealNegative[criterion.Name] = columnValues.Max();
            }
        }

        // 4. Обчислення евклідових відстаней та коефіцієнта близькості (Score)
        var results = new List<TopsisResult>();

        foreach (var alt in alternatives)
        {
            double distanceToPositive = 0;
            double distanceToNegative = 0;

            foreach (var criterion in criteria)
            {
                var val = normalizedMatrix[alt.ServiceId][criterion.Name];
                distanceToPositive += Math.Pow(val - idealPositive[criterion.Name], 2);
                distanceToNegative += Math.Pow(val - idealNegative[criterion.Name], 2);
            }

            distanceToPositive = Math.Sqrt(distanceToPositive);
            distanceToNegative = Math.Sqrt(distanceToNegative);

            // Коефіцієнт відносної близькості
            var sumDistances = distanceToPositive + distanceToNegative;
            var score = sumDistances == 0 ? 0 : distanceToNegative / sumDistances;

            results.Add(new TopsisResult
            {
                ServiceId = alt.ServiceId,
                ServiceName = alt.ServiceName,
                Score = score
            });
        }

        // 5. Ранжування (від найбільшого Score до найменшого)
        var rankedResults = 
            results.OrderByDescending(r => r.Score).ToList();
        for (var i = 0; i < rankedResults.Count; i++)
        {
            rankedResults[i].Rank = i + 1;
        }

        return rankedResults;
    }
}