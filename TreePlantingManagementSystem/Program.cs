using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.Cookies;
using System.Security.Cryptography;
using TreePlantingManagementSystem.Data;
using TreePlantingManagementSystem.Endpoints;
using TreePlantingManagementSystem.Middleware;
using TreePlantingManagementSystem.Services;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("GreenByte")
    ?? throw new InvalidOperationException("Connection string 'GreenByte' is required.");

builder.Services.AddDbContext<GreenByteDbContext>(options => options.UseSqlServer(connectionString));
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "GreenByte.Auth";
        options.Cookie.HttpOnly = true;
        options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
        options.Cookie.SameSite = SameSiteMode.Strict;
        options.LoginPath = "/api/auth/login";
        options.LogoutPath = "/api/auth/logout";
        options.AccessDeniedPath = "/api/auth/login";
        options.ExpireTimeSpan = TimeSpan.FromHours(8);
        options.SlidingExpiration = true;
    });
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy =>
        policy.RequireRole("Administrator"));
    options.AddPolicy("VolunteerOnly", policy =>
        policy.RequireRole("Volunteer"));
});
builder.Services.AddScoped<IPlantingActivityService, PlantingActivityService>();
builder.Services.AddScoped<IPlantingLocationService, PlantingLocationService>();
builder.Services.AddScoped<ITreeSpeciesService, TreeSpeciesService>();
builder.Services.AddScoped<IMonitoringService, MonitoringService>();
builder.Services.AddScoped<IWorkspaceService, WorkspaceService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IVolunteerService, VolunteerService>();
builder.Services.AddValidation();
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ApiExceptionHandler>();
var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<GreenByteDbContext>();
    await db.Database.MigrateAsync();
    await DatabaseSeeder.SeedAsync(db, CancellationToken.None);
}

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseAuthentication();
app.UseAuthorization();
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapGet("/health", () => TypedResults.Ok(new { status = "ready" }))
    .WithName("HealthCheck")
    .WithSummary("Check application readiness");
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}
var api = app.MapGroup("/api");
api.MapPlantingActivityEndpoints();
api.MapPlantingLocationEndpoints();
api.MapTreeSpeciesEndpoints();
api.MapMonitoringEndpoints();
api.MapWorkspaceEndpoints();
api.MapAuthEndpoints();
api.MapVolunteerEndpoints();
app.MapFallbackToFile("index.html");

app.Run();
