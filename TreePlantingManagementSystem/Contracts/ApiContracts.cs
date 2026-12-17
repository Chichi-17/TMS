using System.ComponentModel.DataAnnotations;

namespace TreePlantingManagementSystem.Contracts;

/// <summary>Species and quantity included in a planting activity.</summary>
public sealed record PlantingSeedlingRequest
{
    [Range(1, int.MaxValue)]
    public required int SpeciesId { get; init; }

    [Range(1, 500000)]
    public required int Quantity { get; init; }
}

/// <summary>Request payload for creating a planting activity.</summary>
public sealed record CreatePlantingActivityRequest
{
    [Required, StringLength(40)]
    public required string ActivityId { get; init; }

    [Required, StringLength(200)]
    public required string ActivityName { get; init; }

    public required DateOnly PlantedOn { get; init; }

    [Range(1900, 2200)]
    public required int Year { get; init; }

    [Range(1, int.MaxValue)]
    public required int LocationId { get; init; }

    [Range(0, 50000)]
    public required int Participants { get; init; }

    [MaxLength(4000)]
    public string? Notes { get; init; }

    [Required, MinLength(1)]
    public required IReadOnlyList<PlantingSeedlingRequest> Seedlings { get; init; }
}

/// <summary>Request payload for replacing a planting activity.</summary>
public sealed record UpdatePlantingActivityRequest
{
    [Required, StringLength(40)]
    public required string ActivityId { get; init; }

    [Required, StringLength(200)]
    public required string ActivityName { get; init; }

    public required DateOnly PlantedOn { get; init; }

    [Range(1900, 2200)]
    public required int Year { get; init; }

    [Range(1, int.MaxValue)]
    public required int LocationId { get; init; }

    [Range(0, 50000)]
    public required int Participants { get; init; }

    [MaxLength(4000)]
    public string? Notes { get; init; }

    [Required, MinLength(1)]
    public required IReadOnlyList<PlantingSeedlingRequest> Seedlings { get; init; }
}

/// <summary>Planting activity with its species quantities and monitoring history.</summary>
public sealed record PlantingActivityResponse(
    int Id,
    string ActivityId,
    string ActivityName,
    DateOnly PlantedOn,
    int Year,
    int LocationId,
    int Participants,
    int Quantity,
    string MonitoringStatus,
    string? Notes,
    IReadOnlyList<PlantingSeedlingResponse> Seedlings,
    IReadOnlyList<MonitoringRecordResponse> MonitoringHistory);

/// <summary>Species quantity associated with a planting activity.</summary>
public sealed record PlantingSeedlingResponse(int SpeciesId, int Quantity);

/// <summary>Request payload for creating a planting location.</summary>
public sealed record CreatePlantingLocationRequest
{
    [Required, StringLength(180)]
    public required string SiteName { get; init; }

    [Required, StringLength(160)]
    public required string Barangay { get; init; }

    [StringLength(160)]
    public string? Municipality { get; init; }

    [StringLength(20)]
    public string? RegionCode { get; init; }

    [StringLength(160)]
    public string? Region { get; init; }

    [StringLength(20)]
    public string? ProvinceCode { get; init; }

    [StringLength(160)]
    public string? Province { get; init; }

    [StringLength(20)]
    public string? CityMunicipalityCode { get; init; }

    [StringLength(20)]
    public string? BarangayCode { get; init; }

    [Range(typeof(decimal), "-90", "90")]
    public decimal? Latitude { get; init; }

    [Range(typeof(decimal), "-180", "180")]
    public decimal? Longitude { get; init; }
}

/// <summary>Request payload for replacing a planting location.</summary>
public sealed record UpdatePlantingLocationRequest
{
    [Required, StringLength(180)]
    public required string SiteName { get; init; }

    [Required, StringLength(160)]
    public required string Barangay { get; init; }

    [StringLength(160)]
    public string? Municipality { get; init; }

    [StringLength(20)]
    public string? RegionCode { get; init; }

    [StringLength(160)]
    public string? Region { get; init; }

    [StringLength(20)]
    public string? ProvinceCode { get; init; }

    [StringLength(160)]
    public string? Province { get; init; }

    [StringLength(20)]
    public string? CityMunicipalityCode { get; init; }

    [StringLength(20)]
    public string? BarangayCode { get; init; }

    [Range(typeof(decimal), "-90", "90")]
    public decimal? Latitude { get; init; }

    [Range(typeof(decimal), "-180", "180")]
    public decimal? Longitude { get; init; }
}

/// <summary>Planting location and its official geographic codes.</summary>
public sealed record PlantingLocationResponse(
    int Id,
    string SiteName,
    string Barangay,
    string? Municipality,
    string? RegionCode,
    string? Region,
    string? ProvinceCode,
    string? Province,
    string? CityMunicipalityCode,
    string? BarangayCode,
    decimal? Latitude,
    decimal? Longitude);

/// <summary>Request payload for creating a tree species.</summary>
public sealed record CreateTreeSpeciesRequest
{
    [Required, StringLength(120)]
    public required string Name { get; init; }

    [StringLength(180)]
    public string? ScientificName { get; init; }

    [MaxLength(2000)]
    public string? Description { get; init; }

    [MaxLength(7_000_000)]
    public string? PhotoDataUrl { get; init; }
}

