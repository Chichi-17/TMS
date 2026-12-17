using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Http.HttpResults;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Services;

namespace TreePlantingManagementSystem.Endpoints;

public static class AuthEndpoints
{
    public static RouteGroupBuilder MapAuthEndpoints(this RouteGroupBuilder api)
    {
        var auth = api.MapGroup("/auth").WithTags("Authentication");

        auth.MapPost("/signup", async Task<Results<Created<AuthUserResponse>, BadRequest, Conflict>> (
            SignUpRequest request, IAuthService service, CancellationToken cancellationToken) =>
        {
            if (!request.Password.Equals(request.ConfirmPassword, StringComparison.Ordinal))
                return TypedResults.BadRequest();
            try
            {
                var user = await service.SignUpAsync(request, cancellationToken);
                return TypedResults.Created("/api/auth/me", user);
            }
            catch (InvalidOperationException)
            {
                return TypedResults.Conflict();
            }
        }).WithName("SignUp").WithSummary("Create a volunteer account pending approval");

        auth.MapPost("/login", async Task<Results<Ok<AuthUserResponse>, UnauthorizedHttpResult>> (
            LoginRequest request,
            HttpContext httpContext,
            IAuthService service,
            CancellationToken cancellationToken) =>
        {
            var user = await service.LoginAsync(request, cancellationToken);
            if (user is null)
                return TypedResults.Unauthorized();

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role)
            };
            var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
            var principal = new ClaimsPrincipal(identity);
            await httpContext.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                principal,
                new AuthenticationProperties
                {
                    IsPersistent = true,
                    AllowRefresh = true,
                    ExpiresUtc = DateTimeOffset.UtcNow.AddHours(8)
                });
            return TypedResults.Ok(user);
        }).WithName("Login").WithSummary("Sign in with an approved account");

        auth.MapPost("/logout", async (HttpContext httpContext) =>
        {
            await httpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            return TypedResults.Ok(new { status = "signed-out" });
        }).RequireAuthorization();

        auth.MapGet("/me", Results<Ok<AuthUserResponse>, UnauthorizedHttpResult> (HttpContext httpContext) =>
        {
            var principal = httpContext.User;
            var id = principal.FindFirstValue(ClaimTypes.NameIdentifier);
            var name = principal.FindFirstValue(ClaimTypes.Name);
            var email = principal.FindFirstValue(ClaimTypes.Email);
            var role = principal.FindFirstValue(ClaimTypes.Role);
            if (!int.TryParse(id, out var userId) || string.IsNullOrWhiteSpace(name) ||
                string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(role))
                return TypedResults.Unauthorized();
            return TypedResults.Ok(new AuthUserResponse(userId, name, email, role, true));
        }).RequireAuthorization();

        auth.MapGet("/pending", async Task<Ok<IReadOnlyList<AuthUserResponse>>> (
            IAuthService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetPendingUsersAsync(cancellationToken)))
            .RequireAuthorization("AdminOnly");

        auth.MapPost("/pending/{id:int}/approve", async Task<Ok<AuthUserResponse>> (
            int id, IAuthService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.ApproveUserAsync(id, cancellationToken)))
            .RequireAuthorization("AdminOnly");

        auth.MapGet("/participations", async Task<Ok<IReadOnlyList<int>>> (
            HttpContext httpContext, IAuthService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.GetParticipationsAsync(httpContext.User, cancellationToken)))
            .RequireAuthorization("VolunteerOnly");

        auth.MapPut("/activities/{activityId:int}/participation",
            async Task<Ok<ParticipationResponse>> (
                int activityId,
                HttpContext httpContext,
                IAuthService service,
                CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.JoinActivityAsync(activityId, httpContext.User, cancellationToken)))
            .RequireAuthorization("VolunteerOnly");

        auth.MapDelete("/activities/{activityId:int}/participation",
            async Task<Ok<ParticipationResponse>> (
                int activityId,
                HttpContext httpContext,
                IAuthService service,
                CancellationToken cancellationToken) =>
                TypedResults.Ok(await service.LeaveActivityAsync(activityId, httpContext.User, cancellationToken)))
            .RequireAuthorization("VolunteerOnly");

        return auth;
    }
}
