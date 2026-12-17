# GreenByte Tree Planting Management System

GreenByte is an ASP.NET Core 10 application with a static HTML/CSS/JavaScript
workspace and a SQL Server-backed REST API. Planting activities, locations,
species, inspection history, program settings, and recent activity are stored in
SQL Server; browser refreshes no longer discard changes.

## Backend architecture

- **HTTP API:** .NET 10 minimal APIs under `/api`, with request/response DTOs,
  validation, OpenAPI documentation, and RFC 7807 Problem Details errors.
- **Database:** Entity Framework Core 10 with the SQL Server provider. Schema
  changes are tracked as EF Core migrations.
- **Service layer:** API endpoint groups delegate data access and validation to
  scoped service interfaces and implementations.
- **Frontend:** `wwwroot/app.js` loads its initial state from the API and sends
  create, update, and delete operations to the same-origin backend.
- **Location directory:** The Philippine Statistics Authority PSGC snapshot
  remains a static bundled dataset for location-picker choices. Selected
  official codes and names are saved with each planting location.

### Data model

- `TreeSpecies`: common name, scientific name, and description.
- `PlantingLocations`: site, barangay/administrative codes, and optional GPS
  coordinates.
- `PlantingActivities`: unique activity ID, activity name, planting date and
  batch year, location, participant count, and notes.
- `PlantingActivitySpecies`: the species and planted quantity for each activity.
- `MonitoringRecords`: dated alive/dead/replaced counts and inspection notes.
  An activity can have many inspections, but only one inspection per date.
- Tree species and monitoring records may include validated JPEG, PNG, WebP, or
  GIF photos (up to 5 MB each), stored with their records.
- `ProgramProfiles`: program name, lead, municipality, reporting year, and tree
  planting goal.
- `ActivityLog`: persisted recent planting, location, species, and monitoring
  events.

Deleting a planting activity removes its species rows and monitoring history.
Deleting a location also removes activities at that location. A species in use
cannot be deleted. Unique database indexes protect activity IDs, species names,
and per-activity monitoring dates.

## SQL Server setup and run

The default connection string in `appsettings.json` uses Windows-authenticated
SQL Server LocalDB:

```text
Server=(localdb)\MSSQLLocalDB;Database=GreenByteDb;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true
```

Install the SQL Server Express LocalDB feature if it is not already available.
For SQL Server Express or another SQL Server instance, replace the
`ConnectionStrings:GreenByte` value with your instance name. For example:

```text
Server=localhost\SQLEXPRESS;Database=GreenByteDb;Trusted_Connection=True;TrustServerCertificate=True;Encrypt=True
```

For deployments that use SQL authentication, provide the connection string
through a secret store or the `ConnectionStrings__GreenByte` environment
variable; do not commit credentials.

The planting-location form uses cascading Region → Province → Municipality/City → Barangay dropdowns backed by a bundled PSGC snapshot, so the complete national list works offline. The directory contains 18 regions, 82 provinces, 1,642 cities/municipalities, and 42,010 barangays; it is derived from the PSA April 2026 PSGC masterlist via the [barangay dataset](https://github.com/bendlikeabamboo/barangay). See `wwwroot/data/PSGC-LICENSE.txt` for attribution and license details.

When adding or editing a planting location, choose coordinates by placing a pin on the map, entering them manually, or explicitly requesting the browser's current location. The browser asks for permission before sharing a location. Map tiles require an internet connection.

## Run in Visual Studio

1. Open `TreePlantingManagementSystem.csproj` in Visual Studio 2022 with the .NET 10 SDK installed.
2. Select the project as the startup project and run it with the `https` or `http` launch profile.
3. The application serves its frontend from `wwwroot`.

Or run from a terminal in this folder:

```powershell
dotnet restore
dotnet ef database update
dotnet run --launch-profile http
```

The application also applies pending EF migrations when it starts. On a new,
empty database it inserts the program profile and a small set of demonstration
species, locations, activities, monitoring records, and recent events. Remove or
replace `Data/DatabaseSeeder.cs` if a production database should not start with
demonstration data.

The HTTP profile serves the application at `http://localhost:5077`. If the
`dotnet ef` command is unavailable, install the matching tool:

```powershell
dotnet tool install --global dotnet-ef --version 10.0.0
```

## Accounts and volunteer access

The development seeder creates an administrator account:

```text
Email: admin@greenbyte.local
Password: Admin@12345
```

This is a demo bootstrap credential; replace it and configure a secure account
provisioning process before deploying the application. Public sign-up creates
volunteer accounts that remain pending until an administrator approves them in
Settings. Volunteers can view upcoming activities, locations, and tree species,
and join or leave future-dated activities. Their dashboard includes a personal
calendar of selected activities. Monitoring records, reports, and administrative
write operations are restricted to administrators.

The planting-location map includes activity-status filters for administrators.
Yearly planting batches are summarized in Reports. Administrators can add a
species photo or a field photo to each monitoring update; the full image is
shown without cropping.

Create future schema changes with `dotnet ef migrations add <MigrationName>`,
review the generated migration, then apply it using `dotnet ef database update`.

## API reference

With the application running, the OpenAPI document is available at
`http://localhost:5077/openapi/v1.json`. The companion
`TreePlantingManagementSystem.http` file contains sample requests.

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/health` | Application readiness |
| `GET` | `/api/dashboard` | Dashboard totals and recent activity |
| `GET` | `/api/activity?limit=8` | Recent persisted activity (limit 1–100) |
| `GET`, `POST` | `/api/planting-activities` | List or create activities |
| `GET`, `PUT`, `DELETE` | `/api/planting-activities/{id}` | Read, replace, or delete an activity |
| `GET`, `POST` | `/api/planting-locations` | List or create locations |
| `GET`, `PUT`, `DELETE` | `/api/planting-locations/{id}` | Read, replace, or delete a location |
| `GET`, `POST` | `/api/tree-species` | List or create species |
| `GET`, `PUT`, `DELETE` | `/api/tree-species/{id}` | Read, replace, or delete unused species |
| `GET`, `POST` | `/api/monitoring-records` | List inspections or record an inspection |
| `GET`, `PUT` | `/api/program-profile` | Read or update program settings |

Creation endpoints return `201 Created` with a `Location` header. Deletes return
`204 No Content`. Validation errors return `400`; missing resources return
`404`; duplicate or conflicting data returns `409`. Unexpected failures are
logged and returned as generic Problem Details without exposing internal
exception messages.

## Current limitations

Authentication currently uses local application accounts and cookie sessions;
there is no password-reset or email-verification flow. Before exposing the
application beyond a trusted environment, configure production-grade account
provisioning, HTTPS, secrets, and database settings.