/// <summary>Request payload for updating a tree species.</summary>
public sealed record UpdateTreeSpeciesRequest
{
    [Required, StringLength(120)]
    public required string Name { get; init; }

    [StringLength(180)]
    public string? ScientificName { get; init; }

    [MaxLength(2000)]
    public string? Description { get; init; }

    [MaxLength(7_000_000)]
    public string? PhotoDataUrl { get; init; }

    public bool ClearPhoto { get; init; }
}

/// <summary>Tree species catalog entry.</summary>
public sealed record TreeSpeciesResponse(
    int Id,
    string Name,
    string? ScientificName,
    string? Description,
    string? PhotoDataUrl);

/// <summary>Request payload for recording a tree survival inspection.</summary>
public sealed record CreateMonitoringRecordRequest
{
    [Range(1, int.MaxValue)]
    public required int RecordId { get; init; }

    public required DateOnly MonitoringDate { get; init; }

    [Range(1900, 2200)]
    public required int MonitoringYear { get; init; }

    [Range(0, int.MaxValue)]
    public required int Surviving { get; init; }

    [Range(0, int.MaxValue)]
    public required int Dead { get; init; }

    [Range(0, int.MaxValue)]
    public required int Replaced { get; init; }

    [Required, RegularExpression("^(Not Yet Monitored|Pending Monitoring|Monitored|Needs Follow-up)$")]
    public required string Status { get; init; }

    [MaxLength(4000)]
    public string? Remarks { get; init; }

    [MaxLength(7_000_000)]
    public string? PhotoDataUrl { get; init; }
}

/// <summary>Tree survival inspection associated with its planting activity.</summary>
public sealed record MonitoringRecordResponse(
    int Id,
    int RecordId,
    string ActivityId,
    string ActivityName,
    string LocationName,
    DateOnly PlantedOn,
    int OriginalQuantity,
    DateOnly Date,
    int MonitoringYear,
    int Surviving,
    int Dead,
    int Replaced,
    string Status,
    string? Remarks,
    string? PhotoDataUrl);

/// <summary>Program settings displayed by the workspace.</summary>
public sealed record ProgramProfileResponse(
    string ProgramName,
    string Lead,
    string Municipality,
    int ReportingYear,
    int ProgramGoal);

/// <summary>Request payload for saving program settings.</summary>
public sealed record UpdateProgramProfileRequest
{
    [Required, StringLength(180)]
    public required string ProgramName { get; init; }

    [Required, StringLength(160)]
    public required string Lead { get; init; }

    [Required, StringLength(160)]
    public required string Municipality { get; init; }

    [Range(1900, 2200)]
    public required int ReportingYear { get; init; }

    [Range(1, int.MaxValue)]
    public required int ProgramGoal { get; init; }
}

/// <summary>Recent persisted workspace event.</summary>
public sealed record ActivityLogResponse(string Type, string Title, string Detail, DateTimeOffset OccurredAt);

/// <summary>Summary counts for the workspace dashboard.</summary>
public sealed record DashboardResponse(
    long TotalPlanted,
    long TotalLiving,
    long TotalDead,
    int TotalLocations,
    int TotalActivities,
    int TotalMonitored,
    int ProgramGoal,
    IReadOnlyList<ActivityLogResponse> RecentActivity);

/// <summary>Request payload for signing in to the workspace.</summary>
public sealed record LoginRequest
{
    [Required, EmailAddress, StringLength(254)]
    public required string Email { get; init; }

    [Required, StringLength(128)]
    public required string Password { get; init; }
}

/// <summary>Request payload for creating a volunteer account.</summary>
public sealed record SignUpRequest
{
    [Required, StringLength(160, MinimumLength = 2)]
    public required string FullName { get; init; }

    [Required, EmailAddress, StringLength(254)]
    public required string Email { get; init; }

    [Required, StringLength(128, MinimumLength = 8)]
    [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$",
        ErrorMessage = "Password must contain uppercase and lowercase letters and at least one number.")]
    public required string Password { get; init; }

    [Required, StringLength(128)]
    public required string ConfirmPassword { get; init; }
}

/// <summary>Authenticated account details.</summary>
public sealed record AuthUserResponse(int Id, string FullName, string Email, string Role, bool IsApproved);

/// <summary>Volunteer participation in a planting activity.</summary>
public sealed record ParticipationResponse(int PlantingActivityId, bool Participating, DateTimeOffset? JoinedAt);

/// <summary>Species included in a volunteer-visible planting activity.</summary>
public sealed record VolunteerSpeciesResponse(int SpeciesId, string Name, int Quantity);

/// <summary>Planting activity details safe for the volunteer workspace.</summary>
public sealed record VolunteerActivityResponse(
    int Id,
    string ActivityId,
    string ActivityName,
    DateOnly ActivityDate,
    int Year,
    int LocationId,
    int Participants,
    int Quantity,
    string LocationName,
    string Barangay,
    IReadOnlyList<VolunteerSpeciesResponse> Species,
    bool IsParticipating,
    DateOnly? LatestMonitoringDate,
    int? Living,
    int? Dead,
    int? Replaced,
    string? MonitoringStatus);

/// <summary>Activity date and location for the signed-in volunteer's calendar.</summary>
public sealed record VolunteerParticipationResponse(
    int PlantingActivityId,
    string ActivityId,
    string ActivityName,
    DateOnly ActivityDate,
    string LocationName,
    string Barangay);
