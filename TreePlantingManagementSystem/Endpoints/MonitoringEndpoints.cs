using Microsoft.AspNetCore.Http.HttpResults;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Services;

namespace TreePlantingManagementSystem.Endpoints;

public static class MonitoringEndpoints
{
    public static RouteGroupBuilder MapMonitoringEndpoints(this RouteGroupBuilder api)
    {
        var monitoring = api.MapGroup("/monitoring-records").WithTags("Monitoring");

        monitoring.MapGet("/", async Task<Ok<IReadOnlyList<MonitoringRecordResponse>>> (
            IMonitoringService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetAllAsync(cancellationToken)))
            .RequireAuthorization("AdminOnly")
            .WithName("GetMonitoringRecords")
            .WithSummary("List tree survival inspections");

        monitoring.MapPost("/", async Task<Created<MonitoringRecordResponse>> (
            CreateMonitoringRecordRequest request,
            IMonitoringService service,
            CancellationToken cancellationToken) =>
        {
            var record = await service.CreateAsync(request, cancellationToken);
            return TypedResults.Created($"/api/monitoring-records/{record.Id}", record);
        })
            .RequireAuthorization("AdminOnly")
            .WithName("CreateMonitoringRecord")
            .WithSummary("Record a tree survival inspection")
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status409Conflict);

        return monitoring;
    }
}
