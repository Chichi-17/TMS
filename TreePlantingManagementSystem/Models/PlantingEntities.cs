namespace TreePlantingManagementSystem.Models;

public sealed class TreeSpecies
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public string? ScientificName { get; set; }
    public string? Description { get; set; }
    public string? PhotoDataUrl { get; set; }
    public List<PlantingActivitySpecies> PlantingActivities { get; } = [];
}

public sealed class PlantingLocation
{
    public int Id { get; set; }
    public required string SiteName { get; set; }
    public required string Barangay { get; set; }
    public string? Municipality { get; set; }
    public string? RegionCode { get; set; }
    public string? Region { get; set; }
    public string? ProvinceCode { get; set; }
    public string? Province { get; set; }
    public string? CityMunicipalityCode { get; set; }
    public string? BarangayCode { get; set; }
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }
    public List<PlantingActivity> PlantingActivities { get; } = [];
}

public sealed class PlantingActivity
{
    public int Id { get; set; }
    public required string ActivityId { get; set; }
    public required string ActivityName { get; set; }
    public DateOnly PlantedOn { get; set; }
    public int Year { get; set; }
    public int LocationId { get; set; }
    public PlantingLocation Location { get; set; } = null!;
    public int Participants { get; set; }
    public string? Notes { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
    public List<PlantingActivitySpecies> Seedlings { get; } = [];
    public List<MonitoringRecord> MonitoringHistory { get; } = [];
}

public sealed class PlantingActivitySpecies
{
    public int PlantingActivityId { get; set; }
    public PlantingActivity PlantingActivity { get; set; } = null!;
    public int TreeSpeciesId { get; set; }
    public TreeSpecies TreeSpecies { get; set; } = null!;
    public int Quantity { get; set; }
}

public sealed class MonitoringRecord
{
    public int Id { get; set; }
    public int PlantingActivityId { get; set; }
    public PlantingActivity PlantingActivity { get; set; } = null!;
    public DateOnly Date { get; set; }
    public int MonitoringYear { get; set; }
    public int Surviving { get; set; }
    public int Dead { get; set; }
    public int Replaced { get; set; }
    public required string Status { get; set; }
    public string? Remarks { get; set; }
    public string? PhotoDataUrl { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class ProgramProfile
{
    public int Id { get; set; }
    public required string ProgramName { get; set; }
    public required string Lead { get; set; }
    public required string Municipality { get; set; }
    public int ReportingYear { get; set; }
    public int ProgramGoal { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
}

public sealed class ActivityLogEntry
{
    public int Id { get; set; }
    public required string Type { get; set; }
    public required string Title { get; set; }
    public required string Detail { get; set; }
    public DateTimeOffset OccurredAt { get; set; }
}

public sealed class AppUser
{
    public int Id { get; set; }
    public required string FullName { get; set; }
    public required string Email { get; set; }
    public required string PasswordHash { get; set; }
    public required string Role { get; set; }
    public bool IsApproved { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? ApprovedAt { get; set; }
    public List<ActivityParticipation> Participations { get; } = [];
}

public sealed class ActivityParticipation
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public int PlantingActivityId { get; set; }
    public PlantingActivity PlantingActivity { get; set; } = null!;
    public DateTimeOffset JoinedAt { get; set; }
}
