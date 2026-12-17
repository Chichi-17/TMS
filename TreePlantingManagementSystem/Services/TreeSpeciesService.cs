using Microsoft.EntityFrameworkCore;
using TreePlantingManagementSystem.Contracts;
using TreePlantingManagementSystem.Data;
using TreePlantingManagementSystem.Models;

namespace TreePlantingManagementSystem.Services;

public sealed class TreeSpeciesService(GreenByteDbContext db) : ITreeSpeciesService
{
    public async Task<IReadOnlyList<TreeSpeciesResponse>> GetAllAsync(CancellationToken cancellationToken)
    {
        var species = await db.TreeSpecies
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .ToArrayAsync(cancellationToken);
        return species.Select(ToResponse).ToArray();
    }

    public async Task<TreeSpeciesResponse> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var species = await db.TreeSpecies.AsNoTracking()
            .SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new ResourceNotFoundException($"Tree species {id} was not found.");
        return ToResponse(species);
    }

    public async Task<TreeSpeciesResponse> CreateAsync(
        CreateTreeSpeciesRequest request,
        CancellationToken cancellationToken)
    {
        var name = request.Name.Trim();
        if (await db.TreeSpecies.AnyAsync(item => item.Name == name, cancellationToken))
        {
            throw new ResourceConflictException("A tree species with that name already exists.");
        }
        var species = new TreeSpecies
        {
            Name = name,
            ScientificName = Clean(request.ScientificName),
            Description = Clean(request.Description),
            PhotoDataUrl = ImageDataUrlValidator.Validate(request.PhotoDataUrl, nameof(request.PhotoDataUrl))
        };
        db.TreeSpecies.Add(species);
        db.ActivityLog.Add(new ActivityLogEntry
        {
            Type = "species",
            Title = "Tree species added",
            Detail = species.ScientificName is null ? species.Name : $"{species.Name} · {species.ScientificName}",
            OccurredAt = DateTimeOffset.UtcNow
        });
        await db.SaveChangesAsync(cancellationToken);
        return ToResponse(species);
    }

    public async Task<TreeSpeciesResponse> UpdateAsync(
        int id,
        UpdateTreeSpeciesRequest request,
        CancellationToken cancellationToken)
    {
        var species = await db.TreeSpecies.SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new ResourceNotFoundException($"Tree species {id} was not found.");
        var name = request.Name.Trim();
        if (await db.TreeSpecies.AnyAsync(item => item.Id != id && item.Name == name, cancellationToken))
        {
            throw new ResourceConflictException("A tree species with that name already exists.");
        }
        species.Name = name;
        species.ScientificName = Clean(request.ScientificName);
        species.Description = Clean(request.Description);
        if (request.ClearPhoto)
        {
            species.PhotoDataUrl = null;
        }
        else if (request.PhotoDataUrl is not null)
        {
            species.PhotoDataUrl = ImageDataUrlValidator.Validate(request.PhotoDataUrl, nameof(request.PhotoDataUrl));
        }
        db.ActivityLog.Add(new ActivityLogEntry
        {
            Type = "species",
            Title = "Tree species updated",
            Detail = species.ScientificName is null ? species.Name : $"{species.Name} · {species.ScientificName}",
            OccurredAt = DateTimeOffset.UtcNow
        });
        await db.SaveChangesAsync(cancellationToken);
        return ToResponse(species);
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var species = await db.TreeSpecies
            .Include(item => item.PlantingActivities)
            .SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new ResourceNotFoundException($"Tree species {id} was not found.");
        if (species.PlantingActivities.Count > 0)
        {
            throw new ResourceConflictException("This species is used by planting activities and cannot be deleted.");
        }
        db.ActivityLog.Add(new ActivityLogEntry
        {
            Type = "delete",
            Title = "Tree species deleted",
            Detail = species.Name,
            OccurredAt = DateTimeOffset.UtcNow
        });
        db.TreeSpecies.Remove(species);
        await db.SaveChangesAsync(cancellationToken);
    }

    private static TreeSpeciesResponse ToResponse(TreeSpecies species) =>
        new(species.Id, species.Name, species.ScientificName, species.Description, species.PhotoDataUrl);

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
