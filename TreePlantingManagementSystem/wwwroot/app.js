const state = {
  records: [
    { id: 1, activityId: "GB-001", activityName: "Cansuso Community Reforestation", plantedOn: "2024-06-12", year: 2024, locationId: 1, speciesId: 1, quantity: 500, participants: 30, alive: 420, dead: 80, replaced: 0, monitoringStatus: "Monitored", notes: "Initial community planting day", monitoringHistory: [{ date: "2025-06-12", surviving: 420, dead: 80, replaced: 0, status: "Monitored", remarks: "First annual survival count." }] },
    { id: 2, activityId: "GB-002", activityName: "East Ridge Riverbank Restoration", plantedOn: "2024-08-04", year: 2024, locationId: 2, speciesId: 2, quantity: 280, participants: 22, alive: 225, dead: 45, replaced: 10, monitoringStatus: "Needs Follow-up", notes: "Riverbank rehabilitation", monitoringHistory: [{ date: "2025-08-04", surviving: 235, dead: 45, replaced: 10, status: "Needs Follow-up", remarks: "Replacement seedlings requested." }] },
    { id: 3, activityId: "GB-003", activityName: "Community Greenbelt Establishment", plantedOn: "2023-06-16", year: 2023, locationId: 3, speciesId: 3, quantity: 350, participants: 18, alive: 245, dead: 95, replaced: 10, monitoringStatus: "Monitored", notes: "Watershed restoration", monitoringHistory: [{ date: "2024-06-16", surviving: 255, dead: 95, replaced: 10, status: "Monitored", remarks: "Steady growth after rainy season." }] },
    { id: 4, activityId: "GB-004", activityName: "Cansuso School Grounds Planting", plantedOn: "2025-03-22", year: 2025, locationId: 1, speciesId: 1, quantity: 420, participants: 35, alive: 390, dead: 30, replaced: 0, monitoringStatus: "Monitored", notes: "School grounds and nearby trail", monitoringHistory: [{ date: "2025-09-22", surviving: 390, dead: 30, replaced: 0, status: "Monitored", remarks: "Good establishment across the trail." }] }
  ],
  locations: [
    { id: 1, siteName: "Riverside Reforestation", barangay: "Barangay Cansuso", municipality: "Cavinti", regionCode: "0400000000", region: "Region IV-A (CALABARZON)", provinceCode: "0403400000", province: "Laguna", cityMunicipalityCode: "0403407000", barangayCode: "0403407005", latitude: 14.5995, longitude: 120.9842 },
    { id: 2, siteName: "East Ridge Watershed", barangay: "Barangay Sumucab", municipality: "Cavinti", regionCode: "0400000000", region: "Region IV-A (CALABARZON)", provinceCode: "0403400000", province: "Laguna", cityMunicipalityCode: "0403407000", barangayCode: "0403407018", latitude: 15.1450, longitude: 120.5887 },
    { id: 3, siteName: "Community Greenbelt", barangay: "Barangay Deizmo", municipality: "", latitude: 13.6218, longitude: 123.1948 }
  ],
  species: [
    { id: 1, name: "Narra", scientificName: "Pterocarpus indicus", description: "Native hardwood suited to lowland restoration and community planting." },
    { id: 2, name: "Mahogany", scientificName: "Swietenia macrophylla", description: "Fast-growing shade tree used in managed reforestation areas." },
    { id: 3, name: "Molave", scientificName: "Vitex parviflora", description: "Drought-tolerant native species for slopes and watershed recovery." }
  ],
  programGoal: 2000,
  activity: [
    { type: "monitoring", title: "Survival monitoring recorded", detail: "GB-003 · Community Greenbelt", occurredAt: "2026-11-27T09:00:00" },
    { type: "planting", title: "Planting batch recorded", detail: "420 Narra · Riverside Reforestation", occurredAt: "2025-03-22T09:00:00" },
    { type: "planting", title: "Planting batch recorded", detail: "280 Mahogany · East Ridge Watershed", occurredAt: "2024-08-04T09:00:00" }
  ],
  filters: { year: "", locationId: "" },
  reportFilters: { type: "annual", year: "", locationId: "", speciesId: "", plantingDate: "", monitoringDate: "", monitoringYear: "", status: "" },
  mapFilters: { year: "", exactDate: "", locationId: "", category: "all" },
  recordSort: { key: "plantedOn", direction: "desc" },
  modal: null,
  dashboardMap: null,
  dashboardMarkers: null,
  map: null,
  markers: null,
  locationPickerMap: null,
  locationPickerMarker: null,
  nextId: 20,
  toastTimer: null
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const directLocalitiesCode = "__direct_localities__";
let psgcDirectory = null;
let psgcDirectoryPromise = null;

const speciesProfiles = {
  Narra: {
    characteristics: "A large deciduous tree; references report heights around 30–40 m and a broad crown. Species is native to Southeast Asia and the western Pacific, including the Philippines.",
    benefits: "Provides canopy and shade. As a legume, it can form nitrogen-fixing root associations.",
    importance: "Narra was declared the national tree of the Philippines.",
    uses: "Hardwood used for furniture, construction, carving, and ornamental planting; check local rules before any harvesting.",
    locations: "Native range includes the Philippines and nearby Southeast Asian and western Pacific regions.",
    environment: "The cited overview notes a preference for rainforest conditions. Confirm the planting site and stock with local forestry staff.",
    season: "The cited reference does not establish a planting season; follow local forestry and rainfall guidance.",
    growing: "A verified growing-period estimate was not found in the cited species overview; do not treat a project estimate as guaranteed.",
    maturity: "A verified time-to-maturity estimate was not found in the cited species overview; obtain a local forestry estimate.",
    lifespan: "A fixed lifespan estimate was not established in the cited overview.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Pterocarpus_indicus.jpg/250px-Pterocarpus_indicus.jpg",
    imageSource: "https://en.wikipedia.org/wiki/File:Pterocarpus_indicus.jpg",
    sources: [
      { label: "Species overview and cited references", url: "https://en.wikipedia.org/wiki/Pterocarpus_indicus" },
      { label: "Kew taxonomy search", url: "https://powo.science.kew.org/results?q=Pterocarpus%20indicus" }
    ]
  },
  Mahogany: {
    characteristics: "Big-leaf mahogany (Swietenia macrophylla) is a large hardwood tree; identify it by its scientific name because the common name is used for several species.",
    benefits: "Can provide canopy in managed planting sites; choose species with local biodiversity and reforestation goals in mind.",
    importance: "Native to the Americas and naturalized in the Philippines; it is not a Philippine native species.",
    uses: "Strong timber is used for furniture, musical instruments, ships, doors, and decorative work.",
    locations: "Its native range includes South America, Mexico, and Central America; it is also cultivated in plantations in parts of Asia.",
    environment: "Confirm local suitability, soil, and water requirements with forestry staff before planting.",
    season: "The cited reference does not establish a planting season; follow local forestry and rainfall guidance.",
    growing: "A verified growing-period estimate was not found in the cited species overview; site conditions and management matter.",
    maturity: "A verified time-to-maturity estimate was not found in the cited species overview; obtain a local forestry estimate.",
    lifespan: "A fixed lifespan estimate was not established in the cited overview.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Big-leaved_Mahogany.jpg/250px-Big-leaved_Mahogany.jpg",
    imageSource: "https://en.wikipedia.org/wiki/File:Big-leaved_Mahogany.jpg",
    sources: [
      { label: "Species overview and cited references", url: "https://en.wikipedia.org/wiki/Swietenia_macrophylla" },
      { label: "Kew taxonomy search", url: "https://powo.science.kew.org/results?q=Swietenia%20macrophylla" }
    ]
  },
  Molave: {
    characteristics: "Molave (Vitex parviflora) is a tree species in the Lamiaceae family and is native to the Philippines, Indonesia, and Malaysia.",
    benefits: "Can support native-species planting where local ecological guidance confirms it is suitable.",
    importance: "A Philippine native valued for its dense, durable wood; consult current conservation and harvesting rules.",
    uses: "Historically used for furniture, boats, utensils, and construction; cutting may be restricted by Philippine law.",
    locations: "Native to the Philippines and parts of Southeast Asia; use locally appropriate planting stock.",
    environment: "Site-specific soil and water needs require local forestry advice; the cited overview does not provide a planting prescription.",
    season: "The cited reference does not establish a planting season; follow local forestry and rainfall guidance.",
    growing: "A verified growing-period estimate was not found in the cited species overview.",
    maturity: "A verified time-to-maturity estimate was not found in the cited species overview; obtain a local forestry estimate.",
    lifespan: "A fixed lifespan estimate was not established in the cited overview.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Starr-091104-9126-Vitex_parviflora-flowers_and_leaves-Kahanu_Gardens_NTBG_Kaeleku_Hana-Maui_%2824895355111%29.jpg/250px-Starr-091104-9126-Vitex_parviflora-flowers_and_leaves-Kahanu_Gardens_NTBG_Kaeleku_Hana-Maui_%2824895355111%29.jpg",
    imageSource: "https://en.wikipedia.org/wiki/File:Starr-091104-9126-Vitex_parviflora-flowers_and_leaves-Kahanu_Gardens_NTBG_Kaeleku_Hana-Maui_(24895355111).jpg",
    sources: [
      { label: "USDA Plants Database", url: "https://plants.sc.egov.usda.gov/plant-profile/VIPA6" },
      { label: "IUCN Red List assessment", url: "https://www.iucnredlist.org/species/33339/67741355" },
      { label: "CABI species data", url: "https://www.cabi.org/isc/datasheet/56548" }
    ]
  }
};

function loadPsgcDirectory() {
  if (!psgcDirectoryPromise) {
    psgcDirectoryPromise = fetch("/data/psgc.json")
      .then(response => {
        if (!response.ok) throw new Error(`PSGC data request failed with status ${response.status}.`);
        return response.json();
      })
      .then(data => {
        if (!Array.isArray(data.regions) || !data.regions.length) throw new Error("PSGC data has no regions.");
        psgcDirectory = data;
        return data;
      })
      .catch(error => {
        psgcDirectoryPromise = null;
        throw error;
      });
  }
  return psgcDirectoryPromise;
}
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const number = value => new Intl.NumberFormat().format(Number(value || 0));
const speciesById = id => state.species.find(item => item.id === Number(id));
const locationById = id => state.locations.find(item => item.id === Number(id));
const hasCoordinates = location => location.latitude !== null && location.latitude !== undefined && location.latitude !== ""
  && location.longitude !== null && location.longitude !== undefined && location.longitude !== ""
  && Number.isFinite(Number(location.latitude)) && Number(location.latitude) >= -90 && Number(location.latitude) <= 90
  && Number.isFinite(Number(location.longitude)) && Number(location.longitude) >= -180 && Number(location.longitude) <= 180;
const seedlingsFor = record => Array.isArray(record.seedlings) && record.seedlings.length
  ? record.seedlings
  : record.speciesId
    ? [{ speciesId: Number(record.speciesId), quantity: Number(record.quantity) }]
    : [];
const latestMonitoring = record => (record.monitoringHistory || []).reduce((latest, item) => !latest || item.date > latest.date ? item : latest, null);
const monitoringYear = item => Number(item.monitoringYear || String(item.date || "").slice(0, 4));
const living = record => Number(latestMonitoring(record)?.surviving || 0);
const dead = record => Number(latestMonitoring(record)?.dead || 0);
const replaced = record => Number(latestMonitoring(record)?.replaced ?? record.replaced ?? 0);
const activitySpecies = record => seedlingsFor(record).map(item => speciesById(item.speciesId)?.name || "Deleted species").join(", ");
const activeRecords = () => state.records;

function addActivity(type, title, detail) {
  state.activity.unshift({ type, title, detail, occurredAt: new Date().toISOString() });
  state.activity = state.activity.slice(0, 8);
}

function showToast(message, error = false) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.toggle("error", error);
  toast.classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

function formatDate(value, options = { year: "numeric", month: "short", day: "numeric" }) {
  if (!value) return "—";
  return new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, options);
}

function filteredRecords(search = "") {
  const query = search.trim().toLowerCase();
  return activeRecords().filter(record => {
    const location = locationById(record.locationId);
    const species = activitySpecies(record);
    return (!state.filters.year || Number(record.year) === Number(state.filters.year))
      && (!state.filters.locationId || Number(record.locationId) === Number(state.filters.locationId))
      && (!query || `${record.activityId} ${record.activityName} ${location?.siteName} ${location?.barangay} ${species} ${record.year}`.toLowerCase().includes(query));
  });
}

function renderFilters() {
  const years = [...new Set(activeRecords().map(record => Number(record.year)))].sort((a, b) => b - a);
  const yearSelect = $("#filterYear");
  const locationSelect = $("#filterLocation");
  yearSelect.innerHTML = `<option value="">All years</option>${years.map(year => `<option value="${year}">${year}</option>`).join("")}`;
  locationSelect.innerHTML = `<option value="">All locations</option>${state.locations.map(item => `<option value="${item.id}">${escapeHtml(`${item.siteName} · ${item.barangay}`)}</option>`).join("")}`;
  yearSelect.value = state.filters.year;
  locationSelect.value = state.filters.locationId;
}

