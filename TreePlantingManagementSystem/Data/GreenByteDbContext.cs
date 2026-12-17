using Microsoft.EntityFrameworkCore;
using TreePlantingManagementSystem.Models;

namespace TreePlantingManagementSystem.Data;

public sealed class GreenByteDbContext(DbContextOptions<GreenByteDbContext> options) : DbContext(options)
{
    public DbSet<TreeSpecies> TreeSpecies => Set<TreeSpecies>();
    public DbSet<PlantingLocation> PlantingLocations => Set<PlantingLocation>();
    public DbSet<PlantingActivity> PlantingActivities => Set<PlantingActivity>();
    public DbSet<PlantingActivitySpecies> PlantingActivitySpecies => Set<PlantingActivitySpecies>();
    public DbSet<MonitoringRecord> MonitoringRecords => Set<MonitoringRecord>();
    public DbSet<ProgramProfile> ProgramProfiles => Set<ProgramProfile>();
    public DbSet<ActivityLogEntry> ActivityLog => Set<ActivityLogEntry>();
    public DbSet<AppUser> AppUsers => Set<AppUser>();
    public DbSet<ActivityParticipation> ActivityParticipations => Set<ActivityParticipation>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<TreeSpecies>(entity =>
        {
            entity.Property(item => item.Name).HasMaxLength(120).IsRequired();
            entity.Property(item => item.ScientificName).HasMaxLength(180);
            entity.Property(item => item.Description).HasMaxLength(2000);
            entity.Property(item => item.PhotoDataUrl).HasColumnType("nvarchar(max)");
            entity.HasIndex(item => item.Name).IsUnique();
        });

        modelBuilder.Entity<PlantingLocation>(entity =>
        {
            entity.Property(item => item.SiteName).HasMaxLength(180).IsRequired();
            entity.Property(item => item.Barangay).HasMaxLength(160).IsRequired();
            entity.Property(item => item.Municipality).HasMaxLength(160);
            entity.Property(item => item.RegionCode).HasMaxLength(20);
            entity.Property(item => item.Region).HasMaxLength(160);
            entity.Property(item => item.ProvinceCode).HasMaxLength(20);
            entity.Property(item => item.Province).HasMaxLength(160);
            entity.Property(item => item.CityMunicipalityCode).HasMaxLength(20);
            entity.Property(item => item.BarangayCode).HasMaxLength(20);
            entity.Property(item => item.Latitude).HasPrecision(9, 6);
            entity.Property(item => item.Longitude).HasPrecision(9, 6);
        });

        modelBuilder.Entity<PlantingActivity>(entity =>
        {
            entity.Property(item => item.ActivityId).HasMaxLength(40).IsRequired();
            entity.Property(item => item.ActivityName).HasMaxLength(200).IsRequired();
            entity.Property(item => item.Notes).HasMaxLength(4000);
            entity.HasIndex(item => item.ActivityId).IsUnique();
            entity.HasIndex(item => new { item.Year, item.LocationId });
            entity.HasOne(item => item.Location)
                .WithMany(item => item.PlantingActivities)
                .HasForeignKey(item => item.LocationId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PlantingActivitySpecies>(entity =>
        {
            entity.HasKey(item => new { item.PlantingActivityId, item.TreeSpeciesId });
            entity.Property(item => item.Quantity).IsRequired();
            entity.HasOne(item => item.PlantingActivity)
                .WithMany(item => item.Seedlings)
                .HasForeignKey(item => item.PlantingActivityId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.TreeSpecies)
                .WithMany(item => item.PlantingActivities)
                .HasForeignKey(item => item.TreeSpeciesId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<MonitoringRecord>(entity =>
        {
            entity.Property(item => item.Status).HasMaxLength(40).IsRequired();
            entity.Property(item => item.Remarks).HasMaxLength(4000);
            entity.Property(item => item.PhotoDataUrl).HasColumnType("nvarchar(max)");
            entity.HasIndex(item => new { item.PlantingActivityId, item.Date }).IsUnique();
            entity.HasOne(item => item.PlantingActivity)
                .WithMany(item => item.MonitoringHistory)
                .HasForeignKey(item => item.PlantingActivityId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ProgramProfile>(entity =>
        {
            entity.Property(item => item.Id).ValueGeneratedNever();
            entity.Property(item => item.ProgramName).HasMaxLength(180).IsRequired();
            entity.Property(item => item.Lead).HasMaxLength(160).IsRequired();
            entity.Property(item => item.Municipality).HasMaxLength(160).IsRequired();
        });

        modelBuilder.Entity<ActivityLogEntry>(entity =>
        {
            entity.Property(item => item.Type).HasMaxLength(30).IsRequired();
            entity.Property(item => item.Title).HasMaxLength(180).IsRequired();
            entity.Property(item => item.Detail).HasMaxLength(500).IsRequired();
            entity.HasIndex(item => item.OccurredAt);
        });

        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.Property(item => item.FullName).HasMaxLength(160).IsRequired();
            entity.Property(item => item.Email).HasMaxLength(254).IsRequired();
            entity.Property(item => item.PasswordHash).HasMaxLength(512).IsRequired();
            entity.Property(item => item.Role).HasMaxLength(20).IsRequired();
            entity.HasIndex(item => item.Email).IsUnique();
        });

        modelBuilder.Entity<ActivityParticipation>(entity =>
        {
            entity.HasIndex(item => new { item.UserId, item.PlantingActivityId }).IsUnique();
            entity.HasOne(item => item.User)
                .WithMany(item => item.Participations)
                .HasForeignKey(item => item.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.PlantingActivity)
                .WithMany()
                .HasForeignKey(item => item.PlantingActivityId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
