using Microsoft.AspNetCore.Http.HttpResults;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Services;

namespace TreePlantingManagementSystem.Endpoints;

public static class VolunteerEndpoints
{
    public static RouteGroupBuilder MapVolunteerEndpoints(this RouteGroupBuilder api)
    {
        var volunteers = api.MapGroup("/volunteer")
            .WithTags("Volunteer workspace")
            .RequireAuthorization("VolunteerOnly");

        volunteers.MapGet("/activities", async Task<Ok<IReadOnlyList<VolunteerActivityResponse>>> (
            HttpContext httpContext, IVolunteerService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetUpcomingActivitiesAsync(httpContext.User, cancellationToken)))
            .WithName("GetUpcomingVolunteerActivities")
            .WithSummary("List upcoming activities volunteers can join");

        volunteers.MapGet("/dashboard-activities", async Task<Ok<IReadOnlyList<VolunteerActivityResponse>>> (
            IVolunteerService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetDashboardActivitiesAsync(cancellationToken)))
            .WithName("GetVolunteerDashboardActivities")
            .WithSummary("Get planting summaries for the volunteer dashboard");

        volunteers.MapGet("/participations", async Task<Ok<IReadOnlyList<VolunteerParticipationResponse>>> (
            HttpContext httpContext, IVolunteerService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetParticipationsAsync(httpContext.User, cancellationToken)))
            .WithName("GetVolunteerParticipationCalendar")
            .WithSummary("List the signed-in volunteer's selected activities");

        return volunteers;
    }
}
