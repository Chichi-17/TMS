using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Data;

namespace TreePlantingManagementSystem.Services;

public sealed class VolunteerService(GreenByteDbContext db) : IVolunteerService
{
    public async Task<IReadOnlyList<VolunteerActivityResponse>> GetDashboardActivitiesAsync(CancellationToken cancellationToken)
    {
        var activities = await db.PlantingActivities
            .AsNoTracking()
            .Include(item => item.Location)
            .Include(item => item.Seedlings).ThenInclude(item => item.TreeSpecies)
            .Include(item => item.MonitoringHistory)
            .OrderByDescending(item => item.PlantedOn)
            .ToListAsync(cancellationToken);

        return activities.Select(item => ToResponse(item, false, includeMonitoringSummary: true)).ToArray();
    }

    public async Task<IReadOnlyList<VolunteerActivityResponse>> GetUpcomingActivitiesAsync(
        ClaimsPrincipal principal,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId(principal);
        var today = DateOnly.FromDateTime(DateTime.Today);
        var activities = await db.PlantingActivities
            .AsNoTracking()
            .Where(item => item.PlantedOn >= today)
            .Include(item => item.Location)
            .Include(item => item.Seedlings).ThenInclude(item => item.TreeSpecies)
            .Include(item => item.MonitoringHistory)
            .OrderBy(item => item.PlantedOn)
            .ToListAsync(cancellationToken);
        var joinedIds = await db.ActivityParticipations
            .AsNoTracking()
            .Where(item => item.UserId == userId)
            .Select(item => item.PlantingActivityId)
            .ToListAsync(cancellationToken);
        var joined = joinedIds.ToHashSet();
        return activities.Select(item => ToResponse(item, joined.Contains(item.Id), includeMonitoringSummary: false)).ToArray();
    }

    public async Task<IReadOnlyList<VolunteerParticipationResponse>> GetParticipationsAsync(
        ClaimsPrincipal principal,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId(principal);
        return await db.ActivityParticipations
            .AsNoTracking()
            .Where(item => item.UserId == userId)
            .OrderBy(item => item.PlantingActivity.PlantedOn)
            .Select(item => new VolunteerParticipationResponse(
                item.PlantingActivityId,
                item.PlantingActivity.ActivityId,
                item.PlantingActivity.ActivityName,
                item.PlantingActivity.PlantedOn,
                item.PlantingActivity.Location.SiteName,
                item.PlantingActivity.Location.Barangay))
            .ToListAsync(cancellationToken);
    }

    private static VolunteerActivityResponse ToResponse(
        Models.PlantingActivity activity, bool isParticipating, bool includeMonitoringSummary)
    {
        var latest = includeMonitoringSummary ? activity.MonitoringHistory.MaxBy(item => item.Date) : null;
        return new VolunteerActivityResponse(
            activity.Id,
            activity.ActivityId,
            activity.ActivityName,
            activity.PlantedOn,
            activity.Year,
            activity.LocationId,
            activity.Participants,
            activity.Seedlings.Sum(item => item.Quantity),
            activity.Location.SiteName,
            activity.Location.Barangay,
            activity.Seedlings.Select(item =>
                new VolunteerSpeciesResponse(item.TreeSpeciesId, item.TreeSpecies.Name, item.Quantity)).ToArray(),
            isParticipating,
            latest?.Date,
            latest?.Surviving,
            latest?.Dead,
            latest?.Replaced,
            latest?.Status);
    }

    private static int GetUserId(ClaimsPrincipal principal)
    {
        var value = principal.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(value, out var id) ? id : throw new UnauthorizedAccessException();
    }
}
