using System.Security.Claims;
using TreePlantingManagementSystem.Contracts;

namespace TreePlantingManagementSystem.Services;

public interface IVolunteerService
{
    Task<IReadOnlyList<VolunteerActivityResponse>> GetDashboardActivitiesAsync(CancellationToken cancellationToken);
    Task<IReadOnlyList<VolunteerActivityResponse>> GetUpcomingActivitiesAsync(ClaimsPrincipal principal, CancellationToken cancellationToken);
    Task<IReadOnlyList<VolunteerParticipationResponse>> GetParticipationsAsync(ClaimsPrincipal principal, CancellationToken cancellationToken);
}
