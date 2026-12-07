#  Tree Planting Management System

An initial ASP.NET Core-hosted interface prototype for presenting the modules and workflows of a tree planting management system. The UI uses HTML, CSS, and JavaScript with representative sample data; it is not connected to MySQL and does not persist changes.

## Project structure

```text
TreePlantingManagementSystem/
|-- Program.cs                 ASP.NET Core static-file host
|-- TreePlantingManagementSystem.csproj
|-- wwwroot/
|   |-- index.html              Dashboard and module views
|   |-- styles.css              Responsive green interface theme
|   `-- app.js                  Sample data and prototype interactions
`-- README.md
```

## Included prototype modules

- Dashboard KPIs, planting-year chart, location distribution, and recent activity
- Planting records with sample add, edit, archive, and search interactions
- Planting locations with barangay details, coordinates, and a map preview
- Tree species catalog
- Planting-year batch summary
- Alive, dead, and replaced status counts with a sample status-update workflow
- Monitoring schedule and inspection-note preview
- Survival records and filtered report preview
- Settings screen

The dashboard uses sample demonstration figures, including the 2024 Barangay A example of 500 Narra trees planted, 420 alive, and 80 dead. Year and location filters update the dashboard and report preview. Changes made in forms are kept in browser memory only and reset on refresh. The filtered summary can be downloaded as a PDF or as a CSV file that opens in Excel. The browser's download settings determine whether a save-location dialog appears or files go directly to the configured download folder.

## Run in Visual Studio

1. Open `TreePlantingManagementSystem.csproj` in Visual Studio 2022 with the .NET 10 SDK installed.
2. Select the project as the startup project and run it with the `https` or `http` launch profile.
3. The application serves its frontend from `wwwroot`.

Or run from a terminal in this folder:

```powershell
dotnet run
```

The location map and web fonts load from external services and need an internet connection. The rest of the interface is served locally.

## Planned database direction

The prototype is arranged to evolve toward ASP.NET APIs backed by MySQL. A production schema can normalize users, tree species, planting locations, year batches, planting records, individual tree statuses, monitoring schedules, and monitoring records. No schema or database connection is included in this draft.