function renderDashboard() {
  updateDashboardGreeting();
  const records = filteredRecords();
  const totals = records.reduce((sum, record) => ({
    planted: sum.planted + Number(record.quantity), living: sum.living + living(record), dead: sum.dead + dead(record)
  }), { planted: 0, living: 0, dead: 0 });
  $("#totalPlanted").textContent = number(totals.planted);
  $("#totalLiving").textContent = number(totals.living);
  $("#totalDead").textContent = number(totals.dead);
  $("#totalLocations").textContent = number(new Set(records.map(record => record.locationId)).size);
  $("#totalActivities").textContent = number(records.length);
  $("#totalMonitored").textContent = number(records.filter(record => latestMonitoring(record)).length);

  const programPlanted = activeRecords().reduce((sum, record) => sum + Number(record.quantity), 0);
  const goalProgress = Math.min(100, programPlanted / state.programGoal * 100);
  const goalRemaining = Math.max(0, state.programGoal - programPlanted);
  $("#goalTarget").textContent = number(state.programGoal);
  $("#goalPlanted").textContent = number(programPlanted);
  $("#goalProgressPercent").textContent = `${goalProgress.toFixed(1)}%`;
  $("#goalProgressText").textContent = goalRemaining
    ? `${number(goalRemaining)} more trees to reach the sample goal.`
    : programPlanted === state.programGoal
      ? "Sample planting goal reached."
      : `${number(programPlanted - state.programGoal)} trees above the sample goal.`;
  $("#goalProgressFill").style.width = `${goalProgress}%`;
  $("#goalProgressBar").setAttribute("aria-valuenow", String(Math.min(programPlanted, state.programGoal)));
  $("#goalProgressBar").setAttribute("aria-valuetext", `${number(programPlanted)} trees planted of ${number(state.programGoal)} sample goal (${goalProgress.toFixed(1)}%).`);
  renderActivity();

  const years = [...new Set(records.map(record => Number(record.year)))].sort((a, b) => a - b);
  const yearData = years.map(year => records.filter(record => Number(record.year) === year).reduce((sum, record) => ({
    year, planted: sum.planted + Number(record.quantity), living: sum.living + living(record)
  }), { year, planted: 0, living: 0 }));
  const maxYear = Math.max(1, ...yearData.map(row => row.planted));
  const chartStep = Math.max(100, Math.ceil(maxYear / 4 / 100) * 100);
  const chartMax = chartStep * 4;
  $("#yearChartScale").innerHTML = yearData.length
    ? Array.from({ length: 5 }, (_, index) => `<span>${number((4 - index) * chartStep)}</span>`).join("")
    : "";
  $("#yearChart").innerHTML = yearData.length ? yearData.map(row => `<div class="year-bar-group" title="${row.year}: ${number(row.living)} living of ${number(row.planted)} planted · ${row.planted ? (row.living / row.planted * 100).toFixed(1) : "0.0"}% survival"><div class="year-bar" style="height:${Math.max(2, row.planted / chartMax * 100)}%"><span class="bar-value">${number(row.planted)}</span></div><div class="year-bar living" style="height:${Math.max(2, row.living / chartMax * 100)}%"></div><label>${row.year}</label></div>`).join("") : `<div class="empty-state">No records match these filters.</div>`;
  const rates = yearData.map(row => ({ ...row, rate: row.planted ? row.living / row.planted * 100 : 0 }));
  $("#survivalByYear").innerHTML = rates.length ? rates.map(row => `<div class="survival-year-row" title="${row.year}: ${number(row.living)} surviving of ${number(row.planted)} planted"><span>${row.year}</span><div class="survival-year-track"><i style="width:${row.rate}%"></i></div><strong>${row.rate.toFixed(1)}%</strong></div>`).join("") : `<div class="empty-state">No records match these filters.</div>`;
  const speciesTotals = new Map();
  for (const record of records) {
    for (const seedling of seedlingsFor(record)) {
      const species = speciesById(seedling.speciesId);
      if (species) speciesTotals.set(species.name, (speciesTotals.get(species.name) || 0) + Number(seedling.quantity));
    }
  }
  const speciesRows = [...speciesTotals].sort((a, b) => b[1] - a[1]);
  const maxSpecies = Math.max(1, ...speciesRows.map(([, quantity]) => quantity));
  $("#speciesDistribution").innerHTML = speciesRows.length ? speciesRows.map(([name, quantity]) => `<div class="species-distribution-row"><span>${escapeHtml(name)}</span><div class="species-distribution-track"><i style="width:${quantity / maxSpecies * 100}%"></i></div><strong>${number(quantity)}</strong></div>`).join("") : `<div class="empty-state">No species totals match these filters.</div>`;

  const locationData = state.locations.map(location => {
    const siteRecords = records.filter(record => Number(record.locationId) === location.id);
    return {
      location,
      planted: siteRecords.reduce((total, record) => total + Number(record.quantity), 0),
      living: siteRecords.reduce((total, record) => total + living(record), 0)
    };
  }).sort((a, b) => b.planted - a.planted).slice(0, 5);
  const maxLocation = Math.max(1, ...locationData.map(item => item.planted));
  $("#locationBars").innerHTML = locationData.length ? locationData.map(item => `<div class="location-row"><span class="location-name" title="${escapeHtml(item.location.siteName)}">${escapeHtml(item.location.siteName)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(item.planted ? 3 : 0, item.planted / maxLocation * 100)}%"></div></div><span class="location-count">${number(item.planted)}</span></div>`).join("") : `<div class="empty-state">No location data.</div>`;
  const leadingSite = locationData.find(item => item.planted > 0);
  $("#locationSpotlight").innerHTML = leadingSite
    ? `<span class="location-spotlight-icon" aria-hidden="true"><svg><use href="#i-pin"/></svg></span><span class="location-spotlight-copy"><small>LEADING SITE</small><strong>${escapeHtml(leadingSite.location.siteName)}</strong><span>${escapeHtml(leadingSite.location.barangay)}</span></span><span class="location-spotlight-stat"><strong>${number(leadingSite.planted)}</strong><small>planted</small></span><span class="location-spotlight-survival">${leadingSite.planted ? (leadingSite.living / leadingSite.planted * 100).toFixed(1) : "0.0"}% living</span>`
    : `<div class="location-spotlight-empty"><svg aria-hidden="true"><use href="#i-sprout"/></svg><span>No site activity matches these filters.</span></div>`;
  const latestNote = records.map(record => ({ record, monitoring: latestMonitoring(record) }))
    .filter(item => item.monitoring)
    .sort((a, b) => b.monitoring.date.localeCompare(a.monitoring.date))[0];
  $("#dashboardNoteTitle").textContent = latestNote ? `${latestNote.record.activityId} · ${latestNote.record.activityName}` : "No monitoring yet";
  $("#dashboardNoteText").textContent = latestNote?.monitoring.remarks || "Monitoring observations will appear here after the first update.";
  $("#dashboardNoteMeta").textContent = latestNote
    ? `${formatDate(latestNote.monitoring.date)} · ${locationById(latestNote.record.locationId)?.siteName || "Deleted site"}`
    : "";
  const recent = [...records].sort((a, b) => b.plantedOn.localeCompare(a.plantedOn)).slice(0, 6);
  $("#recentRows").innerHTML = recent.length ? recent.map(record => {
    const latest = latestMonitoring(record);
    const location = locationById(record.locationId);
    const currentStatus = latest?.status || "Not Yet Monitored";
    return `<tr><td><strong>${escapeHtml(record.activityId)}</strong></td><td>${escapeHtml(record.activityName)}</td><td>${escapeHtml(location?.siteName || "Deleted site")}</td><td>${formatDate(record.plantedOn)}</td><td>${latest ? formatDate(latest.date) : "Not monitored"}</td><td>${record.year}</td><td>${number(record.quantity)} · ${escapeHtml(activitySpecies(record))}</td><td><span class="status-tag">${escapeHtml(currentStatus)}</span></td></tr>`;
  }).join("") : `<tr><td colspan="8" class="empty-cell">No planting activities match the selected filters.</td></tr>`;
  renderDashboardMap(records);
}

function updateDashboardGreeting() {
  const hour = new Date().getHours();
  const greeting = hour >= 18 || hour < 5
    ? "Good evening."
    : hour >= 12 ? "Good afternoon." : "Good morning.";
  $("#dashboardGreeting").textContent = greeting;
}

function activityMapPopup(record, location, includeLocation = false) {
  const latest = latestMonitoring(record);
  const survival = record.quantity ? living(record) / record.quantity * 100 : 0;
  const locationDetails = includeLocation
    ? `<div><small>LOCATION</small><strong>${escapeHtml(`${location.siteName}, ${location.barangay}`)}</strong></div>`
    : "";
  const monitoringDetails = latest
    ? `<div class="activity-popup-current"><small>LATEST MONITORING · ${formatDate(latest.date)}</small><p>${number(living(record))} alive · ${number(dead(record))} dead · ${number(replaced(record))} replaced · ${survival.toFixed(1)}% survival</p>${latest.remarks ? `<span>${escapeHtml(latest.remarks)}</span>` : ""}</div>`
    : `<div class="activity-popup-current"><small>MONITORING</small><p>No monitoring updates recorded yet.</p></div>`;
  return `<article class="activity-popup-card"><div class="activity-popup-card-heading"><div><small>${escapeHtml(record.activityId)}</small><strong>${escapeHtml(record.activityName || location.siteName)}</strong></div><span class="activity-popup-status">${escapeHtml(latest?.status || "Not Yet Monitored")}</span></div><div class="activity-popup-grid">${locationDetails}<div><small>PLANTING DATE</small><strong>${formatDate(record.plantedOn)} · ${record.year} batch</strong></div><div><small>SEEDLINGS &amp; SPECIES</small><strong>${number(record.quantity)} · ${escapeHtml(activitySpecies(record))}</strong></div><div><small>PARTICIPANTS</small><strong>${number(record.participants || 0)}</strong></div></div>${monitoringDetails}<button type="button" class="activity-popup-button" data-view-monitoring-history="${record.id}">View monitoring history <span aria-hidden="true">→</span></button></article>`;
}

function renderDashboardMap(records = filteredRecords()) {
  const element = $("#dashboardMap");
  if (!element || !window.L) return;
  const sites = [...new Map(records
    .map(record => ({ record, location: locationById(record.locationId) }))
    .filter(item => hasCoordinates(item.location))
    .map(item => [item.location.id, item])).values()];
  if (!state.dashboardMap) {
    state.dashboardMap = L.map(element, { scrollWheelZoom: false }).setView([14.2, 121.4], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(state.dashboardMap);
    state.dashboardMarkers = L.featureGroup().addTo(state.dashboardMap);
  }
  state.dashboardMarkers.clearLayers();
  for (const { location } of sites) {
    const activities = records.filter(record => Number(record.locationId) === Number(location.id));
    const activityCards = activities.map(record => activityMapPopup(record, location)).join("");
    const marker = L.marker([Number(location.latitude), Number(location.longitude)]);
    marker.bindPopup(`<div class="activity-popup"><header class="activity-popup-site"><strong>${escapeHtml(location.siteName)}</strong><span>${escapeHtml(location.barangay)}</span></header>${activityCards}</div>`, { maxWidth: 390, minWidth: 250 });
    state.dashboardMarkers.addLayer(marker);
  }
  if (sites.length) state.dashboardMap.fitBounds(state.dashboardMarkers.getBounds().pad(.18), { maxZoom: 12 });
  setTimeout(() => state.dashboardMap?.invalidateSize(), 60);
}

function renderActivity() {
  const icons = {
    planting: "i-sprout",
    monitoring: "i-chart",
    location: "i-pin",
    species: "i-tree",
    status: "i-chart",
    delete: "i-trash"
  };
  const entries = state.activity.slice(0, 4);
  $("#activityFeed").innerHTML = entries.length ? entries.map(entry => {
    const elapsed = Math.max(0, Date.now() - new Date(entry.occurredAt).getTime());
    const timeLabel = elapsed < 60000
      ? "Just now"
      : elapsed < 3600000
        ? `${Math.floor(elapsed / 60000)}m ago`
        : elapsed < 86400000
          ? `${Math.floor(elapsed / 3600000)}h ago`
          : formatDate(entry.occurredAt, { month: "short", day: "numeric", year: "numeric" });
    return `<li class="activity-item"><span class="activity-icon ${escapeHtml(entry.type)}"><svg aria-hidden="true"><use href="#${icons[entry.type] || "i-leaf"}"/></svg></span><div class="activity-copy"><strong>${escapeHtml(entry.title)}</strong><p>${escapeHtml(entry.detail)}</p></div><time datetime="${escapeHtml(entry.occurredAt)}">${timeLabel}</time></li>`;
  }).join("") : `<li class="activity-empty"><svg aria-hidden="true"><use href="#i-sprout"/></svg><span>Activity from this session will appear here.</span></li>`;
}

function trackSavedActivity(kind, item, value) {
  if (kind === "record") {
    const record = item || state.records[state.records.length - 1];
    const location = locationById(record.locationId);
    addActivity("planting", `Planting activity ${item ? "updated" : "added"}`, `${record.activityId} · ${number(record.quantity)} seedlings · ${location?.siteName || "Deleted site"}`);
  } else if (kind === "location") {
    addActivity("location", `Planting location ${item ? "updated" : "added"}`, `${value.siteName} · ${value.barangay}`);
  } else if (kind === "species") {
    addActivity("species", `Tree species ${item ? "updated" : "added"}`, value.scientificName ? `${value.name} · ${value.scientificName}` : value.name);
  } else if (kind === "monitoring") {
    const record = state.records.find(row => row.id === Number(value.recordId));
    const location = record && locationById(record.locationId);
    addActivity("monitoring", "Monitoring update recorded", `${record?.activityId || "Activity"} · ${location?.siteName || "Location unavailable"} · ${formatDate(value.monitoringDate)} · ${number(value.surviving)} alive, ${number(value.dead)} dead, ${number(value.replaced)} replaced this visit · ${value.status}`);
  }
}

function renderRecords() {
  const search = $("#recordSearch")?.value || "";
  const sortValues = {
    activityId: record => record.activityId,
    plantedOn: record => record.plantedOn,
    species: record => activitySpecies(record),
    location: record => {
      const location = locationById(record.locationId);
      return `${location?.siteName || "Deleted site"}, ${location?.barangay || ""}`;
    },
    year: record => Number(record.year),
    quantity: record => Number(record.quantity),
    dead: record => dead(record)
  };
  const valueFor = sortValues[state.recordSort.key] || sortValues.plantedOn;
  const direction = state.recordSort.direction === "asc" ? 1 : -1;
  const rows = filteredRecords(search).sort((a, b) => {
    const left = valueFor(a);
    const right = valueFor(b);
    const comparison = typeof left === "number" && typeof right === "number"
      ? left - right
      : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: "base" });
    return comparison * direction || b.plantedOn.localeCompare(a.plantedOn);
  });
  $("#recordSort").value = state.recordSort.key;
  $$("[data-sort-header]").forEach(header => {
    const active = header.dataset.sortHeader === state.recordSort.key;
    header.setAttribute("aria-sort", active ? (direction === 1 ? "ascending" : "descending") : "none");
    const button = $("button", header);
    button.querySelector("span").textContent = active ? (direction === 1 ? "↑" : "↓") : "↕";
    button.setAttribute("aria-label", `Sort by ${button.firstChild.textContent.trim()}, ${active ? (direction === 1 ? "ascending" : "descending") : "not sorted"}`);
  });
  $("#recordSummary").textContent = `${rows.length} visible planting activit${rows.length === 1 ? "y" : "ies"} · session demo data`;
  $("#recordRows").innerHTML = rows.length ? rows.map(record => {
    const species = activitySpecies(record);
    const location = locationById(record.locationId);
    const latest = latestMonitoring(record);
    return `<tr><td>${escapeHtml(record.activityId)}</td><td>${escapeHtml(record.activityName)}</td><td>${escapeHtml(`${location?.siteName || "Deleted site"}, ${location?.barangay || ""}`)}</td><td>${formatDate(record.plantedOn)}</td><td>${record.year}</td><td>${number(record.participants)}</td><td>${number(record.quantity)}</td><td>${escapeHtml(species)}</td><td><span class="status-tag">${escapeHtml(latest?.status || "Not Yet Monitored")}</span></td><td>${latest ? formatDate(latest.date) : "—"}</td><td class="record-actions-cell"><div class="row-actions"><button class="mini-button" title="View monitoring history" aria-label="View ${escapeHtml(record.activityId)} details and monitoring history" data-view-record="${record.id}">View</button><button class="mini-button" title="Edit activity" aria-label="Edit ${escapeHtml(record.activityId)} activity" data-edit-record="${record.id}"><svg><use href="#i-edit"/></svg></button></div></td></tr>`;
  }).join("") : `<tr><td colspan="11" class="empty-cell">No matching activities.</td></tr>`;
}

