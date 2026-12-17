using Microsoft.EntityFrameworkCore;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Data;
using TreePlantingManagementSystem.Models;

namespace TreePlantingManagementSystem.Services;

public sealed class MonitoringService(GreenByteDbContext db) : IMonitoringService
{
    public async Task<IReadOnlyList<MonitoringRecordResponse>> GetAllAsync(CancellationToken cancellationToken)
    {
        var records = await MonitoringQuery()
            .AsNoTracking()
            .OrderByDescending(item => item.Date)
            .ToArrayAsync(cancellationToken);
        return records.Select(record => ToResponse(record, includePhotoDataUrl: false)).ToArray();
    }

    public async Task<MonitoringRecordResponse> CreateAsync(
        CreateMonitoringRecordRequest request,
        CancellationToken cancellationToken)
    {
        var activity = await PlantingActivityService.ActivityQuery(db)
            .SingleOrDefaultAsync(item => item.Id == request.RecordId, cancellationToken)
            ?? throw new ArgumentException("Choose an existing planting activity.", nameof(request));
        if (request.MonitoringDate == DateOnly.MinValue || request.MonitoringDate < activity.PlantedOn)
        {
            throw new ArgumentException("Monitoring date cannot be earlier than the planting date.", nameof(request));
        }
        if (request.MonitoringYear != request.MonitoringDate.Year)
        {
            throw new ArgumentException("Monitoring year must match the exact monitoring date.", nameof(request));
        }
        var originalQuantity = activity.Seedlings.Sum(item => item.Quantity);
        if ((long)request.Surviving + request.Dead > originalQuantity)
        {
            throw new ArgumentException("Surviving and dead trees cannot exceed the original seedlings planted.", nameof(request));
        }
        if (activity.MonitoringHistory.Any(item => item.Date == request.MonitoringDate))
        {
            throw new ResourceConflictException("A monitoring record already exists for this activity and date.");
        }

        var now = DateTimeOffset.UtcNow;
        var record = new MonitoringRecord
        {
            PlantingActivity = activity,
            Date = request.MonitoringDate,
            MonitoringYear = request.MonitoringYear,
            Surviving = request.Surviving,
            Dead = request.Dead,
            Replaced = request.Replaced,
            Status = request.Status,
            Remarks = string.IsNullOrWhiteSpace(request.Remarks) ? null : request.Remarks.Trim(),
            PhotoDataUrl = ImageDataUrlValidator.Validate(request.PhotoDataUrl, nameof(request.PhotoDataUrl)),
            CreatedAt = now
        };
        db.MonitoringRecords.Add(record);
        db.ActivityLog.Add(new ActivityLogEntry
        {
            Type = "monitoring",
            Title = "Monitoring update recorded",
            Detail = $"{activity.ActivityId} · {activity.Location.SiteName} · {request.MonitoringDate:yyyy-MM-dd}",
            OccurredAt = now
        });
        await db.SaveChangesAsync(cancellationToken);

        return ToResponse(record);
    }

    private IQueryable<MonitoringRecord> MonitoringQuery() =>
        db.MonitoringRecords
            .Include(item => item.PlantingActivity)
                .ThenInclude(item => item.Location)
            .Include(item => item.PlantingActivity)
                .ThenInclude(item => item.Seedlings);

    private static MonitoringRecordResponse ToResponse(
        MonitoringRecord record,
        bool includePhotoDataUrl = true)
    {
        var activity = record.PlantingActivity;
        return new MonitoringRecordResponse(
            record.Id,
            activity.Id,
            activity.ActivityId,
            activity.ActivityName,
            activity.Location.SiteName,
            activity.PlantedOn,
            activity.Seedlings.Sum(item => item.Quantity),
            record.Date,
            record.MonitoringYear,
            record.Surviving,
            record.Dead,
            record.Replaced,
            record.Status,
            record.Remarks,
            includePhotoDataUrl ? record.PhotoDataUrl : null);
    }
}
