using TreePlantingManagementSystem.Contracts;

namespace TreePlantingManagementSystem.Services;

public interface IPlantingActivityService
{
    Task<IReadOnlyList<PlantingActivityResponse>> GetAllAsync(CancellationToken cancellationToken);
    Task<PlantingActivityResponse> GetByIdAsync(int id, CancellationToken cancellationToken);
    Task<PlantingActivityResponse> CreateAsync(CreatePlantingActivityRequest request, CancellationToken cancellationToken);
    Task<PlantingActivityResponse> UpdateAsync(int id, UpdatePlantingActivityRequest request, CancellationToken cancellationToken);
    Task DeleteAsync(int id, CancellationToken cancellationToken);
}

public interface IPlantingLocationService
{
    Task<IReadOnlyList<PlantingLocationResponse>> GetAllAsync(CancellationToken cancellationToken);
    Task<PlantingLocationResponse> GetByIdAsync(int id, CancellationToken cancellationToken);
    Task<PlantingLocationResponse> CreateAsync(CreatePlantingLocationRequest request, CancellationToken cancellationToken);
    Task<PlantingLocationResponse> UpdateAsync(int id, UpdatePlantingLocationRequest request, CancellationToken cancellationToken);
    Task DeleteAsync(int id, CancellationToken cancellationToken);
}

public interface ITreeSpeciesService
{
    Task<IReadOnlyList<TreeSpeciesResponse>> GetAllAsync(CancellationToken cancellationToken);
    Task<TreeSpeciesResponse> GetByIdAsync(int id, CancellationToken cancellationToken);
    Task<TreeSpeciesResponse> CreateAsync(CreateTreeSpeciesRequest request, CancellationToken cancellationToken);
    Task<TreeSpeciesResponse> UpdateAsync(int id, UpdateTreeSpeciesRequest request, CancellationToken cancellationToken);
    Task DeleteAsync(int id, CancellationToken cancellationToken);
}

public interface IMonitoringService
{
    Task<IReadOnlyList<MonitoringRecordResponse>> GetAllAsync(CancellationToken cancellationToken);
    Task<MonitoringRecordResponse> CreateAsync(CreateMonitoringRecordRequest request, CancellationToken cancellationToken);
}

public interface IWorkspaceService
{
    Task<DashboardResponse> GetDashboardAsync(CancellationToken cancellationToken);
    Task<IReadOnlyList<ActivityLogResponse>> GetRecentActivityAsync(int limit, CancellationToken cancellationToken);
    Task<ProgramProfileResponse> GetProfileAsync(CancellationToken cancellationToken);
    Task<ProgramProfileResponse> UpdateProfileAsync(UpdateProgramProfileRequest request, CancellationToken cancellationToken);
}