function yearSummary(records = activeRecords()) {
  const years = [...new Set(records.map(record => Number(record.year)))].sort((a, b) => b - a);
  return years.map(year => {
    const group = records.filter(record => Number(record.year) === year);
    return group.reduce((sum, record) => ({
      year, entries: sum.entries + 1, planted: sum.planted + Number(record.quantity), living: sum.living + living(record),
      dead: sum.dead + dead(record), replaced: sum.replaced + replaced(record)
    }), { year, entries: 0, planted: 0, living: 0, dead: 0, replaced: 0 });
  });
}

function renderBatches() {
  const rows = yearSummary();
  const totals = rows.reduce((sum, row) => ({ planted: sum.planted + row.planted, living: sum.living + row.living, dead: sum.dead + row.dead }), { planted: 0, living: 0, dead: 0 });
  $("#batchKpis").innerHTML = `<article class="kpi-card"><div class="kpi-top"><span>Year batches</span><span class="kpi-icon icon-light"><svg><use href="#i-calendar"/></svg></span></div><strong>${rows.length}</strong><div class="kpi-foot">Planting years represented</div></article><article class="kpi-card"><div class="kpi-top"><span>Trees planted</span><span class="kpi-icon icon-light"><svg><use href="#i-leaf"/></svg></span></div><strong>${number(totals.planted)}</strong><div class="kpi-foot">Across all year batches</div></article><article class="kpi-card"><div class="kpi-top"><span>Living trees</span><span class="kpi-icon icon-light"><svg><use href="#i-sprout"/></svg></span></div><strong>${number(totals.living)}</strong><div class="kpi-foot">${totals.planted ? (totals.living / totals.planted * 100).toFixed(1) : "0.0"}% program survival</div></article>`;
  $("#batchRows").innerHTML = rows.map(row => `<tr><td><strong>${row.year}</strong></td><td>${row.entries}</td><td>${number(row.planted)}</td><td>${number(row.living)}</td><td>${number(row.dead)}</td><td>${number(row.replaced)}</td><td>${row.planted ? (row.living / row.planted * 100).toFixed(1) : "0.0"}%</td></tr>`).join("");
}

function renderLocations() {
  const locations = state.locations;
  const records = mapFilteredRecords();
  $("#siteCountLabel").textContent = `${records.length} planting activit${records.length === 1 ? "y" : "ies"} matching filters`;
  $("#siteList").innerHTML = records.map(record => {
    const location = locationById(record.locationId);
    const species = activitySpecies(record);
    const survival = record.quantity ? living(record) / record.quantity * 100 : 0;
    return `<article class="site-item"><span class="site-pin" aria-hidden="true"><svg><use href="#i-pin"/></svg></span><span class="site-details"><strong>${escapeHtml(record.activityId)} · ${escapeHtml(record.activityName || location?.siteName || "Planting activity")}</strong><small>${escapeHtml(location?.siteName || "Deleted site")} · ${formatDate(record.plantedOn)} · ${escapeHtml(species)}</small></span><div class="site-item-meta"><span class="site-trees"><strong>${number(record.quantity)}</strong> trees</span><span class="site-survival">${survival.toFixed(1)}% living</span><button class="activity-view-button" type="button" aria-label="View ${escapeHtml(record.activityId)} activity details" data-view-record="${record.id}">Details <span aria-hidden="true">→</span></button></div></article>`;
  }).join("") || `<div class="empty-state">No planting activities match these filters.</div>`;
  const yearSelect = $("#mapYearFilter");
  if (yearSelect && !yearSelect.dataset.ready) {
    yearSelect.innerHTML = `<option value="">All years</option>${[...new Set(activeRecords().map(record => record.year))].sort((a, b) => b - a).map(year => `<option value="${year}">${year}</option>`).join("")}`;
    yearSelect.dataset.ready = "true";
  }
  const locationSelect = $("#mapLocationFilter");
  if (locationSelect && !locationSelect.dataset.ready) {
    locationSelect.innerHTML = `<option value="">All locations</option>${locations.map(location => `<option value="${location.id}">${escapeHtml(location.siteName)}</option>`).join("")}`;
    locationSelect.dataset.ready = "true";
  }
  if (yearSelect) yearSelect.value = state.mapFilters.year;
  if (locationSelect) locationSelect.value = state.mapFilters.locationId;
  const categoryRecords = activeRecords().filter(record => {
    if (state.mapFilters.year && Number(record.year) !== Number(state.mapFilters.year)) return false;
    if (state.mapFilters.exactDate && record.plantedOn !== state.mapFilters.exactDate) return false;
    if (state.mapFilters.locationId && Number(record.locationId) !== Number(state.mapFilters.locationId)) return false;
    return true;
  });
  const categoryCounts = {
    all: categoryRecords.length,
    monitored: categoryRecords.filter(record => mapActivityCategory(record) === "monitored").length,
    "needs-attention": categoryRecords.filter(record => mapActivityCategory(record) === "needs-attention").length
  };
  $$(".map-category-button").forEach(button => {
    const category = button.dataset.mapCategory;
    button.classList.toggle("active", state.mapFilters.category === category);
    button.setAttribute("aria-pressed", String(state.mapFilters.category === category));
    button.querySelector("[data-category-count]").textContent = number(categoryCounts[category]);
  });
  renderMap();
}

function mapActivityCategory(record) {
  const status = (latestMonitoring(record)?.status || record.monitoringStatus || "").toLowerCase();
  return status === "monitored" ? "monitored" : "needs-attention";
}

function mapFilteredRecords() {
  const filters = state.mapFilters;
  return activeRecords().filter(record => {
    if (filters.year && Number(record.year) !== Number(filters.year)) return false;
    if (filters.exactDate && record.plantedOn !== filters.exactDate) return false;
    if (filters.locationId && Number(record.locationId) !== Number(filters.locationId)) return false;
    if (filters.category !== "all" && mapActivityCategory(record) !== filters.category) return false;
    return true;
  });
}

function renderMap() {
  const element = $("#siteMap");
  if (!window.L) {
    element.innerHTML = `<div class="map-placeholder">Map preview needs an internet connection. Coordinates remain available in the site list.</div>`;
    return;
  }
  const records = mapFilteredRecords().filter(record => hasCoordinates(locationById(record.locationId)));
  if (!records.length) {
    if (state.map) {
      state.map.remove();
      state.map = null;
      state.markers = null;
    }
    element.innerHTML = `<div class="map-placeholder">No planting activities match these map filters or have coordinates.</div>`;
    return;
  }
  if (!state.map) {
    element.innerHTML = "";
    state.map = L.map(element, { scrollWheelZoom: false }).setView([14.2, 121.4], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "&copy; OpenStreetMap contributors" }).addTo(state.map);
    state.markers = L.featureGroup().addTo(state.map);
  }
  state.markers.clearLayers();
  const sites = [...new Map(records
    .map(record => locationById(record.locationId))
    .filter(site => site && hasCoordinates(site))
    .map(site => [site.id, site])).values()];
  for (const site of sites) {
    const activities = records.filter(record => Number(record.locationId) === Number(site.id));
    const activityCards = activities.map(record => activityMapPopup(record, site)).join("");
    const marker = L.marker([Number(site.latitude), Number(site.longitude)]);
    marker.bindPopup(`<div class="activity-popup"><header class="activity-popup-site"><strong>${escapeHtml(site.siteName)}</strong><span>${escapeHtml(site.barangay)}</span></header>${activityCards}</div>`, { maxWidth: 390, minWidth: 250 });
    state.markers.addLayer(marker);
  }
  if (!state.map.hasLayer(state.markers)) state.markers.addTo(state.map);
  if (records.length) {
    const bounds = L.featureGroup(records.map(record => {
      const site = locationById(record.locationId);
      return L.marker([Number(site.latitude), Number(site.longitude)]);
    })).getBounds();
    state.map.fitBounds(bounds.pad(.18), { maxZoom: 12 });
  }
  setTimeout(() => state.map.invalidateSize(), 60);
}

function closeLocationPickerMap() {
  if (state.locationPickerMap) state.locationPickerMap.remove();
  state.locationPickerMap = null;
  state.locationPickerMarker = null;
}

function showLocationPickerStatus(message, error = false) {
  const status = $("#locationPickerStatus");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("error", error);
}

function setLocationPickerCoordinates(latitude, longitude, centerMap = true) {
  const latitudeField = $('#modalFields [name="latitude"]');
  const longitudeField = $('#modalFields [name="longitude"]');
  if (!latitudeField || !longitudeField) return;

  latitudeField.value = latitude.toFixed(6);
  longitudeField.value = longitude.toFixed(6);
  if (state.locationPickerMap) {
    const coordinates = [latitude, longitude];
    if (!state.locationPickerMarker) state.locationPickerMarker = L.marker(coordinates).addTo(state.locationPickerMap);
    else state.locationPickerMarker.setLatLng(coordinates);
    if (centerMap) state.locationPickerMap.setView(coordinates, Math.max(state.locationPickerMap.getZoom(), 14));
  }
  showLocationPickerStatus(`Selected coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}.`);
}

function updateLocationPickerFromInputs() {
  const latitude = $('#modalFields [name="latitude"]')?.value.trim();
  const longitude = $('#modalFields [name="longitude"]')?.value.trim();
  if (!latitude && !longitude) {
    state.locationPickerMarker?.remove();
    state.locationPickerMarker = null;
    showLocationPickerStatus("Click the map to place a pin, use your location, or enter both coordinates.");
    return;
  }
  if (!latitude || !longitude || !hasCoordinates({ latitude, longitude })) {
    state.locationPickerMarker?.remove();
    state.locationPickerMarker = null;
    showLocationPickerStatus("Enter a valid latitude and longitude, or choose a point on the map.", true);
    return;
  }
  setLocationPickerCoordinates(Number(latitude), Number(longitude));
}

function initializeLocationPicker(item) {
  const mapElement = $("#locationPickerMap");
  if (!window.L) {
    mapElement.hidden = true;
    showLocationPickerStatus("The map needs an internet connection. You can still enter coordinates or use your location.");
    return;
  }

  const hasSavedCoordinates = hasCoordinates(item || {});
  const center = hasSavedCoordinates
    ? [Number(item.latitude), Number(item.longitude)]
    : state.map ? state.map.getCenter() : [14.2, 121.4];
  const zoom = hasSavedCoordinates ? 14 : state.map ? state.map.getZoom() : 6;

  state.locationPickerMap = L.map(mapElement, { scrollWheelZoom: false }).setView(center, zoom);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(state.locationPickerMap);

  if (hasSavedCoordinates) {
    state.locationPickerMarker = L.marker(center).addTo(state.locationPickerMap);
    showLocationPickerStatus(`Selected coordinates: ${Number(item.latitude).toFixed(6)}, ${Number(item.longitude).toFixed(6)}.`);
  }
  state.locationPickerMap.on("click", event => setLocationPickerCoordinates(event.latlng.lat, event.latlng.lng));
  setTimeout(() => {
    if (state.locationPickerMap) state.locationPickerMap.invalidateSize();
  }, 60);
}

