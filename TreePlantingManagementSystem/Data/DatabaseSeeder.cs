using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using TreePlantingManagementSystem.Models;

namespace TreePlantingManagementSystem.Data;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(GreenByteDbContext db, CancellationToken cancellationToken)
    {
        if (!await db.AppUsers.AnyAsync(item => item.Email == "admin@greenbyte.local", cancellationToken))
        {
            var salt = RandomNumberGenerator.GetBytes(16);
            var hash = Rfc2898DeriveBytes.Pbkdf2("Admin@12345", salt, 100_000, HashAlgorithmName.SHA256, 32);
            db.AppUsers.Add(new AppUser
            {
                FullName = "GreenByte Administrator",
                Email = "admin@greenbyte.local",
                PasswordHash = $"PBKDF2|100000|{Convert.ToBase64String(salt)}|{Convert.ToBase64String(hash)}",
                Role = "Administrator",
                IsApproved = true,
                CreatedAt = DateTimeOffset.UtcNow,
                ApprovedAt = DateTimeOffset.UtcNow
            });
        }
        if (!await db.ProgramProfiles.AnyAsync(item => item.Id == 1, cancellationToken))
        {
            db.ProgramProfiles.Add(new ProgramProfile
            {
                Id = 1,
                ProgramName = "Community Reforestation Program",
                Lead = "Maria Santos",
                Municipality = "San Isidro",
                ReportingYear = DateTime.UtcNow.Year,
                ProgramGoal = 2000,
                UpdatedAt = DateTimeOffset.UtcNow
            });
        }

        if (!await db.TreeSpecies.AnyAsync(item => item.Name == "Narra", cancellationToken))
        {
            db.TreeSpecies.Add(new TreeSpecies { Name = "Narra", ScientificName = "Pterocarpus indicus", Description = "Native hardwood suited to lowland restoration and community planting." });
        }
        if (!await db.TreeSpecies.AnyAsync(item => item.Name == "Mahogany", cancellationToken))
        {
            db.TreeSpecies.Add(new TreeSpecies { Name = "Mahogany", ScientificName = "Swietenia macrophylla", Description = "Fast-growing shade tree used in managed reforestation areas." });
        }
        if (!await db.TreeSpecies.AnyAsync(item => item.Name == "Molave", cancellationToken))
        {
            db.TreeSpecies.Add(new TreeSpecies { Name = "Molave", ScientificName = "Vitex parviflora", Description = "Drought-tolerant native species for slopes and watershed recovery." });
        }
        if (!await db.PlantingLocations.AnyAsync(item => item.SiteName == "Riverside Reforestation", cancellationToken))
        {
            db.PlantingLocations.Add(new PlantingLocation
            {
                SiteName = "Riverside Reforestation",
                Barangay = "Barangay Cansuso",
                Municipality = "Cavinti",
                RegionCode = "0400000000",
                Region = "Region IV-A (CALABARZON)",
                ProvinceCode = "0403400000",
                Province = "Laguna",
                CityMunicipalityCode = "0403407000",
                BarangayCode = "0403407005",
                Latitude = 14.5995m,
                Longitude = 120.9842m
            });
        }
        if (!await db.PlantingLocations.AnyAsync(item => item.SiteName == "East Ridge Watershed", cancellationToken))
        {
            db.PlantingLocations.Add(new PlantingLocation
            {
                SiteName = "East Ridge Watershed",
                Barangay = "Barangay Sumucab",
                Municipality = "Cavinti",
                RegionCode = "0400000000",
                Region = "Region IV-A (CALABARZON)",
                ProvinceCode = "0403400000",
                Province = "Laguna",
                CityMunicipalityCode = "0403407000",
                BarangayCode = "0403407018",
                Latitude = 15.1450m,
                Longitude = 120.5887m
            });
        }
        if (!await db.PlantingLocations.AnyAsync(item => item.SiteName == "Community Greenbelt", cancellationToken))
        {
            db.PlantingLocations.Add(new PlantingLocation
            {
                SiteName = "Community Greenbelt",
                Barangay = "Barangay Deizmo",
                Municipality = "",
                Latitude = 13.6218m,
                Longitude = 123.1948m
            });
        }

        await db.SaveChangesAsync(cancellationToken);

        if (!await db.PlantingActivities.AnyAsync(cancellationToken))
        {
            var now = DateTimeOffset.UtcNow;
            var species = await db.TreeSpecies.OrderBy(item => item.Name).ToListAsync(cancellationToken);
            var locations = await db.PlantingLocations.OrderBy(item => item.SiteName).ToListAsync(cancellationToken);
            var narra = species.Single(item => item.Name == "Narra");
            var mahogany = species.Single(item => item.Name == "Mahogany");
            var molave = species.Single(item => item.Name == "Molave");
            var riverside = locations.Single(item => item.SiteName == "Riverside Reforestation");
            var eastRidge = locations.Single(item => item.SiteName == "East Ridge Watershed");
            var greenbelt = locations.Single(item => item.SiteName == "Community Greenbelt");
            db.PlantingActivities.AddRange(
                new PlantingActivity
                {
                    ActivityId = "GB-001", ActivityName = "Cansuso Community Reforestation",
                    PlantedOn = new DateOnly(2024, 6, 12), Year = 2024, Location = riverside, Participants = 30,
                    Notes = "Initial community planting day", CreatedAt = now, UpdatedAt = now,
                    Seedlings = { new PlantingActivitySpecies { TreeSpecies = narra, Quantity = 500 } },
                    MonitoringHistory = { new MonitoringRecord { Date = new DateOnly(2025, 6, 12), MonitoringYear = 2025, Surviving = 420, Dead = 80, Replaced = 0, Status = "Monitored", Remarks = "First annual survival count.", CreatedAt = now } }
                },
                new PlantingActivity
                {
                    ActivityId = "GB-002", ActivityName = "East Ridge Riverbank Restoration",
                    PlantedOn = new DateOnly(2024, 8, 4), Year = 2024, Location = eastRidge, Participants = 22,
                    Notes = "Riverbank rehabilitation", CreatedAt = now, UpdatedAt = now,
                    Seedlings = { new PlantingActivitySpecies { TreeSpecies = mahogany, Quantity = 280 } },
                    MonitoringHistory = { new MonitoringRecord { Date = new DateOnly(2025, 8, 4), MonitoringYear = 2025, Surviving = 225, Dead = 45, Replaced = 10, Status = "Needs Follow-up", Remarks = "Replacement seedlings requested.", CreatedAt = now } }
                },
                new PlantingActivity
                {
                    ActivityId = "GB-003", ActivityName = "Community Greenbelt Establishment",
                    PlantedOn = new DateOnly(2023, 6, 16), Year = 2023, Location = greenbelt, Participants = 18,
                    Notes = "Watershed restoration", CreatedAt = now, UpdatedAt = now,
                    Seedlings = { new PlantingActivitySpecies { TreeSpecies = molave, Quantity = 350 } },
                    MonitoringHistory = { new MonitoringRecord { Date = new DateOnly(2024, 6, 16), MonitoringYear = 2024, Surviving = 245, Dead = 95, Replaced = 10, Status = "Monitored", Remarks = "Steady growth after rainy season.", CreatedAt = now } }
                },
                new PlantingActivity
                {
                    ActivityId = "GB-004", ActivityName = "Cansuso School Grounds Planting",
                    PlantedOn = new DateOnly(2025, 3, 22), Year = 2025, Location = riverside, Participants = 35,
                    Notes = "School grounds and nearby trail", CreatedAt = now, UpdatedAt = now,
                    Seedlings = { new PlantingActivitySpecies { TreeSpecies = narra, Quantity = 420 } },
                    MonitoringHistory = { new MonitoringRecord { Date = new DateOnly(2025, 9, 22), MonitoringYear = 2025, Surviving = 390, Dead = 30, Replaced = 0, Status = "Monitored", Remarks = "Good establishment across the trail.", CreatedAt = now } }
                });
        }

        if (!await db.ActivityLog.AnyAsync(cancellationToken))
        {
            var now = DateTimeOffset.UtcNow;
            db.ActivityLog.AddRange(
                new ActivityLogEntry { Type = "monitoring", Title = "Survival monitoring recorded", Detail = "GB-003 · Community Greenbelt", OccurredAt = now.AddDays(-19) },
                new ActivityLogEntry { Type = "planting", Title = "Planting batch recorded", Detail = "420 Narra · Riverside Reforestation", OccurredAt = now.AddDays(-450) },
                new ActivityLogEntry { Type = "planting", Title = "Planting batch recorded", Detail = "280 Mahogany · East Ridge Watershed", OccurredAt = now.AddDays(-840) });
        }
        await db.SaveChangesAsync(cancellationToken);
    }
}
