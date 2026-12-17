using Microsoft.EntityFrameworkCore;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Data;
using TreePlantingManagementSystem.Models;

namespace TreePlantingManagementSystem.Services;

public sealed class PlantingActivityService(GreenByteDbContext db) : IPlantingActivityService
{
    public async Task<IReadOnlyList<PlantingActivityResponse>> GetAllAsync(CancellationToken cancellationToken)
    {
        var activities = await ActivityQuery()
            .AsNoTracking()
            .OrderByDescending(item => item.PlantedOn)
            .ThenBy(item => item.ActivityId)
            .ToListAsync(cancellationToken);

        return activities.Select(activity => ToResponse(activity, includeMonitoringPhotos: false)).ToArray();
    }

    public async Task<PlantingActivityResponse> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var activity = await ActivityQuery().AsNoTracking().SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new ResourceNotFoundException($"Planting activity {id} was not found.");

        return ToResponse(activity);
    }

    public async Task<PlantingActivityResponse> CreateAsync(
        CreatePlantingActivityRequest request,
        CancellationToken cancellationToken)
    {
        var activityId = request.ActivityId.Trim();
        if (await db.PlantingActivities.AnyAsync(item => item.ActivityId == activityId, cancellationToken))
        {
            throw new ResourceConflictException("That activity ID is already in use.");
        }

        var location = await db.PlantingLocations.SingleOrDefaultAsync(
            item => item.Id == request.LocationId, cancellationToken)
            ?? throw new ArgumentException("Choose an existing planting location.", nameof(request));
        var seedlings = await ResolveSeedlingsAsync(request.Seedlings, cancellationToken);
        ValidatePlantingDateAndYear(request.PlantedOn, request.Year);
        var now = DateTimeOffset.UtcNow;
        var activity = new PlantingActivity
        {
            ActivityId = activityId,
            ActivityName = request.ActivityName.Trim(),
            PlantedOn = request.PlantedOn,
            Year = request.Year,
            Location = location,
            Participants = request.Participants,
            Notes = request.Notes?.Trim(),
            CreatedAt = now,
            UpdatedAt = now
        };
        activity.Seedlings.AddRange(seedlings);
        db.PlantingActivities.Add(activity);
        db.ActivityLog.Add(new ActivityLogEntry
        {
            Type = "planting",
            Title = "Planting activity added",
            Detail = $"{activityId} · {TotalQuantity(seedlings):N0} seedlings · {location.SiteName}",
            OccurredAt = now
        });
        await db.SaveChangesAsync(cancellationToken);

        return ToResponse(await ActivityQuery().SingleAsync(item => item.Id == activity.Id, cancellationToken));
    }

    public async Task<PlantingActivityResponse> UpdateAsync(
        int id,
        UpdatePlantingActivityRequest request,
        CancellationToken cancellationToken)
    {
        var activity = await ActivityQuery().SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new ResourceNotFoundException($"Planting activity {id} was not found.");
        var activityId = request.ActivityId.Trim();
        if (await db.PlantingActivities.AnyAsync(
                item => item.Id != id && item.ActivityId == activityId, cancellationToken))
        {
            throw new ResourceConflictException("That activity ID is already in use.");
        }

        var location = await db.PlantingLocations.SingleOrDefaultAsync(
            item => item.Id == request.LocationId, cancellationToken)
            ?? throw new ArgumentException("Choose an existing planting location.", nameof(request));
        var seedlings = await ResolveSeedlingsAsync(request.Seedlings, cancellationToken);
        ValidatePlantingDateAndYear(request.PlantedOn, request.Year);
        var updatedQuantity = TotalQuantity(seedlings);
        if (activity.MonitoringHistory.Any(item => item.Surviving + item.Dead > updatedQuantity))
        {
            throw new ArgumentException("Seedling quantity cannot be lower than any saved survival monitoring count.", nameof(request));
        }
        if (activity.MonitoringHistory.Any(item => item.Date < request.PlantedOn))
        {
            throw new ArgumentException("Planting date cannot be later than an existing monitoring date.", nameof(request));
        }

        activity.ActivityId = activityId;
        activity.ActivityName = request.ActivityName.Trim();
        activity.PlantedOn = request.PlantedOn;
        activity.Year = request.Year;
        activity.Location = location;
        activity.Participants = request.Participants;
        activity.Notes = request.Notes?.Trim();
        activity.UpdatedAt = DateTimeOffset.UtcNow;
        var requestedSeedlings = seedlings.ToDictionary(item => item.TreeSpeciesId);
        foreach (var existing in activity.Seedlings.ToArray())
        {
            if (requestedSeedlings.Remove(existing.TreeSpeciesId, out var updated))
            {
                existing.Quantity = updated.Quantity;
            }
            else
            {
                db.PlantingActivitySpecies.Remove(existing);
                activity.Seedlings.Remove(existing);
            }
        }
        activity.Seedlings.AddRange(requestedSeedlings.Values);

        db.ActivityLog.Add(new ActivityLogEntry
        {
            Type = "planting",
            Title = "Planting activity updated",
            Detail = $"{activityId} · {updatedQuantity:N0} seedlings · {location.SiteName}",
            OccurredAt = activity.UpdatedAt
        });
        await db.SaveChangesAsync(cancellationToken);

        return ToResponse(activity);
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var activity = await ActivityQuery().SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new ResourceNotFoundException($"Planting activity {id} was not found.");
        var now = DateTimeOffset.UtcNow;
        db.ActivityLog.Add(new ActivityLogEntry
        {
            Type = "delete",
            Title = "Planting activity deleted",
            Detail = $"{activity.ActivityId} · {activity.Location.SiteName}",
            OccurredAt = now
        });
        db.PlantingActivities.Remove(activity);
        await db.SaveChangesAsync(cancellationToken);
    }

    internal static PlantingActivityResponse ToResponse(
        PlantingActivity activity,
        bool includeMonitoringPhotos = true)
    {
        var seedlings = activity.Seedlings
            .OrderBy(item => item.TreeSpecies.Name)
            .Select(item => new PlantingSeedlingResponse(item.TreeSpeciesId, item.Quantity))
            .ToArray();
        var history = activity.MonitoringHistory
            .OrderBy(item => item.Date)
            .Select(item => new MonitoringRecordResponse(
                item.Id,
                activity.Id,
                activity.ActivityId,
                activity.ActivityName,
                activity.Location.SiteName,
                activity.PlantedOn,
                seedlings.Sum(seedling => seedling.Quantity),
                item.Date,
                item.MonitoringYear,
                item.Surviving,
                item.Dead,
                item.Replaced,
                item.Status,
                item.Remarks,
                includeMonitoringPhotos ? item.PhotoDataUrl : null))
            .ToArray();
        var latest = activity.MonitoringHistory.MaxBy(item => item.Date);

        return new PlantingActivityResponse(
            activity.Id,
            activity.ActivityId,
            activity.ActivityName,
            activity.PlantedOn,
            activity.Year,
            activity.LocationId,
            activity.Participants,
            seedlings.Sum(item => item.Quantity),
            latest?.Status ?? "Not Yet Monitored",
            activity.Notes,
            seedlings,
            history);
    }

    internal static IQueryable<PlantingActivity> ActivityQuery(GreenByteDbContext context) =>
        context.PlantingActivities
            .Include(item => item.Location)
            .Include(item => item.Seedlings)
                .ThenInclude(item => item.TreeSpecies)
            .Include(item => item.MonitoringHistory);

    private IQueryable<PlantingActivity> ActivityQuery() => ActivityQuery(db);

    private async Task<List<PlantingActivitySpecies>> ResolveSeedlingsAsync(
        IReadOnlyList<PlantingSeedlingRequest> requests,
        CancellationToken cancellationToken)
    {
        var rows = requests
            .GroupBy(item => item.SpeciesId)
            .ToArray();
        if (rows.Length != requests.Count || requests.Any(item => item.Quantity <= 0))
        {
            throw new ArgumentException("Use one positive seedling quantity per species.", nameof(requests));
        }

        var total = requests.Sum(item => (long)item.Quantity);
        if (total is < 1 or > 500000)
        {
            throw new ArgumentException("The total seedlings must be between 1 and 500,000 per activity.", nameof(requests));
        }

        var speciesIds = requests.Select(item => item.SpeciesId).ToArray();
        var species = await db.TreeSpecies
            .Where(item => speciesIds.Contains(item.Id))
            .ToDictionaryAsync(item => item.Id, cancellationToken);
        if (species.Count != speciesIds.Distinct().Count())
        {
            throw new ArgumentException("Every planting row must reference an existing tree species.", nameof(requests));
        }

        return requests.Select(item => new PlantingActivitySpecies
        {
            TreeSpecies = species[item.SpeciesId],
            Quantity = item.Quantity
        }).ToList();
    }

    private static void ValidatePlantingDateAndYear(DateOnly plantedOn, int year)
    {
        if (plantedOn == DateOnly.MinValue || year is < 1900 or > 2200)
        {
            throw new ArgumentException("Enter a valid planting date and batch year.");
        }
    }

    private static int TotalQuantity(IEnumerable<PlantingActivitySpecies> seedlings) =>
        seedlings.Sum(item => item.Quantity);
}
