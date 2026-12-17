using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TreePlantingManagementSystem.Migrations
{
    /// <inheritdoc />
    public partial class InitialSqlServerSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ActivityLog",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Type = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Title = table.Column<string>(type: "nvarchar(180)", maxLength: 180, nullable: false),
                    Detail = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    OccurredAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ActivityLog", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "PlantingLocations",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SiteName = table.Column<string>(type: "nvarchar(180)", maxLength: 180, nullable: false),
                    Barangay = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: false),
                    Municipality = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: true),
                    RegionCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    Region = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: true),
                    ProvinceCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    Province = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: true),
                    CityMunicipalityCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    BarangayCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    Latitude = table.Column<decimal>(type: "decimal(9,6)", precision: 9, scale: 6, nullable: true),
                    Longitude = table.Column<decimal>(type: "decimal(9,6)", precision: 9, scale: 6, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PlantingLocations", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ProgramProfiles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false),
                    ProgramName = table.Column<string>(type: "nvarchar(180)", maxLength: 180, nullable: false),
                    Lead = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: false),
                    Municipality = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: false),
                    ReportingYear = table.Column<int>(type: "int", nullable: false),
                    ProgramGoal = table.Column<int>(type: "int", nullable: false),
                    UpdatedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProgramProfiles", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "TreeSpecies",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    ScientificName = table.Column<string>(type: "nvarchar(180)", maxLength: 180, nullable: true),
                    Description = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TreeSpecies", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "PlantingActivities",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ActivityId = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    ActivityName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    PlantedOn = table.Column<DateOnly>(type: "date", nullable: false),
                    Year = table.Column<int>(type: "int", nullable: false),
                    LocationId = table.Column<int>(type: "int", nullable: false),
                    Participants = table.Column<int>(type: "int", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: true),
                    CreatedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    UpdatedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PlantingActivities", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PlantingActivities_PlantingLocations_LocationId",
                        column: x => x.LocationId,
                        principalTable: "PlantingLocations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "MonitoringRecords",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PlantingActivityId = table.Column<int>(type: "int", nullable: false),
                    Date = table.Column<DateOnly>(type: "date", nullable: false),
                    MonitoringYear = table.Column<int>(type: "int", nullable: false),
                    Surviving = table.Column<int>(type: "int", nullable: false),
                    Dead = table.Column<int>(type: "int", nullable: false),
                    Replaced = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Remarks = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: true),
                    CreatedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MonitoringRecords", x => x.Id);
                    table.ForeignKey(
                        name: "FK_MonitoringRecords_PlantingActivities_PlantingActivityId",
                        column: x => x.PlantingActivityId,
                        principalTable: "PlantingActivities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PlantingActivitySpecies",
                columns: table => new
                {
                    PlantingActivityId = table.Column<int>(type: "int", nullable: false),
                    TreeSpeciesId = table.Column<int>(type: "int", nullable: false),
                    Quantity = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PlantingActivitySpecies", x => new { x.PlantingActivityId, x.TreeSpeciesId });
                    table.ForeignKey(
                        name: "FK_PlantingActivitySpecies_PlantingActivities_PlantingActivityId",
                        column: x => x.PlantingActivityId,
                        principalTable: "PlantingActivities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_PlantingActivitySpecies_TreeSpecies_TreeSpeciesId",
                        column: x => x.TreeSpeciesId,
                        principalTable: "TreeSpecies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ActivityLog_OccurredAt",
                table: "ActivityLog",
                column: "OccurredAt");

            migrationBuilder.CreateIndex(
                name: "IX_MonitoringRecords_PlantingActivityId_Date",
                table: "MonitoringRecords",
                columns: new[] { "PlantingActivityId", "Date" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PlantingActivities_ActivityId",
                table: "PlantingActivities",
                column: "ActivityId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PlantingActivities_LocationId",
                table: "PlantingActivities",
                column: "LocationId");

            migrationBuilder.CreateIndex(
                name: "IX_PlantingActivities_Year_LocationId",
                table: "PlantingActivities",
                columns: new[] { "Year", "LocationId" });

            migrationBuilder.CreateIndex(
                name: "IX_PlantingActivitySpecies_TreeSpeciesId",
                table: "PlantingActivitySpecies",
                column: "TreeSpeciesId");

            migrationBuilder.CreateIndex(
                name: "IX_TreeSpecies_Name",
                table: "TreeSpecies",
                column: "Name",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ActivityLog");

            migrationBuilder.DropTable(
                name: "MonitoringRecords");

            migrationBuilder.DropTable(
                name: "PlantingActivitySpecies");

            migrationBuilder.DropTable(
                name: "ProgramProfiles");

            migrationBuilder.DropTable(
                name: "PlantingActivities");

            migrationBuilder.DropTable(
                name: "TreeSpecies");

            migrationBuilder.DropTable(
                name: "PlantingLocations");
        }
    }
}
