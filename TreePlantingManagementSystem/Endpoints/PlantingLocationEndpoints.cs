using Microsoft.AspNetCore.Http.HttpResults;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Services;

namespace TreePlantingManagementSystem.Endpoints;

public static class PlantingLocationEndpoints
{
    public static RouteGroupBuilder MapPlantingLocationEndpoints(this RouteGroupBuilder api)
    {
        var locations = api.MapGroup("/planting-locations").WithTags("Planting locations");

        locations.MapGet("/", async Task<Ok<IReadOnlyList<PlantingLocationResponse>>> (
            IPlantingLocationService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetAllAsync(cancellationToken)))
            .RequireAuthorization()
            .WithName("GetPlantingLocations")
            .WithSummary("List planting locations");

        locations.MapGet("/{id:int}", async Task<Ok<PlantingLocationResponse>> (
            int id, IPlantingLocationService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetByIdAsync(id, cancellationToken)))
            .RequireAuthorization()
            .WithName("GetPlantingLocationById")
            .WithSummary("Get a planting location")
            .ProducesProblem(StatusCodes.Status404NotFound);

        locations.MapPost("/", async Task<Created<PlantingLocationResponse>> (
            CreatePlantingLocationRequest request,
            IPlantingLocationService service,
            CancellationToken cancellationToken) =>
        {
            var location = await service.CreateAsync(request, cancellationToken);
            return TypedResults.Created($"/api/planting-locations/{location.Id}", location);
        })
            .RequireAuthorization("AdminOnly")
            .WithName("CreatePlantingLocation")
            .WithSummary("Create a planting location")
            .ProducesProblem(StatusCodes.Status400BadRequest);

        locations.MapPut("/{id:int}", async Task<Ok<PlantingLocationResponse>> (
            int id,
            UpdatePlantingLocationRequest request,
            IPlantingLocationService service,
            CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.UpdateAsync(id, request, cancellationToken)))
            .RequireAuthorization("AdminOnly")
            .WithName("UpdatePlantingLocation")
            .WithSummary("Update a planting location")
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status404NotFound);

        locations.MapDelete("/{id:int}", async Task<NoContent> (
            int id, IPlantingLocationService service, CancellationToken cancellationToken) =>
        {
            await service.DeleteAsync(id, cancellationToken);
            return TypedResults.NoContent();
        })
            .RequireAuthorization("AdminOnly")
            .WithName("DeletePlantingLocation")
            .WithSummary("Delete a location and its planting activities")
            .ProducesProblem(StatusCodes.Status404NotFound);

        return locations;
    }
}
