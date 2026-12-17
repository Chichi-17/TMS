using Microsoft.EntityFrameworkCore;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Data;
using TreePlantingManagementSystem.Models;

namespace TreePlantingManagementSystem.Services;

public sealed class WorkspaceService(GreenByteDbContext db) : IWorkspaceService
{
    public async Task<DashboardResponse> GetDashboardAsync(CancellationToken cancellationToken)
    {
        var activities = await db.PlantingActivities
            .AsNoTracking()
            .Include(item => item.Seedlings)
            .Include(item => item.MonitoringHistory)
            .ToArrayAsync(cancellationToken);
        var latest = activities.Select(item => item.MonitoringHistory.MaxBy(monitoring => monitoring.Date)).ToArray();
        var profile = await GetProfileEntityAsync(cancellationToken);
        var recentActivity = await GetRecentActivityAsync(8, cancellationToken);

        return new DashboardResponse(
            activities.Sum(item => item.Seedlings.Sum(seedling => (long)seedling.Quantity)),
            latest.Sum(item => (long)(item?.Surviving ?? 0)),
            latest.Sum(item => (long)(item?.Dead ?? 0)),
            await db.PlantingLocations.CountAsync(cancellationToken),
            activities.Length,
            latest.Count(item => item is not null),
            profile.ProgramGoal,
            recentActivity);
    }

    public async Task<IReadOnlyList<ActivityLogResponse>> GetRecentActivityAsync(
        int limit,
        CancellationToken cancellationToken)
    {
        if (limit is < 1 or > 100)
        {
            throw new ArgumentOutOfRangeException(nameof(limit), "Activity limit must be between 1 and 100.");
        }

        return await db.ActivityLog
            .AsNoTracking()
            .OrderByDescending(item => item.OccurredAt)
            .Take(limit)
            .Select(item => new ActivityLogResponse(item.Type, item.Title, item.Detail, item.OccurredAt))
            .ToArrayAsync(cancellationToken);
    }

    public async Task<ProgramProfileResponse> GetProfileAsync(CancellationToken cancellationToken)
    {
        var profile = await GetProfileEntityAsync(cancellationToken);
        return ToResponse(profile);
    }

    public async Task<ProgramProfileResponse> UpdateProfileAsync(
        UpdateProgramProfileRequest request,
        CancellationToken cancellationToken)
    {
        var profile = await GetProfileEntityAsync(cancellationToken);
        profile.ProgramName = request.ProgramName.Trim();
        profile.Lead = request.Lead.Trim();
        profile.Municipality = request.Municipality.Trim();
        profile.ReportingYear = request.ReportingYear;
        profile.ProgramGoal = request.ProgramGoal;
        profile.UpdatedAt = DateTimeOffset.UtcNow;
        db.ActivityLog.Add(new ActivityLogEntry
        {
            Type = "settings",
            Title = "Program profile updated",
            Detail = $"{profile.ProgramName} · {profile.ReportingYear}",
            OccurredAt = profile.UpdatedAt
        });
        await db.SaveChangesAsync(cancellationToken);
        return ToResponse(profile);
    }

    private async Task<ProgramProfile> GetProfileEntityAsync(CancellationToken cancellationToken) =>
        await db.ProgramProfiles.SingleOrDefaultAsync(item => item.Id == 1, cancellationToken)
        ?? throw new InvalidOperationException("The program profile has not been initialized.");

    private static ProgramProfileResponse ToResponse(ProgramProfile profile) =>
        new(profile.ProgramName, profile.Lead, profile.Municipality, profile.ReportingYear, profile.ProgramGoal);
}
