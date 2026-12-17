using Microsoft.AspNetCore.Http.HttpResults;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Services;

namespace TreePlantingManagementSystem.Endpoints;

public static class PlantingActivityEndpoints
{
    public static RouteGroupBuilder MapPlantingActivityEndpoints(this RouteGroupBuilder api)
    {
        var activities = api.MapGroup("/planting-activities").WithTags("Planting activities");

        activities.MapGet("/", async Task<Ok<IReadOnlyList<PlantingActivityResponse>>> (
            IPlantingActivityService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetAllAsync(cancellationToken)))
            .RequireAuthorization("AdminOnly")
            .WithName("GetPlantingActivities")
            .WithSummary("List planting activities")
            .WithDescription("Returns planting activities, their species quantities, and full monitoring history.")
            .ProducesProblem(StatusCodes.Status500InternalServerError);

        activities.MapGet("/{id:int}", async Task<Ok<PlantingActivityResponse>> (
            int id, IPlantingActivityService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetByIdAsync(id, cancellationToken)))
            .RequireAuthorization("AdminOnly")
            .WithName("GetPlantingActivityById")
            .WithSummary("Get a planting activity")
            .ProducesProblem(StatusCodes.Status404NotFound);

        activities.MapPost("/", async Task<Created<PlantingActivityResponse>> (
            CreatePlantingActivityRequest request,
            IPlantingActivityService service,
            CancellationToken cancellationToken) =>
        {
            var activity = await service.CreateAsync(request, cancellationToken);
            return TypedResults.Created($"/api/planting-activities/{activity.Id}", activity);
        })
            .RequireAuthorization("AdminOnly")
            .WithName("CreatePlantingActivity")
            .WithSummary("Create a planting activity")
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status409Conflict);

        activities.MapPut("/{id:int}", async Task<Ok<PlantingActivityResponse>> (
            int id,
            UpdatePlantingActivityRequest request,
            IPlantingActivityService service,
            CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.UpdateAsync(id, request, cancellationToken)))
            .RequireAuthorization("AdminOnly")
            .WithName("UpdatePlantingActivity")
            .WithSummary("Update a planting activity")
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status409Conflict);

        activities.MapDelete("/{id:int}", async Task<NoContent> (
            int id, IPlantingActivityService service, CancellationToken cancellationToken) =>
        {
            await service.DeleteAsync(id, cancellationToken);
            return TypedResults.NoContent();
        })
            .RequireAuthorization("AdminOnly")
            .WithName("DeletePlantingActivity")
            .WithSummary("Delete a planting activity and its monitoring history")
            .ProducesProblem(StatusCodes.Status404NotFound);

        return activities;
    }
}
