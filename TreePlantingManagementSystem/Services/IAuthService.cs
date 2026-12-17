using System.Security.Claims;
using TreePlantingManagementSystem.Contracts;

namespace TreePlantingManagementSystem.Services;

public interface IAuthService
{
    Task<AuthUserResponse> SignUpAsync(SignUpRequest request, CancellationToken cancellationToken);
    Task<AuthUserResponse?> LoginAsync(LoginRequest request, CancellationToken cancellationToken);
    Task<IReadOnlyList<AuthUserResponse>> GetPendingUsersAsync(CancellationToken cancellationToken);
    Task<AuthUserResponse> ApproveUserAsync(int userId, CancellationToken cancellationToken);
    Task<ParticipationResponse> JoinActivityAsync(int activityId, ClaimsPrincipal principal, CancellationToken cancellationToken);
    Task<ParticipationResponse> LeaveActivityAsync(int activityId, ClaimsPrincipal principal, CancellationToken cancellationToken);
    Task<IReadOnlyList<int>> GetParticipationsAsync(ClaimsPrincipal principal, CancellationToken cancellationToken);
}
