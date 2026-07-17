using BeautySalon.Core.DTOs.DSS;
using BeautySalon.Core.Entities.DSS;

namespace BeautySalon.Core.Interfaces.DSS;

public interface ITopsisCalculator
{
    List<DssResultDto> Calculate(List<Alternative> alternatives, List<Criterion> criteria);
}