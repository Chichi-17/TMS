using Microsoft.AspNetCore.Http.HttpResults;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Services;

namespace TreePlantingManagementSystem.Endpoints;

public static class TreeSpeciesEndpoints
{
    public static RouteGroupBuilder MapTreeSpeciesEndpoints(this RouteGroupBuilder api)
    {
        var species = api.MapGroup("/tree-species").WithTags("Tree species");

        species.MapGet("/", async Task<Ok<IReadOnlyList<TreeSpeciesResponse>>> (
            ITreeSpeciesService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetAllAsync(cancellationToken)))
            .RequireAuthorization()
            .WithName("GetTreeSpecies")
            .WithSummary("List tree species");

        species.MapGet("/{id:int}", async Task<Ok<TreeSpeciesResponse>> (
            int id, ITreeSpeciesService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetByIdAsync(id, cancellationToken)))
            .RequireAuthorization()
            .WithName("GetTreeSpeciesById")
            .WithSummary("Get a tree species")
            .ProducesProblem(StatusCodes.Status404NotFound);

        species.MapPost("/", async Task<Created<TreeSpeciesResponse>> (
            CreateTreeSpeciesRequest request,
            ITreeSpeciesService service,
            CancellationToken cancellationToken) =>
        {
            var item = await service.CreateAsync(request, cancellationToken);
            return TypedResults.Created($"/api/tree-species/{item.Id}", item);
        })
            .RequireAuthorization("AdminOnly")
            .WithName("CreateTreeSpecies")
            .WithSummary("Add a tree species to the catalog")
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status409Conflict);

        species.MapPut("/{id:int}", async Task<Ok<TreeSpeciesResponse>> (
            int id,
            UpdateTreeSpeciesRequest request,
            ITreeSpeciesService service,
            CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.UpdateAsync(id, request, cancellationToken)))
            .RequireAuthorization("AdminOnly")
            .WithName("UpdateTreeSpecies")
            .WithSummary("Update a tree species")
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status409Conflict);

        species.MapDelete("/{id:int}", async Task<NoContent> (
            int id, ITreeSpeciesService service, CancellationToken cancellationToken) =>
        {
            await service.DeleteAsync(id, cancellationToken);
            return TypedResults.NoContent();
        })
            .RequireAuthorization("AdminOnly")
            .WithName("DeleteTreeSpecies")
            .WithSummary("Delete an unused tree species")
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status409Conflict);

        return species;
    }
}
