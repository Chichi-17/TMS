using Microsoft.EntityFrameworkCore;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Data;
using TreePlantingManagementSystem.Models;

namespace TreePlantingManagementSystem.Services;

public sealed class PlantingLocationService(GreenByteDbContext db) : IPlantingLocationService
{
    public async Task<IReadOnlyList<PlantingLocationResponse>> GetAllAsync(CancellationToken cancellationToken)
    {
        var locations = await db.PlantingLocations
            .AsNoTracking()
            .OrderBy(item => item.SiteName)
            .ToArrayAsync(cancellationToken);
        return locations.Select(ToResponse).ToArray();
    }

    public async Task<PlantingLocationResponse> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var location = await db.PlantingLocations.AsNoTracking()
            .SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new ResourceNotFoundException($"Planting location {id} was not found.");
        return ToResponse(location);
    }

    public async Task<PlantingLocationResponse> CreateAsync(
        CreatePlantingLocationRequest request,
        CancellationToken cancellationToken)
    {
        ValidateCoordinates(request.Latitude, request.Longitude);
        var location = new PlantingLocation
        {
            SiteName = request.SiteName.Trim(),
            Barangay = request.Barangay.Trim(),
            Municipality = Clean(request.Municipality),
            RegionCode = Clean(request.RegionCode),
            Region = Clean(request.Region),
            ProvinceCode = Clean(request.ProvinceCode),
            Province = Clean(request.Province),
            CityMunicipalityCode = Clean(request.CityMunicipalityCode),
            BarangayCode = Clean(request.BarangayCode),
            Latitude = request.Latitude,
            Longitude = request.Longitude
        };
        db.PlantingLocations.Add(location);
        db.ActivityLog.Add(new ActivityLogEntry
        {
            Type = "location",
            Title = "Planting location added",
            Detail = $"{location.SiteName} · {location.Barangay}",
            OccurredAt = DateTimeOffset.UtcNow
        });
        await db.SaveChangesAsync(cancellationToken);
        return ToResponse(location);
    }

    public async Task<PlantingLocationResponse> UpdateAsync(
        int id,
        UpdatePlantingLocationRequest request,
        CancellationToken cancellationToken)
    {
        var location = await db.PlantingLocations.SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new ResourceNotFoundException($"Planting location {id} was not found.");
        ValidateCoordinates(request.Latitude, request.Longitude);
        location.SiteName = request.SiteName.Trim();
        location.Barangay = request.Barangay.Trim();
        location.Municipality = Clean(request.Municipality);
        location.RegionCode = Clean(request.RegionCode);
        location.Region = Clean(request.Region);
        location.ProvinceCode = Clean(request.ProvinceCode);
        location.Province = Clean(request.Province);
        location.CityMunicipalityCode = Clean(request.CityMunicipalityCode);
        location.BarangayCode = Clean(request.BarangayCode);
        location.Latitude = request.Latitude;
        location.Longitude = request.Longitude;
        db.ActivityLog.Add(new ActivityLogEntry
        {
            Type = "location",
            Title = "Planting location updated",
            Detail = $"{location.SiteName} · {location.Barangay}",
            OccurredAt = DateTimeOffset.UtcNow
        });
        await db.SaveChangesAsync(cancellationToken);
        return ToResponse(location);
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var location = await db.PlantingLocations
            .Include(item => item.PlantingActivities)
            .SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new ResourceNotFoundException($"Planting location {id} was not found.");
        var count = location.PlantingActivities.Count;
        var now = DateTimeOffset.UtcNow;
        db.ActivityLog.Add(new ActivityLogEntry
        {
            Type = "delete",
            Title = "Planting location deleted",
            Detail = count == 0
                ? $"{location.SiteName} · {location.Barangay}"
                : $"{location.SiteName} · {count} planting activities removed",
            OccurredAt = now
        });
        db.PlantingLocations.Remove(location);
        await db.SaveChangesAsync(cancellationToken);
    }

    private static PlantingLocationResponse ToResponse(PlantingLocation location) =>
        new(
            location.Id,
            location.SiteName,
            location.Barangay,
            location.Municipality,
            location.RegionCode,
            location.Region,
            location.ProvinceCode,
            location.Province,
            location.CityMunicipalityCode,
            location.BarangayCode,
            location.Latitude,
            location.Longitude);

    private static void ValidateCoordinates(decimal? latitude, decimal? longitude)
    {
        if (latitude.HasValue != longitude.HasValue)
        {
            throw new ArgumentException("Enter both coordinates, or leave both coordinates empty.");
        }
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