function useCurrentLocation() {
  const button = $("#useCurrentLocation");
  const requestedModal = state.modal;
  if (!navigator.geolocation) {
    showLocationPickerStatus("Location access is unavailable in this browser. Choose a map pin or enter coordinates.", true);
    return;
  }

  button.disabled = true;
  button.textContent = "Finding location...";
  showLocationPickerStatus("Requesting your location. Your browser may ask for permission.");

  navigator.geolocation.getCurrentPosition(position => {
    if (state.modal !== requestedModal) return;
    button.disabled = false;
    button.textContent = "Use my location";
    setLocationPickerCoordinates(position.coords.latitude, position.coords.longitude);
  }, error => {
    if (state.modal !== requestedModal) return;
    button.disabled = false;
    button.textContent = "Use my location";
    const message = error.code === 1
      ? "Location permission was denied. Choose a map pin or enter coordinates instead."
      : error.code === 3
        ? "Location lookup timed out. Try again or choose a map pin."
        : "Your location couldn't be determined. Choose a map pin or enter coordinates instead.";
    showLocationPickerStatus(message, true);
  }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
}

function renderSpecies() {
  $("#speciesGrid").innerHTML = state.species.map(item => {
    const planted = activeRecords().reduce((sum, record) => sum + seedlingsFor(record)
      .filter(seedling => Number(seedling.speciesId) === item.id)
      .reduce((speciesTotal, seedling) => speciesTotal + Number(seedling.quantity), 0), 0);
    const profile = speciesProfiles[item.name];
    const image = item.primaryPhoto || profile?.image;
    return `<article class="species-card">${image
      ? `<div class="species-card-image"><img src="${escapeHtml(image)}" alt="${escapeHtml(item.name)} tree" loading="lazy"></div>`
      : `<div class="species-card-image species-card-image-empty"><svg aria-hidden="true"><use href="#i-tree"/></svg><span>Photo not added</span></div>`}<div class="species-card-top"><span class="species-icon"><svg><use href="#i-tree"/></svg></span><div class="row-actions"><button class="mini-button" title="Edit species" aria-label="Edit species" data-edit-species="${item.id}"><svg><use href="#i-edit"/></svg></button><button class="mini-button danger" title="Delete species" aria-label="Delete species" data-delete-species="${item.id}"><svg><use href="#i-trash"/></svg></button></div></div><h2>${escapeHtml(item.name)}</h2><em>${escapeHtml(item.scientificName || "Scientific name not added")}</em><p>${escapeHtml(item.description || "No description provided.")}</p><div class="species-meta"><span>In planting records</span><strong>${number(planted)} trees</strong></div><button class="button button-outline species-profile-button" type="button" data-view-species="${item.id}">View Full Specs</button></article>`;
  }).join("") || `<article class="panel empty-state">No species in the catalog.</article>`;
}

function updateSeedlingSpeciesPreviews() {
  $$(".seedling-entry", $("#seedlingRows")).forEach(row => {
    const species = speciesById($('[name="seedlingSpecies"]', row).value);
    const preview = $(".seedling-species-preview", row);
    const profile = species && speciesProfiles[species.name];
    const imageSource = species?.primaryPhoto || profile?.image;
    const image = imageSource
      ? `<img src="${escapeHtml(imageSource)}" alt="${escapeHtml(species.name)} tree" loading="lazy">`
      : "";
    preview.innerHTML = species
      ? `${image}<strong>${escapeHtml(species.name)}${species.scientificName ? ` · ${escapeHtml(species.scientificName)}` : ""}</strong><span>${escapeHtml(species.description || "No species description has been added.")}</span>`
      : `<span>Select a species to view its basic information.</span>`;
  });
}

function renderMonitoring() {
  const records = activeRecords();
  const search = ($("#monitoringSearch")?.value || "").trim().toLowerCase();
  const matchingRecords = records.filter(record => !search
    || `${record.activityId} ${record.activityName} ${locationById(record.locationId)?.siteName || ""} ${record.year} ${record.plantedOn} ${(record.monitoringHistory || []).map(item => item.date).join(" ")}`.toLowerCase().includes(search));
  const totals = matchingRecords.reduce((sum, record) => ({
    alive: sum.alive + living(record),
    dead: sum.dead + dead(record),
    replaced: sum.replaced + replaced(record),
    monitored: sum.monitored + (latestMonitoring(record) ? 1 : 0)
  }), { alive: 0, dead: 0, replaced: 0, monitored: 0 });
  $("#statusSummary").innerHTML = `<div class="status-card"><i class="status-count-mark"></i><span><strong>${number(totals.alive)}</strong><small>Alive · latest checks</small></span></div><div class="status-card dead"><i class="status-count-mark"></i><span><strong>${number(totals.dead)}</strong><small>Dead · latest checks</small></span></div><div class="status-card replaced"><i class="status-count-mark"></i><span><strong>${number(totals.replaced)}</strong><small>Replaced · latest visits</small></span></div><div class="status-card"><i class="status-count-mark"></i><span><strong>${number(totals.monitored)} / ${number(matchingRecords.length)}</strong><small>Activities monitored</small></span></div>`;
  $("#monitoringRows").innerHTML = matchingRecords.map(record => {
    const latest = latestMonitoring(record);
    const location = locationById(record.locationId);
    const rate = record.quantity ? living(record) / record.quantity * 100 : 0;
    return `<article class="monitoring-activity-card" role="listitem"><header class="monitoring-activity-heading"><div class="monitoring-activity-identity"><span class="monitoring-activity-id">${escapeHtml(record.activityId)}</span><h3>${escapeHtml(record.activityName)}</h3><p>${escapeHtml(location?.siteName || "Deleted site")}</p></div><span class="status-tag">${escapeHtml(latest?.status || "Not Yet Monitored")}</span></header><div class="monitoring-activity-meta"><div><small>Planting date</small><strong>${formatDate(record.plantedOn)}</strong></div><div><small>Batch year</small><strong>${record.year}</strong></div><div><small>Seedlings planted</small><strong>${number(record.quantity)}</strong></div><div><small>Latest monitoring</small><strong>${latest ? formatDate(latest.date) : "No updates yet"}</strong><small>${latest ? `Monitoring year · ${monitoringYear(latest)}` : "Monitoring year · —"}</small></div></div><div class="monitoring-activity-counts"><div class="monitoring-count alive"><small>Alive</small><strong>${latest ? number(living(record)) : "—"}</strong><span>${latest ? `${rate.toFixed(1)}% survival` : "No check yet"}</span></div><div class="monitoring-count dead"><small>Dead</small><strong>${latest ? number(dead(record)) : "—"}</strong><span>Latest check</span></div><div class="monitoring-count replaced"><small>Replaced</small><strong>${latest ? number(replaced(record)) : "—"}</strong><span>Latest visit</span></div></div><footer class="monitoring-activity-footer"><div class="monitoring-activity-actions"><button class="button button-outline" data-monitor-record="${record.id}">Add update</button><button class="button button-quiet" data-view-monitoring-history="${record.id}">View history</button></div></footer></article>`;
  }).join("") || `<div class="monitoring-empty-state" role="status">No activities match this search.</div>`;
}

const reportTitles = {
  annual: "Annual Tree Planting Report",
  survival: "Tree Survival Report",
  location: "Planting Location Report",
  species: "Tree Species Report",
  history: "Monitoring History Report"
};

function reportRecords() {
  const filters = state.reportFilters;
  return state.records.filter(record => {
    const history = record.monitoringHistory || [];
    const latest = latestMonitoring(record);
    if (filters.year && Number(record.year) !== Number(filters.year)) return false;
    if (filters.locationId && Number(record.locationId) !== Number(filters.locationId)) return false;
    if (filters.speciesId && !seedlingsFor(record).some(seedling => Number(seedling.speciesId) === Number(filters.speciesId))) return false;
    if (filters.plantingDate && record.plantedOn !== filters.plantingDate) return false;
    if (filters.monitoringDate && !history.some(item => item.date === filters.monitoringDate)) return false;
    if (filters.monitoringYear && !history.some(item => monitoringYear(item) === Number(filters.monitoringYear))) return false;
    if (filters.status) {
      if (filters.type === "history") {
        if (!history.some(item => item.status === filters.status)) return false;
      } else if ((latest?.status || "Not Yet Monitored") !== filters.status) return false;
    }
    return true;
  });
}

function reportSummary() {
  const records = reportRecords();
  const type = state.reportFilters.type;
  if (type === "survival") {
    return {
      title: reportTitles.survival,
      columns: ["Activity ID", "Activity name", "Location", "Planting date", "Year / batch", "Planted", "Latest monitoring", "Monitoring year", "Alive", "Dead", "Replaced this visit", "Survival rate", "Status"],
      rows: records.map(record => {
        const latest = latestMonitoring(record);
        const location = locationById(record.locationId);
        return [record.activityId, record.activityName, location?.siteName || "Deleted site", formatDate(record.plantedOn), record.year, number(record.quantity), latest ? formatDate(latest.date) : "—", latest ? monitoringYear(latest) : "—", latest ? number(living(record)) : "—", latest ? number(dead(record)) : "—", latest ? number(replaced(record)) : "—", latest ? `${(living(record) / record.quantity * 100).toFixed(1)}%` : "—", latest?.status || "Not Yet Monitored"];
      })
    };
  }
  if (type === "location") {
    const groups = new Map();
    for (const record of records) {
      const location = locationById(record.locationId);
      const key = record.locationId;
      const row = groups.get(key) || { location: location?.siteName || "Deleted site", activities: 0, planted: 0, living: 0, dead: 0, replaced: 0 };
      row.activities++;
      row.planted += Number(record.quantity);
      row.living += living(record);
      row.dead += dead(record);
      row.replaced += replaced(record);
      groups.set(key, row);
    }
    return {
      title: reportTitles.location,
      columns: ["Location", "Activities", "Planted", "Alive", "Dead", "Replaced (latest visits)", "Survival rate"],
      rows: [...groups.values()].sort((a, b) => b.planted - a.planted).map(row => [row.location, row.activities, number(row.planted), number(row.living), number(row.dead), number(row.replaced), `${row.planted ? (row.living / row.planted * 100).toFixed(1) : "0.0"}%`])
    };
  }
  if (type === "species") {
    const groups = new Map();
    for (const record of records) {
      for (const seedling of seedlingsFor(record)) {
        const species = speciesById(seedling.speciesId);
        if (!species) continue;
        const row = groups.get(species.id) || { name: species.name, activities: new Set(), locations: new Set(), seedlings: 0 };
        row.activities.add(record.id);
        row.locations.add(record.locationId);
        row.seedlings += Number(seedling.quantity);
        groups.set(species.id, row);
      }
    }
    return {
      title: reportTitles.species,
      columns: ["Tree species", "Activities", "Locations", "Seedlings planted"],
      rows: [...groups.values()].sort((a, b) => b.seedlings - a.seedlings).map(row => [row.name, row.activities.size, row.locations.size, number(row.seedlings)])
    };
  }
  if (type === "history") {
    const filters = state.reportFilters;
    const rows = records.flatMap(record => (record.monitoringHistory || [])
      .filter(item => (!filters.monitoringDate || item.date === filters.monitoringDate)
        && (!filters.monitoringYear || monitoringYear(item) === Number(filters.monitoringYear))
        && (!filters.status || item.status === filters.status))
      .map(item => {
        const location = locationById(record.locationId);
        const species = seedlingsFor(record).map(seedling => `${speciesById(seedling.speciesId)?.name || "Deleted species"} (${number(seedling.quantity)})`).join(", ");
        return [formatDate(item.date), monitoringYear(item), record.activityId, record.activityName, location?.siteName || "Deleted site", record.year, number(record.quantity), species, number(item.surviving), number(item.dead), number(item.replaced ?? record.replaced ?? 0), `${record.quantity ? (item.surviving / record.quantity * 100).toFixed(1) : "0.0"}%`, item.status, item.remarks || ""];
      }));
    return {
      title: reportTitles.history,
      columns: ["Monitoring date", "Monitoring year", "Activity ID", "Activity name", "Location", "Planting batch", "Planted", "Species & quantities", "Alive", "Dead", "Replaced this visit", "Survival rate", "Status", "Remarks"],
      rows
    };
  }
  const groups = new Map();
  for (const record of records) {
    const key = record.year;
    const row = groups.get(key) || { year: record.year, activities: 0, locations: new Set(), participants: 0, planted: 0, living: 0, dead: 0, replaced: 0 };
    row.activities++;
    row.locations.add(record.locationId);
    row.participants += Number(record.participants || 0);
    row.planted += Number(record.quantity);
    row.living += living(record);
    row.dead += dead(record);
    row.replaced += replaced(record);
    groups.set(key, row);
  }
  return {
    title: reportTitles.annual,
    columns: ["Year / batch", "Activities", "Locations", "Participants", "Planted", "Alive", "Dead", "Replaced (latest visits)", "Survival rate"],
    rows: [...groups.values()].sort((a, b) => b.year - a.year).map(row => [row.year, row.activities, row.locations.size, number(row.participants), number(row.planted), number(row.living), number(row.dead), number(row.replaced), `${row.planted ? (row.living / row.planted * 100).toFixed(1) : "0.0"}%`])
  };
}

function renderReport() {
  const yearSelect = $("#reportYear");
  yearSelect.innerHTML = `<option value="">All years</option>${[...new Set(state.records.map(record => Number(record.year)))].sort((a, b) => b - a).map(year => `<option value="${year}">${year}</option>`).join("")}`;
  $("#reportLocation").innerHTML = `<option value="">All locations</option>${state.locations.map(location => `<option value="${location.id}">${escapeHtml(location.siteName)}</option>`).join("")}`;
  $("#reportSpecies").innerHTML = `<option value="">All species</option>${state.species.map(species => `<option value="${species.id}">${escapeHtml(species.name)}</option>`).join("")}`;
  $("#reportType").value = state.reportFilters.type;
  $("#reportYear").value = state.reportFilters.year;
  $("#reportLocation").value = state.reportFilters.locationId;
  $("#reportSpecies").value = state.reportFilters.speciesId;
  $("#reportPlantingDate").value = state.reportFilters.plantingDate;
  $("#reportMonitoringDate").value = state.reportFilters.monitoringDate;
  $("#reportMonitoringYear").value = state.reportFilters.monitoringYear;
  $("#reportStatus").value = state.reportFilters.status;
  const summary = reportSummary();
  $("#reportTitle").textContent = summary.title;
  $("#reportTableTitle").textContent = summary.title;
  $("#reportSummaryText").textContent = `${summary.rows.length} rows · current in-session prototype data`;
  $("#reportHeaders").innerHTML = summary.columns.map(column => `<th>${escapeHtml(column)}</th>`).join("");
  $("#reportRows").innerHTML = summary.rows.length
    ? summary.rows.map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")
    : `<tr><td colspan="${summary.columns.length}" class="empty-cell">No data matches these report filters.</td></tr>`;
}

function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportReportCsv() {
  const summary = reportSummary();
  const csvCell = value => {
    let text = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = [summary.columns, ...summary.rows].map(row => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  downloadFile(blob, `${summary.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${new Date().toISOString().slice(0, 10)}.csv`);
  showToast("Filtered summary downloaded as a CSV file for Excel.");
}

function reportPdf(summary) {
  const escapePdfText = value => String(value ?? "")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
  const text = (value, x, y, size, bold = false) => `BT /F${bold ? 2 : 1} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfText(value)}) Tj ET`;
  const line = (x1, y1, x2, y2) => `${x1} ${y1} m ${x2} ${y2} l S`;
  const left = 40;
  const right = 752;
  const columnWidth = (right - left) / summary.columns.length;
  const fontSize = Math.min(8, Math.max(5, 85 / summary.columns.length));
  const maxCharacters = Math.floor((columnWidth - 10) / (fontSize * 0.52));
  const header = summary.columns;
  const printableRows = summary.rows.length ? summary.rows : [["No records match these filters.", ...Array(Math.max(0, header.length - 1)).fill("")]];
  const filterLabels = [
    `Batch ${$("#reportYear").value || "all"}`,
    `Location ${$("#reportLocation").selectedOptions[0]?.textContent || "all"}`,
    `Species ${$("#reportSpecies").selectedOptions[0]?.textContent || "all"}`,
    `Planting date ${$("#reportPlantingDate").value || "all"}`,
    `Monitoring date ${$("#reportMonitoringDate").value || "all"}`,
    `Monitoring year ${$("#reportMonitoringYear").value || "all"}`,
    `Status ${$("#reportStatus").value || "all"}`
  ].join(" | ");
  const pageRows = [];
  let page = [];
  let top = 510;
  const headerHeight = 25;
  const rowHeight = 22;
  const cellText = value => {
    const textValue = String(value ?? "");
    return textValue.length > maxCharacters ? `${textValue.slice(0, maxCharacters - 1)}~` : textValue;
  };
  const drawTableHeader = () => {
    page.push("0.91 0.96 0.91 rg");
    page.push(`${left} ${top - headerHeight} ${right - left} ${headerHeight} re f`);
    page.push("0.65 0.72 0.66 RG 0.6 w");
    page.push(line(left, top, right, top));
    page.push(line(left, top - headerHeight, right, top - headerHeight));
    header.forEach((label, index) => page.push(text(cellText(label), left + index * columnWidth + 5, top - 16, fontSize, true)));
    top -= headerHeight;
  };
  const startPage = () => {
    page = [
      text(`GreenByte - ${summary.title}`, 40, 568, 16, true),
      text(`Generated ${new Date().toLocaleDateString()}`, 40, 549, 9),
      text(`Filters: ${filterLabels.slice(0, 115)}`, 40, 534, 8),
      "0.65 0.72 0.66 RG 0.6 w"
    ];
    top = 510;
    drawTableHeader();
  };
  startPage();
  for (const row of printableRows) {
    if (top - rowHeight < 48) {
      pageRows.push(page);
      startPage();
    }
    row.forEach((value, index) => page.push(text(cellText(value), left + index * columnWidth + 5, top - 15, fontSize)));
    top -= rowHeight;
    page.push(line(left, top, right, top));
  }
  pageRows.push(page);

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${pageRows.map((_, index) => `${5 + index * 2} 0 R`).join(" ")}] /Count ${pageRows.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"
  ];
  pageRows.forEach((commands, index) => {
    const pageNumber = index + 1;
    const pageObject = 5 + index * 2;
    commands.push(text(`Page ${pageNumber} of ${pageRows.length}`, 680, 25, 8));
    const stream = commands.join("\n");
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 792 612] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${pageObject + 1} 0 R >>`);
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach(offset => { pdf += `${String(offset).padStart(10, "0")} 00000 n \n`; });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

function exportReportPdf() {
  const summary = reportSummary();
  const blob = reportPdf(summary);
  downloadFile(blob, `${summary.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${new Date().toISOString().slice(0, 10)}.pdf`);
  showToast("Filtered summary downloaded as a PDF.");
}

function renderAll() {
  renderFilters();
  renderDashboard();
  renderRecords();
  renderBatches();
  renderSpecies();
  renderMonitoring();
  renderReport();
  if ($("#page-locations").classList.contains("active")) renderLocations();
}

function setPage(name) {
  $$(".page").forEach(page => page.classList.toggle("active", page.id === `page-${name}`));
  $$(".nav-link").forEach(link => link.classList.toggle("active", link.dataset.page === name));
  $("#breadcrumbCurrent").textContent = $(`.nav-link[data-page="${name}"] span`)?.textContent || "Dashboard";
  $("#sidebar").classList.remove("open");
  if (name === "locations") renderLocations();
  if (name === "reports") renderReport();
}

function field(label, name, type, value = "", options = {}) {
  const required = options.required === false ? "" : "required";
  const wide = options.wide ? " field-wide" : "";
  const error = `<span class="field-error" id="field-error-${name}" role="alert" hidden></span>`;
  const accessibility = `aria-describedby="field-error-${name}" aria-invalid="false"`;
  if (type === "select") {
    return `<label class="field${wide}">${label}<select name="${name}" ${required} ${accessibility}>${(options.choices || []).map(item => `<option value="${escapeHtml(item.value)}" ${String(item.value) === String(value) ? "selected" : ""}>${escapeHtml(item.label)}</option>`).join("")}</select>${error}</label>`;
  }
  if (type === "textarea") return `<label class="field${wide}">${label}<textarea name="${name}" rows="3" ${required} ${accessibility}>${escapeHtml(value)}</textarea>${error}</label>`;
  return `<label class="field${wide}">${label}<input name="${name}" type="${type}" value="${escapeHtml(value)}" ${required} ${accessibility} ${options.min != null ? `min="${options.min}"` : ""} ${options.max != null ? `max="${options.max}"` : ""} ${options.step ? `step="${options.step}"` : ""} placeholder="${options.placeholder || ""}">${error}</label>`;
}

function imageUploadField(label, name, options = {}) {
  const accept = "image/jpeg,image/png,image/webp,image/gif";
  const files = options.files || [];
  const savedPhotos = files.map((photo, index) => `<figure class="image-upload-item"><a href="${escapeHtml(photo)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(photo)}" alt="${escapeHtml(options.alt || label)}" loading="lazy"></a>${options.removeAttribute ? `<button type="button" class="button button-quiet" ${options.removeAttribute}="${index}">Remove photo</button>` : ""}</figure>`).join("");
  const clearPhoto = options.clearName && options.currentPhoto
    ? `<label class="image-clear-option"><input type="checkbox" name="${options.clearName}"> Remove current photo</label>`
    : "";
  return `<label class="field field-wide image-upload-field">${escapeHtml(label)}<input name="${name}" type="file" accept="${accept}" ${options.multiple ? "multiple" : ""} aria-describedby="field-error-${name}" aria-invalid="false"><small>${options.help || "JPEG, PNG, WebP, or GIF; up to 5 MB per photo. Photos stay in this browser session only."}</small><span class="field-error" id="field-error-${name}" role="alert" hidden></span></label><div class="selected-photo-previews field-wide" data-selected-preview="${name}"></div>${savedPhotos ? `<div class="image-upload-gallery field-wide">${savedPhotos}</div>` : ""}${clearPhoto}`;
}

function revokeModalPreviewUrls() {
  (state.modal?.previewUrls || []).forEach(preview => URL.revokeObjectURL(preview.url));
  if (state.modal) state.modal.previewUrls = [];
}

function previewSelectedPhotos(input) {
  const preview = $(`[data-selected-preview="${input.name}"]`);
  if (!preview || !state.modal) return;
  state.modal.previewUrls = state.modal.previewUrls.filter(item => {
    if (item.name !== input.name) return true;
    URL.revokeObjectURL(item.url);
    return false;
  });
  const files = [...input.files];
  if (!files.length) {
    preview.replaceChildren();
    return;
  }
  const figures = files.map(file => {
    const url = URL.createObjectURL(file);
    state.modal.previewUrls.push({ name: input.name, url });
    const figure = document.createElement("figure");
    figure.className = "image-upload-item";
    const image = document.createElement("img");
    image.src = url;
    image.alt = file.name;
    const caption = document.createElement("figcaption");
    caption.textContent = file.name;
    figure.append(image, caption);
    return figure;
  });
  preview.replaceChildren(...figures);
}

function readImageFile(file, fieldName) {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    return Promise.reject(Object.assign(new Error("Choose a JPEG, PNG, WebP, or GIF image."), { fieldName }));
  }
  if (file.size > 5 * 1024 * 1024) {
    return Promise.reject(Object.assign(new Error("Each photo must be 5 MB or smaller."), { fieldName }));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result !== "string") {
        reject(Object.assign(new Error("The selected photo could not be read."), { fieldName }));
        return;
      }
      resolve(reader.result);
    }, { once: true });
    reader.addEventListener("error", () => reject(Object.assign(new Error("The selected photo could not be read."), { fieldName })), { once: true });
    reader.readAsDataURL(file);
  });
}

async function selectedImageData(form, name, multiple = false, existingCount = 0) {
  const files = [...(form.elements.namedItem(name)?.files || [])];
  if (multiple && files.length + existingCount > 8) {
    throw Object.assign(new Error("A species can have no more than 8 detail photos."), { fieldName: name });
  }
  const images = await Promise.all(files.map(file => readImageFile(file, name)));
  return multiple ? images : images[0];
}

function setLocationSelectOptions(select, placeholder, choices, selectedValue = "") {
  const options = [new Option(placeholder, ""), ...choices.map(choice => new Option(choice.label, choice.value))];
  select.replaceChildren(...options);
  select.value = choices.some(choice => String(choice.value) === String(selectedValue)) ? String(selectedValue) : "";
}

function updateLocationDropdowns(directory, changedLevel = null, initialSelection = null) {
  const regionSelect = $('#modalFields [name="regionCode"]');
  const provinceSelect = $('#modalFields [name="provinceCode"]');
  const municipalitySelect = $('#modalFields [name="cityMunicipalityCode"]');
  const barangaySelect = $('#modalFields [name="barangayCode"]');
  if (!regionSelect || !provinceSelect || !municipalitySelect || !barangaySelect) return;

  const region = directory.regions.find(entry => entry.code === regionSelect.value);
  const provinceCode = changedLevel === "regionCode" ? "" : (initialSelection?.provinceCode ?? provinceSelect.value);
  const municipalityCode = ["regionCode", "provinceCode"].includes(changedLevel)
    ? ""
    : (initialSelection?.cityMunicipalityCode ?? municipalitySelect.value);
  const selectedBarangayCode = changedLevel ? "" : (initialSelection?.barangayCode ?? barangaySelect.value);
  const provinceChoices = region
    ? [
        ...region.provinces.map(entry => ({ value: entry.code, label: entry.name })),
        ...(region.directLocalities.length
          ? [{ value: directLocalitiesCode, label: "No province (direct city/municipality)" }]
          : [])
      ]
    : [];
  setLocationSelectOptions(
    provinceSelect,
    region ? "Select a province" : "Select a region first",
    provinceChoices,
    provinceCode
  );
  const selectedProvince = region?.provinces.find(entry => entry.code === provinceSelect.value);
  const municipalities = provinceSelect.value === directLocalitiesCode
    ? region.directLocalities
    : selectedProvince?.localities || [];
  setLocationSelectOptions(
    municipalitySelect,
    provinceSelect.value ? "Select a municipality/city" : "Select a province first",
    municipalities.map(entry => ({ value: entry.code, label: entry.name })),
    municipalityCode
  );
  const selectedMunicipality = municipalities.find(entry => entry.code === municipalitySelect.value);
  setLocationSelectOptions(
    barangaySelect,
    selectedMunicipality ? "Select a barangay" : "Select a municipality first",
    (selectedMunicipality?.barangays || []).map(entry => ({ value: entry.code, label: entry.name })),
    selectedBarangayCode
  );
  provinceSelect.disabled = !region;
  municipalitySelect.disabled = !provinceSelect.value;
  barangaySelect.disabled = !selectedMunicipality;
}

function updateMonitoringSelection() {
  const select = $('#modalFields [name="recordId"]');
  if (!select) return;
  const record = state.records.find(row => row.id === Number(select.value));
  const panel = $("#monitoringSelection");
  if (!panel) return;
  if (!record) {
    panel.innerHTML = `<p>Select a planting activity to review its original data before recording monitoring.</p>`;
    const dateInput = $('#modalFields [name="monitoringDate"]');
    if (dateInput) dateInput.min = "";
    updateSurvivalPreview();
    return;
  }
  const location = locationById(record.locationId);
  const species = seedlingsFor(record).map(seedling => `${speciesById(seedling.speciesId)?.name || "Deleted species"} (${number(seedling.quantity)})`).join(", ");
  panel.innerHTML = `<div><small>ACTIVITY ID</small><strong>${escapeHtml(record.activityId)}</strong></div><div><small>PLANTING ACTIVITY</small><strong>${escapeHtml(record.activityName)}</strong></div><div><small>LOCATION</small><strong>${escapeHtml(location?.siteName || "Deleted site")}</strong></div><div><small>PLANTING DATE</small><strong>${formatDate(record.plantedOn)}</strong></div><div><small>PLANTING YEAR / BATCH</small><strong>${record.year}</strong></div><div><small>PARTICIPANTS</small><strong>${number(record.participants || 0)}</strong></div><div><small>ORIGINAL SEEDLINGS</small><strong>${number(record.quantity)}</strong></div><div><small>SPECIES &amp; QUANTITIES</small><strong>${escapeHtml(species)}</strong></div>`;
  const dateInput = $('#modalFields [name="monitoringDate"]');
  if (dateInput) dateInput.min = record.plantedOn;
  updateSurvivalPreview();
}

function updateMonitoringActivityOptions() {
  const select = $('#modalFields [name="recordId"]');
  if (!select) return;
  const currentId = Number(select.value);
  const query = ($('#modalFields [name="activitySearch"]')?.value || "").trim().toLowerCase();
  const matches = state.records.filter(record => {
    const location = locationById(record.locationId);
    const searchText = `${record.activityId} ${record.activityName} ${location?.siteName || ""} ${location?.barangay || ""} ${record.year} ${record.plantedOn} ${formatDate(record.plantedOn)}`.toLowerCase();
    return !query || searchText.includes(query);
  });
  select.innerHTML = `<option value="">${matches.length ? "Select an activity" : "No matching activities"}</option>${matches.map(record => `<option value="${record.id}">${escapeHtml(`${record.activityId} · ${record.activityName || locationById(record.locationId)?.siteName || "Planting activity"}`)}</option>`).join("")}`;
  select.value = matches.some(record => record.id === currentId) ? String(currentId) : "";
  updateMonitoringSelection();
}

function updateSurvivalPreview() {
  const select = $('#modalFields [name="recordId"]');
  const survivingInput = $('#modalFields [name="surviving"]');
  const preview = $("#survivalPreview");
  if (!select || !survivingInput || !preview) return;
  const record = state.records.find(row => row.id === Number(select.value));
  const surviving = Number(survivingInput.value || 0);
  const rate = record?.quantity ? surviving / record.quantity * 100 : 0;
  preview.textContent = `Survival rate: ${rate.toFixed(1)}%`;
}

function resolveLocationSelection(value, directory) {
  const region = directory.regions.find(entry => entry.code === value.regionCode);
  const direct = value.provinceCode === directLocalitiesCode;
  const province = direct ? null : region?.provinces.find(entry => entry.code === value.provinceCode);
  const municipalities = direct ? region?.directLocalities || [] : province?.localities || [];
  const municipality = municipalities.find(entry => entry.code === value.cityMunicipalityCode);
  const barangay = municipality?.barangays.find(entry => entry.code === value.barangayCode);
  if (!region || !value.provinceCode || !municipality || !barangay) return null;

  return {
    regionCode: region.code,
    region: region.name,
    provinceCode: direct ? directLocalitiesCode : province.code,
    province: province?.name || "",
    cityMunicipalityCode: municipality.code,
    municipality: municipality.name,
    barangayCode: barangay.code,
    barangay: /^barangay\b/i.test(barangay.name) ? barangay.name : `Barangay ${barangay.name}`
  };
}

function locationFields(item, directory) {
  const legacyLocation = item && !item.barangayCode;
  return field("Site name", "siteName", "text", item?.siteName || "", { wide: true }) +
    field("Region", "regionCode", "select", item?.regionCode || "", {
      choices: [{ value: "", label: "Select a region" }, ...directory.regions.map(entry => ({ value: entry.code, label: entry.name }))],
      required: !legacyLocation
    }) +
    field("Province", "provinceCode", "select", item?.provinceCode || "", {
      choices: [{ value: "", label: "Select a region first" }],
      required: !legacyLocation
    }) +
    field("Municipality / City", "cityMunicipalityCode", "select", item?.cityMunicipalityCode || "", {
      choices: [{ value: "", label: "Select a province first" }],
      required: !legacyLocation
    }) +
    field("Barangay", "barangayCode", "select", item?.barangayCode || "", {
      choices: [{ value: "", label: "Select a municipality first" }],
      required: !legacyLocation
    }) +
    (legacyLocation ? `<p class="field-hint field-wide">This sample location is not in the official PSGC list. Leave the dropdowns empty to keep it, or select all four levels to replace it.</p>` : "") +
    `<div class="location-picker field-wide"><div class="location-picker-copy"><strong>Choose the site location</strong><p>Click the map to place a pin, or use your current location. Your browser will ask before sharing it. You can also enter coordinates below.</p></div><button type="button" class="button button-outline" id="useCurrentLocation">Use my location</button><p class="location-picker-status" id="locationPickerStatus" role="status">No pin selected yet.</p><div class="location-picker-map" id="locationPickerMap" aria-label="Map picker. Click to set the planting site location."></div></div>` +
    field("Latitude", "latitude", "number", item?.latitude ?? "", { required: false, min: -90, max: 90, step: "any", placeholder: "e.g. 14.5995" }) +
    field("Longitude", "longitude", "number", item?.longitude ?? "", { required: false, min: -180, max: 180, step: "any", placeholder: "e.g. 120.9842" });
}

function showFieldError(name, message) {
  const control = $(`#modalFields [name="${name}"]`);
  const error = $(`#field-error-${name}`);
  if (!control || !error) return;
  error.textContent = message;
  error.hidden = false;
  control.setAttribute("aria-invalid", "true");
  control.focus();
}

function clearFieldError(control) {
  if (!control.name) return;
  const error = $(`#field-error-${control.name}`);
  if (!error) return;
  error.textContent = "";
  error.hidden = true;
  control.setAttribute("aria-invalid", "false");
}

function openModal(kind, item = null) {
  if (kind === "location") {
    loadPsgcDirectory()
      .then(directory => renderModal(kind, item, directory))
      .catch(error => {
        console.error("Unable to load the Philippine PSGC directory.", error);
        showToast("The Philippine location list could not be loaded. Please try again.");
      });
    return;
  }
  renderModal(kind, item);
}

function openMonitoringHistory(record) {
  if (!record) return;
  setPage("monitoring");
  openModal("activity", record);
  $("#modalEyebrow").textContent = "MONITORING HISTORY";
  $("#modalTitle").textContent = `${record.activityId} · Monitoring history`;
  requestAnimationFrame(() => {
    const modal = $(".modal");
    const history = $(".monitoring-history");
    if (history) modal.scrollTo({ top: Math.max(0, history.offsetTop - 88), behavior: "smooth" });
  });
}

function seedlingRowMarkup(seedling = {}) {
  const speciesOptions = state.species.map(species =>
    `<option value="${species.id}" ${Number(seedling.speciesId) === species.id ? "selected" : ""}>${escapeHtml(species.name)}</option>`
  ).join("");
  return `<div class="seedling-entry"><label class="field">Tree species<select name="seedlingSpecies" required><option value="">Select species</option>${speciesOptions}</select><span class="seedling-species-preview"><span>Select a species to view its basic information.</span></span></label><label class="field">Seedlings<input name="seedlingQuantity" type="number" min="1" step="1" value="${escapeHtml(seedling.quantity ?? "")}" required></label><button type="button" class="button button-quiet remove-seedling-entry" aria-label="Remove species row">Remove</button></div>`;
}

function seedlingSectionMarkup(record) {
  const seedlingRows = record ? seedlingsFor(record) : [];
  return `<section class="seedling-section field-wide"><div class="seedling-section-heading"><div><strong>Seedlings by species</strong><small>Add one row for each species planted.</small></div><button type="button" class="button button-outline" id="addSeedlingEntry">Add species</button></div><div id="seedlingRows">${(seedlingRows.length ? seedlingRows : [{}]).map(seedlingRowMarkup).join("")}</div><p id="seedlingEntryError" class="field-error" role="alert" hidden></p><div class="seedling-total">Total seedlings <strong id="seedlingTotal">0</strong></div></section>`;
}

function updateSeedlingTotal() {
  const total = $$("#seedlingRows [name='seedlingQuantity']")
    .reduce((sum, input) => sum + Math.max(0, Number(input.value) || 0), 0);
  const totalElement = $("#seedlingTotal");
  if (totalElement) totalElement.textContent = number(total);
}

function renderModal(kind, item = null, directory = null) {
  closeLocationPickerMap();
  revokeModalPreviewUrls();
  state.modal = { kind, item, previewUrls: [], removedDetailPhotos: [] };
  $(".modal").classList.toggle("activity-details-modal", kind === "activity");
  $(".modal-footer").hidden = ["activity", "speciesInfo"].includes(kind);
  const fields = $("#modalFields");
  if (kind === "record") {
    $("#modalTitle").textContent = item ? "Edit planting record" : "Add planting record";
    $("#modalEyebrow").textContent = "PLANTING DATA";
    fields.innerHTML = field("Activity ID", "activityId", "text", item?.activityId || `GB-${String(state.nextId).padStart(3, "0")}`) + field("Planting activity name", "activityName", "text", item?.activityName || "") + field("Planting year / batch", "year", "number", item?.year ?? "", { min: 1900, max: 2200 }) + field("Exact planting date", "plantedOn", "date", item?.plantedOn || "") + field("Location", "locationId", "select", item?.locationId || state.locations[0]?.id, { choices: state.locations.map(site => ({ value: site.id, label: `${site.siteName}, ${site.barangay}` })) }) + field("Number of participants", "participants", "number", item?.participants ?? "", { min: 0, max: 50000, step: "1" }) + seedlingSectionMarkup(item) + imageUploadField("Planting day photo", "plantingPhoto", { files: item?.plantingPhoto ? [item.plantingPhoto] : [], alt: "Planting day", currentPhoto: item?.plantingPhoto, clearName: "clearPlantingPhoto", help: "Add a field photo of the newly planted seedlings. JPEG, PNG, WebP, or GIF; up to 5 MB. Photos stay in this browser session only." }) + field("Description / remarks", "notes", "textarea", item?.notes || "", { required: false, wide: true });
    updateSeedlingTotal();
    updateSeedlingSpeciesPreviews();
  } else if (kind === "activity") {
    const record = item;
    const location = locationById(record.locationId);
    const species = seedlingsFor(record).map(seedling => `${speciesById(seedling.speciesId)?.name || "Deleted species"} (${number(seedling.quantity)})`).join(", ");
    const surviving = living(record);
    const survival = record.quantity ? surviving / record.quantity * 100 : 0;
    $("#modalTitle").textContent = `${record.activityId} · ${record.activityName || "Planting activity"}`;
    $("#modalEyebrow").textContent = "PLANTING ACTIVITY DETAILS";
    const history = (record.monitoringHistory || []).slice().sort((a, b) => b.date.localeCompare(a.date));
    const plantingPhoto = record.plantingPhoto
      ? `<div class="activity-photo field-wide"><h3>Planting day photo</h3><a href="${escapeHtml(record.plantingPhoto)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(record.plantingPhoto)}" alt="Planting day for ${escapeHtml(record.activityId)}" loading="lazy"></a></div>`
      : "";
    const monitoringCards = history.map(row => {
      const rate = record.quantity ? row.surviving / record.quantity * 100 : 0;
      const photo = row.photo
        ? `<a href="${escapeHtml(row.photo)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(row.photo)}" alt="Monitoring photo from ${formatDate(row.date)}" loading="lazy"><span>Open full-size photo ↗</span></a>`
        : `<div class="monitoring-history-no-photo">No field photo was added for this update.</div>`;
      return `<article class="monitoring-history-card"><header class="monitoring-history-card-heading"><div><small>MONITORING UPDATE</small><h4>${formatDate(row.date)}</h4><span>Monitoring year · ${monitoringYear(row)}</span></div><span class="status-tag">${escapeHtml(row.status)}</span></header><div class="monitoring-history-metrics"><div><small>Alive</small><strong>${number(row.surviving)}</strong></div><div><small>Dead</small><strong>${number(row.dead)}</strong></div><div><small>Replaced this visit</small><strong>${number(row.replaced ?? record.replaced ?? 0)}</strong></div><div><small>Survival rate</small><strong>${rate.toFixed(1)}%</strong></div></div><div class="monitoring-history-content"><div class="monitoring-history-remarks"><small>FIELD REMARKS</small><p>${escapeHtml(row.remarks || "No field remarks were added.")}</p></div><figure class="monitoring-history-photo"><small>FIELD PHOTO</small>${photo}</figure></div></article>`;
    }).join("");
    fields.innerHTML = `<div class="activity-detail-grid"><div><small>ACTIVITY ID</small><strong>${escapeHtml(record.activityId)}</strong></div><div><small>PLANTING ACTIVITY</small><strong>${escapeHtml(record.activityName)}</strong></div><div><small>LOCATION</small><strong>${escapeHtml(location?.siteName || "Deleted site")}</strong></div><div><small>PLANTING DATE</small><strong>${formatDate(record.plantedOn)}</strong></div><div><small>YEAR / BATCH</small><strong>${record.year}</strong></div><div><small>PARTICIPANTS</small><strong>${number(record.participants || 0)}</strong></div><div><small>TREE SPECIES &amp; QUANTITIES</small><strong>${escapeHtml(species)}</strong></div><div><small>SEEDLINGS PLANTED</small><strong>${number(record.quantity)}</strong></div><div><small>ALIVE / DEAD / REPLACED THIS VISIT</small><strong>${number(surviving)} / ${number(dead(record))} / ${number(replaced(record))}</strong></div><div><small>SURVIVAL RATE</small><strong>${survival.toFixed(1)}%</strong></div><div><small>MONITORING STATUS</small><strong>${escapeHtml(latestMonitoring(record)?.status || "Not Yet Monitored")}</strong></div></div>${plantingPhoto}<section class="field-wide monitoring-history"><h3>Monitoring history <span>${history.length} ${history.length === 1 ? "update" : "updates"}</span></h3>${history.length ? `<div class="monitoring-history-list">${monitoringCards}</div>` : `<p class="monitoring-history-empty">No monitoring records yet.</p>`}</section>`;
  } else if (kind === "monitoring") {
    $("#modalTitle").textContent = "Add tree monitoring record";
    $("#modalEyebrow").textContent = "REAL-TIME SURVIVAL MONITORING";
    fields.innerHTML = field("Search planting activities", "activitySearch", "search", "", { required: false, wide: true, placeholder: "Activity ID, location, name, year, or planting date" }) + field("Select exact activity", "recordId", "select", item?.id || state.records[0]?.id, { choices: state.records.map(record => ({ value: record.id, label: `${record.activityId} · ${record.activityName || locationById(record.locationId)?.siteName || "Planting activity"}` })) }) + `<div class="monitoring-selection field-wide" id="monitoringSelection"></div>` + field("Exact monitoring date", "monitoringDate", "date", "") + field("Monitoring year", "monitoringYear", "number", "", { min: 1900, max: 2200, step: "1" }) + `<h3 class="field-wide status-update-heading">Tree Status Update (Alive / Dead / Replaced)</h3>` + field("Alive trees", "surviving", "number", "", { min: 0, step: "1" }) + field("Dead trees", "dead", "number", "", { min: 0, step: "1" }) + field("Replaced during this visit", "replaced", "number", "", { min: 0, step: "1" }) + field("Monitoring status", "status", "select", "Monitored", { choices: ["Not Yet Monitored", "Pending Monitoring", "Monitored", "Needs Follow-up"].map(status => ({ value: status, label: status })) }) + imageUploadField("Monitoring update photo", "monitoringPhoto", { help: "Add a field photo showing current growth or survival. JPEG, PNG, WebP, or GIF; up to 5 MB. Photos stay in this browser session only." }) + `<p class="survival-preview field-wide" id="survivalPreview">Survival rate: 0.0%</p>` + field("Remarks / observations", "remarks", "textarea", "", { required: false, wide: true });
  } else if (kind === "location") {
    $("#modalTitle").textContent = item ? "Edit planting location" : "Add planting location";
    $("#modalEyebrow").textContent = "FIELD SITES";
    fields.innerHTML = locationFields(item, directory);
    updateLocationDropdowns(directory, null, item);
  } else if (kind === "species") {
    $("#modalTitle").textContent = item ? "Edit tree species" : "Add tree species";
    $("#modalEyebrow").textContent = "SPECIES CATALOG";
    fields.innerHTML = field("Common name", "name", "text", item?.name || "") + field("Scientific name", "scientificName", "text", item?.scientificName || "", { required: false }) + field("Description", "description", "textarea", item?.description || "", { required: false, wide: true }) + imageUploadField("Primary / thumbnail photo", "primaryPhoto", { files: item?.primaryPhoto ? [item.primaryPhoto] : [], alt: item?.name || "Tree species", currentPhoto: item?.primaryPhoto, clearName: "clearPrimaryPhoto", help: "Choose a clear, full-grown tree photo for the species cards. JPEG, PNG, WebP, or GIF; up to 5 MB. Photos stay in this browser session only." }) + imageUploadField("Detail / stage photos (optional)", "detailPhotos", { files: item?.detailPhotos || [], alt: item?.name || "Tree species detail", multiple: true, removeAttribute: "data-remove-detail-photo", help: "Add up to 8 photos showing seedlings, leaves, fruit, or growth stages. JPEG, PNG, WebP, or GIF; up to 5 MB each. Photos stay in this browser session only." });
  } else if (kind === "speciesInfo") {
    const profile = speciesProfiles[item.name] || {
      characteristics: item.description || "Species profile information has not been verified yet.",
      benefits: "Add locally verified benefits before using this information for planting decisions.",
      importance: "Information requires review by a qualified local forestry source.",
      uses: "Not yet verified.",
      locations: "Confirm the suitable location with local forestry guidance.",
      environment: "Confirm local soil and environment requirements before planting.",
      season: "Follow the locally recommended planting calendar.",
      growing: "Estimate pending a verified local reference.",
      maturity: "Estimate pending a verified local reference.",
      lifespan: "Estimate pending a verified local reference.",
      sources: []
    };
    const details = [
      ["Tree specifications & characteristics", profile.characteristics],
      ["Benefits", profile.benefits],
      ["Environmental importance", profile.importance],
      ["Common uses", profile.uses],
      ["Usual planting locations", profile.locations],
      ["Suitable soil & environment", profile.environment],
      ["Planting season", profile.season],
      ["Estimated growing period", profile.growing],
      ["Estimated time to maturity", profile.maturity],
      ["Expected lifespan", profile.lifespan]
    ];
    $("#modalTitle").textContent = `${item.name} information profile`;
    $("#modalEyebrow").textContent = "TREE SPECIES INFORMATION";
    const primaryImage = item.primaryPhoto || profile.image;
    const image = primaryImage
      ? `<img src="${escapeHtml(primaryImage)}" alt="${escapeHtml(item.name)} tree" loading="lazy">${!item.primaryPhoto && profile.imageSource ? `<a href="${escapeHtml(profile.imageSource)}" target="_blank" rel="noopener noreferrer">Image source &amp; license</a>` : ""}`
      : `<svg aria-hidden="true"><use href="#i-tree"/></svg><span>Species illustration · photo not supplied</span>`;
    const detailPhotos = (item.detailPhotos || []).length
      ? `<section class="species-detail-gallery field-wide"><h4>Seedling, leaf, fruit &amp; growth-stage photos</h4><div class="species-detail-photos">${item.detailPhotos.map((photo, index) => `<a href="${escapeHtml(photo)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(photo)}" alt="${escapeHtml(item.name)} detail photo ${index + 1}" loading="lazy"></a>`).join("")}</div></section>`
      : "";
    fields.innerHTML = `<div class="species-profile field-wide"><div class="species-profile-illustration">${image}</div><div class="species-profile-heading"><h3>${escapeHtml(item.name)}</h3><em>${escapeHtml(item.scientificName || "Scientific name not added")}</em><p>${escapeHtml(item.description || "Description pending verified reference.")}</p></div>${detailPhotos}${details.map(([title, detail]) => `<section><h4>${escapeHtml(title)}</h4><p>${escapeHtml(detail)}</p></section>`).join("")}<p class="species-profile-note">Growth, maturity, and lifespan estimates are not available in the linked overview and are not invented here. Confirm planting and harvesting decisions with CCIS or a qualified forestry office.</p>${(profile.sources || []).map(source => `<a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)}</a>`).join("")}</div>`;
  }
  $("#modalBackdrop").hidden = false;
  if (kind === "location") initializeLocationPicker(item);
  if (kind === "monitoring") setTimeout(updateMonitoringSelection, 0);
  $("#modalFields input, #modalFields select")?.focus();
}

function closeModal() {
  closeLocationPickerMap();
  revokeModalPreviewUrls();
  $("#modalBackdrop").hidden = true;
  $("#modalForm").reset();
  state.modal = null;
}

function formValues(form) {
  const values = Object.fromEntries(new FormData(form).entries());
  for (const key of ["year", "monitoringYear", "quantity", "participants", "locationId", "recordId", "surviving", "dead", "replaced"]) if (values[key] !== undefined && values[key] !== "") values[key] = Number(values[key]);
  for (const key of ["latitude", "longitude"]) values[key] = values[key] === "" || values[key] === undefined ? null : Number(values[key]);
  if (values.locationId === "") values.locationId = null;
  return values;
}

async function saveModal(event) {
  event.preventDefault();
  if (!state.modal) return;
  const modal = state.modal;
  const form = event.currentTarget;
  $$(".field-error", $("#modalFields")).forEach(error => {
    error.textContent = "";
    error.hidden = true;
  });
  $$("#modalFields [aria-invalid='true']").forEach(control => control.setAttribute("aria-invalid", "false"));
  const { kind, item } = modal;
  const submitButton = $(".modal-footer [type='submit']");
  const uploads = {};
  submitButton.disabled = true;
  try {
    if (kind === "record") uploads.plantingPhoto = await selectedImageData(form, "plantingPhoto");
    if (kind === "monitoring") uploads.monitoringPhoto = await selectedImageData(form, "monitoringPhoto");
    if (kind === "species") {
      uploads.primaryPhoto = await selectedImageData(form, "primaryPhoto");
      const existingCount = (item?.detailPhotos || []).length - modal.removedDetailPhotos.length;
      uploads.detailPhotos = await selectedImageData(form, "detailPhotos", true, existingCount);
    }
  } catch (error) {
    showFieldError(error.fieldName || "primaryPhoto", error.message);
    return;
  } finally {
    submitButton.disabled = false;
  }
  if (state.modal !== modal) return;
  const value = formValues(form);
  for (const name of ["plantingPhoto", "monitoringPhoto", "primaryPhoto", "detailPhotos"]) delete value[name];
  const clearPlantingPhoto = value.clearPlantingPhoto === "on";
  const clearPrimaryPhoto = value.clearPrimaryPhoto === "on";
  delete value.clearPlantingPhoto;
  delete value.clearPrimaryPhoto;
  if (kind === "record") {
    const seedlingError = $("#seedlingEntryError");
    const seedlingRows = $$(".seedling-entry", $("#modalFields")).map(row => ({
      speciesId: Number($('[name="seedlingSpecies"]', row).value),
      quantity: Number($('[name="seedlingQuantity"]', row).value)
    }));
    const showSeedlingError = message => {
      seedlingError.textContent = message;
      seedlingError.hidden = false;
      $('[name="seedlingSpecies"]', $("#seedlingRows"))?.focus();
    };
    if (!value.activityId?.trim()) return showFieldError("activityId", "Enter a unique activity ID.");
    if (state.records.some(record => record !== item && record.activityId.toLowerCase() === value.activityId.trim().toLowerCase())) {
      return showFieldError("activityId", "That activity ID is already in use.");
    }
    if (!value.activityName?.trim()) return showFieldError("activityName", "Enter the planting activity name.");
    if (!Number.isInteger(value.year) || value.year < 1900 || value.year > 2200) return showFieldError("year", "Enter a valid planting year or batch.");
    if (!value.plantedOn) return showFieldError("plantedOn", "Enter the exact planting date.");
    if (!Number.isInteger(value.participants) || value.participants < 0) return showFieldError("participants", "Enter a whole number of participants (0 or more).");
    if (!seedlingRows.length || seedlingRows.some(row => !Number.isInteger(row.speciesId) || !speciesById(row.speciesId) || !Number.isInteger(row.quantity) || row.quantity <= 0)) {
      return showSeedlingError("Each species row needs a selected species and a whole seedling quantity greater than zero.");
    }
    if (new Set(seedlingRows.map(row => row.speciesId)).size !== seedlingRows.length) {
      return showSeedlingError("Use one row per species; combine its seedlings in that row.");
    }
    value.activityId = value.activityId.trim();
    value.activityName = value.activityName.trim();
    value.seedlings = seedlingRows;
    value.quantity = seedlingRows.reduce((total, row) => total + row.quantity, 0);
    if (value.quantity > 500000) return showSeedlingError("The total seedlings cannot exceed 500,000 per activity.");
    if (item) {
      const current = latestMonitoring(item);
      if (current && value.quantity < current.surviving + current.dead) {
        return showSeedlingError(`Total seedlings must be at least ${current.surviving + current.dead} to preserve the latest monitoring counts.`);
      }
      Object.assign(item, value);
      if (clearPlantingPhoto) item.plantingPhoto = "";
      else if (uploads.plantingPhoto !== undefined) item.plantingPhoto = uploads.plantingPhoto;
    } else state.records.push({ id: state.nextId++, ...value, plantingPhoto: uploads.plantingPhoto || "", monitoringStatus: "Not Yet Monitored", monitoringHistory: [], notes: value.notes || "" });
  }
  if (kind === "location") {
    const locationFields = ["regionCode", "provinceCode", "cityMunicipalityCode", "barangayCode"];
    const hasLocationSelection = locationFields.some(key => value[key]);
    if (hasLocationSelection) {
      const selectedLocation = resolveLocationSelection(value, psgcDirectory);
      if (!selectedLocation) {
        const missingField = !value.regionCode ? "regionCode"
          : !value.provinceCode ? "provinceCode"
            : !value.cityMunicipalityCode ? "cityMunicipalityCode"
              : "barangayCode";
        return showFieldError(missingField, "Choose a valid option at each location level.");
      }
      Object.assign(value, selectedLocation);
    } else if (item?.barangayCode) {
      return showFieldError("regionCode", "Select the official location for this site.");
    } else if (!item) {
      return showFieldError("regionCode", "Select a region, province, municipality/city, and barangay.");
    } else {
      locationFields.forEach(key => delete value[key]);
    }
    if ((value.latitude === null) !== (value.longitude === null)) {
      return showFieldError("latitude", "Enter both coordinates, or clear both and choose a pin on the map.");
    }
    if (item) Object.assign(item, value); else state.locations.push({ id: state.nextId++, ...value });
  }
  if (kind === "species") {
    const detailPhotos = (item?.detailPhotos || [])
      .filter((_, index) => !modal.removedDetailPhotos.includes(index))
      .concat(uploads.detailPhotos || []);
    const primaryPhoto = clearPrimaryPhoto ? "" : uploads.primaryPhoto ?? item?.primaryPhoto ?? "";
    if (item) Object.assign(item, value, { primaryPhoto, detailPhotos });
    else state.species.push({ id: state.nextId++, ...value, primaryPhoto, detailPhotos });
  }
  if (kind === "monitoring") {
    const record = state.records.find(row => row.id === Number(value.recordId));
    if (!record) return showFieldError("recordId", "Select a valid planting activity.");
    if (!value.monitoringDate) return showFieldError("monitoringDate", "Enter the monitoring date.");
    if (value.monitoringDate < record.plantedOn) return showFieldError("monitoringDate", "Monitoring date cannot be earlier than the planting date.");
    if (!Number.isInteger(value.monitoringYear) || value.monitoringYear < 1900 || value.monitoringYear > 2200) return showFieldError("monitoringYear", "Enter a valid monitoring year.");
    if (value.monitoringYear !== Number(value.monitoringDate.slice(0, 4))) return showFieldError("monitoringYear", "Monitoring year must match the exact monitoring date.");
    if (value.surviving === "" || value.dead === "" || value.replaced === "") {
      const missingCount = value.surviving === "" ? "surviving" : value.dead === "" ? "dead" : "replaced";
      return showFieldError(missingCount, "Enter all three monitored tree counts.");
    }
    const surviving = Number(value.surviving);
    const dead = Number(value.dead);
    const replacedThisVisit = Number(value.replaced);
    if (!Number.isInteger(surviving) || surviving < 0) return showFieldError("surviving", "Surviving trees cannot be negative.");
    if (!Number.isInteger(dead) || dead < 0) return showFieldError("dead", "Dead trees cannot be negative.");
    if (!Number.isInteger(replacedThisVisit) || replacedThisVisit < 0) return showFieldError("replaced", "Trees replaced during this visit cannot be negative.");
    if (surviving + dead > record.quantity) return showFieldError("dead", "Surviving and dead trees cannot exceed the original seedlings planted.");
    const duplicate = (record.monitoringHistory || []).some(row => row.date === value.monitoringDate);
    if (duplicate) return showFieldError("monitoringDate", "A monitoring record already exists for this activity and date.");
    record.monitoringHistory = record.monitoringHistory || [];
    record.monitoringHistory.push({
      date: value.monitoringDate,
      monitoringYear: value.monitoringYear,
      surviving,
      dead,
      replaced: replacedThisVisit,
      status: value.status,
      remarks: value.remarks || "",
      photo: uploads.monitoringPhoto || ""
    });
    const latest = latestMonitoring(record);
    record.monitoringStatus = latest.status;
  }
  trackSavedActivity(kind, item, value);
  closeModal();
  renderAll();
  const successMessages = {
    record: item ? "Planting record updated for this session." : "Planting record added for this session.",
    location: item ? "Planting location updated for this session." : "Planting location added for this session.",
    species: item ? "Tree species updated for this session." : "Tree species added for this session.",
    monitoring: "Monitoring record added to the activity history."
  };
  showToast(successMessages[kind]);
}

function deleteItem(kind, id) {
  const label = { record: "planting record", location: "planting location", species: "tree species" }[kind];
  const collection = kind === "record" ? state.records : kind === "location" ? state.locations : state.species;
  const index = collection.findIndex(row => row.id === Number(id));
  if (index < 0) return;
  const item = collection[index];
  const relatedRecords = kind === "location"
    ? state.records.filter(record => record.locationId === item.id)
    : kind === "species"
      ? state.records.filter(record => seedlingsFor(record).some(seedling => Number(seedling.speciesId) === item.id))
      : [];
  if (kind === "species" && relatedRecords.length) {
    showToast("This species is used by planting activities and cannot be deleted.", true);
    return;
  }
  const consequences = [];
  if (relatedRecords.length) consequences.push(`${relatedRecords.length} related planting record${relatedRecords.length === 1 ? "" : "s"}`);
  const impact = consequences.length ? `\n\nThis will also permanently delete ${consequences.join(" and ")}.` : "";
  if (!confirm(`Are you sure you want to delete this ${label}?${impact}\n\nThis action cannot be undone.`)) return;

  const species = kind === "record" ? activitySpecies(item) : null;
  const location = kind === "record" ? locationById(item.locationId) : null;
  if (kind === "location") {
    state.records = state.records.filter(record => record.locationId !== item.id);
    if (Number(state.filters.locationId) === item.id) state.filters.locationId = "";
  }
  collection.splice(index, 1);
  if (state.filters.year && !state.records.some(record => Number(record.year) === Number(state.filters.year))) {
    state.filters.year = "";
  }
  const detail = kind === "record"
    ? `${number(item.quantity)} ${species || "trees"} · ${location?.siteName || "Deleted site"}`
    : kind === "location"
      ? `${item.siteName} · ${item.barangay}`
      : item.name;
  addActivity("delete", `${label[0].toUpperCase()}${label.slice(1)} deleted`, detail);
  renderAll();
  showToast(`${label[0].toUpperCase()}${label.slice(1)} deleted for this session.`);
}

function bindEvents() {
  $$(".nav-link").forEach(button => button.addEventListener("click", () => setPage(button.dataset.page)));
  $$('[data-nav]').forEach(button => button.addEventListener("click", () => setPage(button.dataset.nav)));
  $("#filterYear").addEventListener("change", event => { state.filters.year = event.target.value; renderAll(); });
  $("#filterLocation").addEventListener("change", event => { state.filters.locationId = event.target.value; renderAll(); });
  $("#recordSearch").addEventListener("input", renderRecords);
  $("#modalFields").addEventListener("input", event => {
    clearFieldError(event.target);
    if (event.target.name === "surviving") updateSurvivalPreview();
    if (event.target.name === "seedlingQuantity") updateSeedlingTotal();
    if (event.target.name === "activitySearch") updateMonitoringActivityOptions();
  });
  $("#modalFields").addEventListener("change", event => {
    clearFieldError(event.target);
    if (event.target.type === "file") previewSelectedPhotos(event.target);
    if (event.target.name === "seedlingSpecies") updateSeedlingSpeciesPreviews();
    if (["latitude", "longitude"].includes(event.target.name)) updateLocationPickerFromInputs();
    if (event.target.name === "recordId") updateMonitoringSelection();
    if (["regionCode", "provinceCode", "cityMunicipalityCode"].includes(event.target.name)) {
      updateLocationDropdowns(psgcDirectory, event.target.name);
    }
  });
  $("#modalFields").addEventListener("click", event => {
    if (event.target.closest("#useCurrentLocation")) useCurrentLocation();
    const removeDetailPhoto = event.target.closest("[data-remove-detail-photo]");
    if (removeDetailPhoto && state.modal?.kind === "species") {
      const index = Number(removeDetailPhoto.dataset.removeDetailPhoto);
      if (!state.modal.removedDetailPhotos.includes(index)) state.modal.removedDetailPhotos.push(index);
      removeDetailPhoto.closest(".image-upload-item").remove();
    }
    if (event.target.closest("#addSeedlingEntry")) {
      $("#seedlingRows").insertAdjacentHTML("beforeend", seedlingRowMarkup());
      updateSeedlingTotal();
    }
    if (event.target.closest(".remove-seedling-entry")) {
      const rows = $$(".seedling-entry", $("#seedlingRows"));
      if (rows.length > 1) event.target.closest(".seedling-entry").remove();
      updateSeedlingTotal();
    }
  });
  $("#modalFields").addEventListener("invalid", event => {
    if (event.target.name) showFieldError(event.target.name, event.target.validationMessage);
  }, true);
  $("#recordSort").addEventListener("change", event => {
    state.recordSort.key = event.target.value;
    state.recordSort.direction = ["species", "location"].includes(state.recordSort.key) ? "asc" : "desc";
    renderRecords();
  });
  $("#monitoringSearch").addEventListener("input", renderMonitoring);
  ["type", "year", "locationId", "speciesId", "plantingDate", "monitoringDate", "monitoringYear", "status"].forEach(key => {
    const controlId = {
      type: "reportType",
      year: "reportYear",
      locationId: "reportLocation",
      speciesId: "reportSpecies",
      plantingDate: "reportPlantingDate",
      monitoringDate: "reportMonitoringDate",
      monitoringYear: "reportMonitoringYear",
      status: "reportStatus"
    }[key];
    $(`#${controlId}`).addEventListener("change", event => {
      state.reportFilters[key] = event.target.value;
      renderReport();
    });
  });
  $("#resetReportFilters").addEventListener("click", () => {
    state.reportFilters = { type: "annual", year: "", locationId: "", speciesId: "", plantingDate: "", monitoringDate: "", monitoringYear: "", status: "" };
    renderReport();
  });
  $("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  $("#demoSignOut").addEventListener("click", () => {
    sessionStorage.removeItem("greenbytePrototypeDemoSession");
    window.location.replace("/login-preview.html");
  });
  $$("[data-action]").forEach(button => button.addEventListener("click", () => openModal(button.dataset.action.replace("new-", ""))));
  $("#modalForm").addEventListener("submit", saveModal);
  $("#closeModal").addEventListener("click", closeModal);
  $("#cancelModal").addEventListener("click", closeModal);
  $("#modalBackdrop").addEventListener("click", event => { if (event.target === event.currentTarget) closeModal(); });
  $("#settingsForm").addEventListener("submit", event => { event.preventDefault(); showToast("Preferences saved for this presentation."); });
  $$(".map-category-button").forEach(button => button.addEventListener("click", () => {
    state.mapFilters.category = button.dataset.mapCategory;
    renderLocations();
  }));
  $("#mapYearFilter")?.addEventListener("change", event => { state.mapFilters.year = event.target.value; renderLocations(); });
  $("#mapDateFilter")?.addEventListener("change", event => { state.mapFilters.exactDate = event.target.value; renderLocations(); });
  $("#mapLocationFilter")?.addEventListener("change", event => { state.mapFilters.locationId = event.target.value; renderLocations(); });
  $("#resetMapFilters")?.addEventListener("click", () => {
    state.mapFilters = { year: "", exactDate: "", locationId: "", category: "all" };
    ["mapYearFilter", "mapDateFilter", "mapLocationFilter"].forEach(id => {
      if ($(`#${id}`)) $(`#${id}`).value = "";
    });
    renderLocations();
  });
  document.addEventListener("keydown", event => { if (event.key === "Escape" && !$("#modalBackdrop").hidden) closeModal(); });
  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const data = button.dataset;
    if (data.editRecord) openModal("record", state.records.find(item => item.id === Number(data.editRecord)));
    if (data.deleteRecord) deleteItem("record", data.deleteRecord);
    if (data.sortRecords) {
      if (state.recordSort.key === data.sortRecords) {
        state.recordSort.direction = state.recordSort.direction === "asc" ? "desc" : "asc";
      } else {
        state.recordSort.key = data.sortRecords;
        state.recordSort.direction = ["species", "location"].includes(data.sortRecords) ? "asc" : "desc";
      }
      renderRecords();
    }
    if (data.editLocation) openModal("location", state.locations.find(item => item.id === Number(data.editLocation)));
    if (data.deleteLocation) deleteItem("location", data.deleteLocation);
    if (data.editSpecies) openModal("species", state.species.find(item => item.id === Number(data.editSpecies)));
    if (data.deleteSpecies) deleteItem("species", data.deleteSpecies);
    if (data.viewSpecies) openModal("speciesInfo", state.species.find(item => item.id === Number(data.viewSpecies)));
    if (data.viewRecord) openModal("activity", state.records.find(item => item.id === Number(data.viewRecord)));
    if (data.viewMonitoringHistory) openMonitoringHistory(state.records.find(item => item.id === Number(data.viewMonitoringHistory)));
    if (data.monitorRecord) openModal("monitoring", state.records.find(item => item.id === Number(data.monitorRecord)));
    if (data.export === "PDF") exportReportPdf();
    if (data.export === "CSV") exportReportCsv();
  });
}

function initialize() {
  $("#todayLabel").textContent = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  bindEvents();
  renderAll();
  window.setInterval(updateDashboardGreeting, 60_000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateDashboardGreeting();
  });
}

initialize();