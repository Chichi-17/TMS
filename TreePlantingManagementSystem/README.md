#  Tree Planting Management System

An initial ASP.NET Core-hosted interface prototype for presenting the modules and workflows of a tree planting management system. The UI uses HTML, CSS, and JavaScript with representative sample data; it is not connected to MySQL and does not persist changes.

## Project structure

```text
TreePlantingManagementSystem/
|-- Program.cs                 ASP.NET Core static-file host
|-- TreePlantingManagementSystem.csproj
|-- wwwroot/
|   |-- index.html              Dashboard and module views behind demo sign-in
|   |-- login-preview.html      Session-only demo sign-in screen
|   |-- styles.css              Responsive green interface theme
|   |-- app.js                  Sample data and prototype interactions
|   `-- data/
|       |-- psgc.json           Local Philippine location directory
|       `-- PSGC-LICENSE.txt    PSGC dataset attribution and license
`-- README.md
```

## Included prototype modules

- Dashboard KPIs, planting-year chart, location distribution with a leading-site spotlight, sample 2,000-tree goal tracker, and activity feed
- Demo sign-in gate before the dashboard; any valid email/password opens the sample app, and credentials are neither checked nor stored
- Planting records with sample add, edit, delete, and search interactions
- Planting locations with barangay details, a map preview, and a map/GPS coordinate picker
- Tree species catalog
- Planting-year batch summary
- Alive, dead, and replaced status counts with a sample status-update workflow
- Monitoring schedule and inspection-note preview
- Survival records and filtered report preview
- Settings screen

The dashboard uses seeded demonstration figures, including the 2024 Barangay Cansuso example of 500 Narra trees planted, 420 alive, and 80 dead. Its sample program goal and activity feed update when planting or inspection changes are made in the current browser session; they reset on refresh and are not shared across users. Year and location filters update the dashboard and report preview. Changes made in forms exist only in the current browser session and reset on refresh. The filtered summary can be downloaded as a PDF or as a CSV file that opens in Excel. The browser's download settings determine whether a save-location dialog appears or files go directly to the configured download folder.

The demo sign-in gate is a front-end presentation flow only. It does not provide authentication or protect application data; production access control requires server-side authentication and authorization.

The species catalog supports a primary tree photo and up to eight optional detail photos per species. Planting records can include a planting-day photo, and each monitoring update can include its own field photo; those images are visible in species profiles and planting activity history. Images must be JPEG, PNG, WebP, or GIF and no larger than 5 MB each. As with all other prototype edits, images are held only in browser memory and are lost on refresh. There is no upload endpoint, file storage, or database column in this prototype; durable shared photos require a backend and database/storage implementation.

The planting-location form uses cascading Region → Province → Municipality/City → Barangay dropdowns backed by a bundled PSGC snapshot, so the complete national list works offline. The directory contains 18 regions, 82 provinces, 1,642 cities/municipalities, and 42,010 barangays; it is derived from the PSA April 2026 PSGC masterlist via the [barangay dataset](https://github.com/bendlikeabamboo/barangay). See `wwwroot/data/PSGC-LICENSE.txt` for attribution and license details.

When adding or editing a planting location, choose coordinates by placing a pin on the map, entering them manually, or explicitly requesting the browser's current location. The browser asks for permission before sharing a location. Map tiles require an internet connection.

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

The prototype is arranged to evolve toward ASP.NET APIs backed by MySQL. A production schema can normalize users, tree species, planting locations, year batches, planting records, individual tree statuses, monitoring schedules, and monitoring records. Store photo storage keys/URLs with the species thumbnail, individual species detail photos, planting activity, and monitoring record; keep image bytes in file or object storage rather than putting them in relational rows. No schema, upload API, or database connection is included in this draft.
