using Microsoft.AspNetCore.Http.HttpResults;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Services;

namespace TreePlantingManagementSystem.Endpoints;

public static class WorkspaceEndpoints
{
    public static RouteGroupBuilder MapWorkspaceEndpoints(this RouteGroupBuilder api)
    {
        api.MapGet("/dashboard", async Task<Ok<DashboardResponse>> (
            IWorkspaceService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetDashboardAsync(cancellationToken)))
            .RequireAuthorization("AdminOnly")
            .WithName("GetDashboard")
            .WithSummary("Get dashboard totals and recent activity");

        api.MapGet("/activity", async Task<Ok<IReadOnlyList<ActivityLogResponse>>> (
            int? limit, IWorkspaceService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetRecentActivityAsync(limit ?? 8, cancellationToken)))
            .RequireAuthorization("AdminOnly")
            .WithName("GetRecentActivity")
            .WithSummary("List recent persisted workspace activity")
            .ProducesProblem(StatusCodes.Status400BadRequest);

        var profile = api.MapGroup("/program-profile").WithTags("Program settings");
        profile.MapGet("/", async Task<Ok<ProgramProfileResponse>> (
            IWorkspaceService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetProfileAsync(cancellationToken)))
            .RequireAuthorization()
            .WithName("GetProgramProfile")
            .WithSummary("Get program settings");

        profile.MapPut("/", async Task<Ok<ProgramProfileResponse>> (
            UpdateProgramProfileRequest request,
            IWorkspaceService service,
            CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.UpdateProfileAsync(request, cancellationToken)))
            .RequireAuthorization("AdminOnly")
            .WithName("UpdateProgramProfile")
            .WithSummary("Save program settings")
            .ProducesProblem(StatusCodes.Status400BadRequest);

        return api;
    }
}
