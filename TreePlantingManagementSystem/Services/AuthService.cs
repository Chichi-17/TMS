using System.Security.Claims;
using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Data;
using TreePlantingManagementSystem.Models;

namespace TreePlantingManagementSystem.Services;

public sealed class AuthService(GreenByteDbContext db) : IAuthService
{
    private const int Iterations = 100_000;

    public async Task<AuthUserResponse> SignUpAsync(SignUpRequest request, CancellationToken cancellationToken)
    {
        if (!string.Equals(request.Password, request.ConfirmPassword, StringComparison.Ordinal))
            throw new ArgumentException("Passwords do not match.");

        var email = request.Email.Trim().ToLowerInvariant();
        if (await db.AppUsers.AnyAsync(item => item.Email == email, cancellationToken))
            throw new InvalidOperationException("An account with this email already exists.");

        var user = new AppUser
        {
            FullName = request.FullName.Trim(),
            Email = email,
            PasswordHash = HashPassword(request.Password),
            Role = "Volunteer",
            IsApproved = false,
            CreatedAt = DateTimeOffset.UtcNow
        };
        db.AppUsers.Add(user);
        await db.SaveChangesAsync(cancellationToken);
        return ToResponse(user);
    }

    public async Task<AuthUserResponse?> LoginAsync(LoginRequest request, CancellationToken cancellationToken)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await db.AppUsers.SingleOrDefaultAsync(item => item.Email == email, cancellationToken);
        if (user is null || !VerifyPassword(request.Password, user.PasswordHash) || !user.IsApproved)
            return null;
        return ToResponse(user);
    }

    public async Task<IReadOnlyList<AuthUserResponse>> GetPendingUsersAsync(CancellationToken cancellationToken)
    {
        return await db.AppUsers
            .AsNoTracking()
            .Where(item => item.Role == "Volunteer" && !item.IsApproved)
            .OrderBy(item => item.CreatedAt)
            .Select(item => new AuthUserResponse(item.Id, item.FullName, item.Email, item.Role, item.IsApproved))
            .ToListAsync(cancellationToken);
    }

    public async Task<AuthUserResponse> ApproveUserAsync(int userId, CancellationToken cancellationToken)
    {
        var user = await db.AppUsers.SingleOrDefaultAsync(item => item.Id == userId, cancellationToken)
            ?? throw new KeyNotFoundException("User not found.");
        user.IsApproved = true;
        user.ApprovedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken);
        return ToResponse(user);
    }

    public async Task<ParticipationResponse> JoinActivityAsync(int activityId, ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        var userId = GetUserId(principal);
        var activityDate = await db.PlantingActivities
            .Where(item => item.Id == activityId)
            .Select(item => (DateOnly?)item.PlantedOn)
            .SingleOrDefaultAsync(cancellationToken);
        if (activityDate is null)
            throw new KeyNotFoundException("Planting activity not found.");
        if (activityDate < DateOnly.FromDateTime(DateTime.Today))
            throw new InvalidOperationException("Volunteers can only join upcoming activities.");

        var participation = await db.ActivityParticipations
            .SingleOrDefaultAsync(item => item.UserId == userId && item.PlantingActivityId == activityId, cancellationToken);
        if (participation is null)
        {
            participation = new ActivityParticipation
            {
                UserId = userId,
                PlantingActivityId = activityId,
                JoinedAt = DateTimeOffset.UtcNow
            };
            db.ActivityParticipations.Add(participation);
            await db.SaveChangesAsync(cancellationToken);
        }
        return new ParticipationResponse(activityId, true, participation.JoinedAt);
    }

    public async Task<ParticipationResponse> LeaveActivityAsync(int activityId, ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        var userId = GetUserId(principal);
        var participation = await db.ActivityParticipations
            .SingleOrDefaultAsync(item => item.UserId == userId && item.PlantingActivityId == activityId, cancellationToken);
        if (participation is not null)
        {
            db.ActivityParticipations.Remove(participation);
            await db.SaveChangesAsync(cancellationToken);
        }
        return new ParticipationResponse(activityId, false, null);
    }

    public async Task<IReadOnlyList<int>> GetParticipationsAsync(ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        var userId = GetUserId(principal);
        return await db.ActivityParticipations
            .AsNoTracking()
            .Where(item => item.UserId == userId)
            .Select(item => item.PlantingActivityId)
            .ToListAsync(cancellationToken);
    }

    private static int GetUserId(ClaimsPrincipal principal)
    {
        var value = principal.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(value, out var id) ? id : throw new UnauthorizedAccessException();
    }

    private static AuthUserResponse ToResponse(AppUser user) =>
        new(user.Id, user.FullName, user.Email, user.Role, user.IsApproved);

    private static string HashPassword(string password)
    {
        var salt = RandomNumberGenerator.GetBytes(16);
        var hash = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, HashAlgorithmName.SHA256, 32);
        return $"PBKDF2|{Iterations}|{Convert.ToBase64String(salt)}|{Convert.ToBase64String(hash)}";
    }

    private static bool VerifyPassword(string password, string storedHash)
    {
        try
        {
            var parts = storedHash.Split('|');
            if (parts.Length != 4 || !int.TryParse(parts[1], out var iterations)) return false;
            var salt = Convert.FromBase64String(parts[2]);
            var expected = Convert.FromBase64String(parts[3]);
            var actual = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, HashAlgorithmName.SHA256, expected.Length);
            return CryptographicOperations.FixedTimeEquals(actual, expected);
        }
        catch (FormatException)
        {
            return false;
        }
    }
}
