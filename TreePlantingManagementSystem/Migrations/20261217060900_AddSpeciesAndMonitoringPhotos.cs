using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TreePlantingManagementSystem.Migrations
{
    /// <inheritdoc />
    public partial class AddSpeciesAndMonitoringPhotos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PhotoDataUrl",
                table: "TreeSpecies",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PhotoDataUrl",
                table: "MonitoringRecords",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PhotoDataUrl",
                table: "TreeSpecies");

            migrationBuilder.DropColumn(
                name: "PhotoDataUrl",
                table: "MonitoringRecords");
        }
    }
}
