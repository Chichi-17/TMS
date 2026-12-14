const state = {
  records: [
    { id: 1, plantedOn: "2024-06-12", year: 2024, locationId: 1, speciesId: 1, quantity: 500, alive: 420, dead: 80, replaced: 0, notes: "Initial community planting day" },
    { id: 2, plantedOn: "2024-08-04", year: 2024, locationId: 2, speciesId: 2, quantity: 280, alive: 225, dead: 45, replaced: 10, notes: "Riverbank rehabilitation" },
    { id: 3, plantedOn: "2023-06-16", year: 2023, locationId: 3, speciesId: 3, quantity: 350, alive: 245, dead: 95, replaced: 10, notes: "Watershed restoration" },
    { id: 4, plantedOn: "2025-03-22", year: 2025, locationId: 1, speciesId: 1, quantity: 420, alive: 390, dead: 30, replaced: 0, notes: "School grounds and nearby trail" }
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
  schedules: [
    { id: 1, title: "Quarterly survival count", date: "2026-12-10", locationId: 1, status: "scheduled", notes: "Count living trees and inspect guards." },
    { id: 2, title: "Watershed site inspection", date: "2026-12-15", locationId: 2, status: "scheduled", notes: "Check erosion control and replacement areas." },
    { id: 3, title: "Greenbelt follow-up", date: "2026-11-27", locationId: 3, status: "completed", notes: "Seedling growth is steady after recent rain." }
  ],
  programGoal: 2000,
  activity: [
    { type: "inspection", title: "Field inspection completed", detail: "Greenbelt follow-up · Community Greenbelt", occurredAt: "2026-11-27T09:00:00" },
    { type: "planting", title: "Planting batch recorded", detail: "420 Narra · Riverside Reforestation", occurredAt: "2025-03-22T09:00:00" },
    { type: "planting", title: "Planting batch recorded", detail: "280 Mahogany · East Ridge Watershed", occurredAt: "2024-08-04T09:00:00" }
  ],
  filters: { year: "", locationId: "" },
  recordSort: { key: "plantedOn", direction: "desc" },
  modal: null,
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
const living = record => Number(record.alive) + Number(record.replaced);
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
    const species = speciesById(record.speciesId);
    return (!state.filters.year || Number(record.year) === Number(state.filters.year))
      && (!state.filters.locationId || Number(record.locationId) === Number(state.filters.locationId))
      && (!query || `${location?.siteName} ${location?.barangay} ${species?.name} ${record.year}`.toLowerCase().includes(query));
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
  const records = filteredRecords();
  const totals = records.reduce((sum, record) => ({
    planted: sum.planted + Number(record.quantity), living: sum.living + living(record), dead: sum.dead + Number(record.dead)
  }), { planted: 0, living: 0, dead: 0 });
  const survival = totals.planted ? totals.living / totals.planted * 100 : 0;
  $("#totalPlanted").textContent = number(totals.planted);
  $("#totalLiving").textContent = number(totals.living);
  $("#totalDead").textContent = number(totals.dead);
  $("#survivalRate").innerHTML = `${survival.toFixed(1)}<small>%</small>`;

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
  $("#yearChart").innerHTML = yearData.length ? yearData.map(row => `<div class="year-bar-group" title="${row.year}: ${number(row.living)} living of ${number(row.planted)} planted"><div class="year-bar" style="height:${Math.max(2, row.planted / chartMax * 100)}%"><span class="bar-value">${number(row.planted)}</span></div><div class="year-bar living" style="height:${Math.max(2, row.living / chartMax * 100)}%"></div><label>${row.year}</label></div>`).join("") : `<div class="empty-state">No records match these filters.</div>`;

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
  const latestNote = state.schedules
    .filter(item => item.status === "completed" && item.notes)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  $("#dashboardNoteTitle").textContent = latestNote?.title || "No field notes yet";
  $("#dashboardNoteText").textContent = latestNote?.notes || "No field notes recorded yet.";
  $("#dashboardNoteMeta").textContent = latestNote
    ? `${formatDate(latestNote.date)} · ${locationById(latestNote.locationId)?.barangay || "All locations"}`
    : "";
  const recent = [...records].sort((a, b) => b.plantedOn.localeCompare(a.plantedOn)).slice(0, 6);
  $("#recentRows").innerHTML = recent.length ? recent.map(record => `<tr><td>${formatDate(record.plantedOn)}</td><td>${escapeHtml(speciesById(record.speciesId)?.name || "Deleted species")}</td><td>${escapeHtml(locationById(record.locationId)?.barangay || "Deleted site")}</td><td>${record.year}</td><td>${number(record.quantity)}</td><td><span class="status-pill">${number(living(record))}</span></td><td><span class="status-tag">${record.dead ? "Monitoring" : "On track"}</span></td></tr>`).join("") : `<tr><td colspan="7" class="empty-cell">No planting records match the selected filters.</td></tr>`;
}

function renderActivity() {
  const icons = {
    planting: "i-sprout",
    inspection: "i-calendar",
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
    const species = speciesById(record.speciesId);
    const location = locationById(record.locationId);
    addActivity("planting", `Planting record ${item ? "updated" : "added"}`, `${number(record.quantity)} ${species?.name || "trees"} · ${location?.siteName || "Deleted site"}`);
  } else if (kind === "location") {
    addActivity("location", `Planting location ${item ? "updated" : "added"}`, `${value.siteName} · ${value.barangay}`);
  } else if (kind === "species") {
    addActivity("species", `Tree species ${item ? "updated" : "added"}`, value.scientificName ? `${value.name} · ${value.scientificName}` : value.name);
  } else if (kind === "schedule") {
    const location = locationById(value.locationId);
    addActivity("inspection", "Inspection scheduled", `${value.title} · ${location?.siteName || "All locations"}`);
  } else if (kind === "status") {
    const species = speciesById(item.speciesId);
    addActivity("status", "Tree status updated", `${number(value.quantity)} ${species?.name || "trees"} · ${value.fromStatus} → ${value.toStatus}`);
  }
}

function renderRecords() {
  const search = $("#recordSearch")?.value || "";
  const sortValues = {
    plantedOn: record => record.plantedOn,
    species: record => speciesById(record.speciesId)?.name || "Deleted species",
    location: record => {
      const location = locationById(record.locationId);
      return `${location?.siteName || "Deleted site"}, ${location?.barangay || ""}`;
    },
    year: record => Number(record.year),
    quantity: record => Number(record.quantity),
    alive: record => Number(record.alive),
    dead: record => Number(record.dead),
    replaced: record => Number(record.replaced)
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
  $("#recordSummary").textContent = `${rows.length} visible planting record${rows.length === 1 ? "" : "s"} · sample data`;
  $("#recordRows").innerHTML = rows.length ? rows.map(record => {
    const species = speciesById(record.speciesId);
    const location = locationById(record.locationId);
    return `<tr><td data-label="Planting date"><span class="record-cell-label">Planting date</span>${formatDate(record.plantedOn)}</td><td data-label="Species"><span class="record-cell-label">Species</span>${escapeHtml(species?.name || "Deleted species")}</td><td data-label="Location"><span class="record-cell-label">Location</span>${escapeHtml(`${location?.siteName || "Deleted site"}, ${location?.barangay || ""}`)}</td><td data-label="Year"><span class="record-cell-label">Year</span>${record.year}</td><td data-label="Planted"><span class="record-cell-label">Planted</span>${number(record.quantity)}</td><td data-label="Alive"><span class="record-cell-label">Alive</span><span class="status-pill" aria-label="Alive trees: ${number(record.alive)}">${number(record.alive)}</span></td><td data-label="Dead"><span class="record-cell-label">Dead</span><span class="status-pill dead" aria-label="Dead trees: ${number(record.dead)}">${number(record.dead)}</span></td><td data-label="Replaced"><span class="record-cell-label">Replaced</span><span class="status-pill replaced" aria-label="Replaced trees: ${number(record.replaced)}">${number(record.replaced)}</span></td><td class="record-actions-cell" data-label="Actions"><div class="row-actions"><button class="mini-button" title="Edit record" aria-label="Edit record" data-edit-record="${record.id}"><svg><use href="#i-edit"/></svg></button><button class="mini-button danger" title="Delete record" aria-label="Delete record" data-delete-record="${record.id}"><svg><use href="#i-trash"/></svg></button></div></td></tr>`;
  }).join("") : `<tr><td colspan="9" class="empty-cell">No matching records.</td></tr>`;
}

function yearSummary(records = activeRecords()) {
  const years = [...new Set(records.map(record => Number(record.year)))].sort((a, b) => b - a);
  return years.map(year => {
    const group = records.filter(record => Number(record.year) === year);
    return group.reduce((sum, record) => ({
      year, entries: sum.entries + 1, planted: sum.planted + Number(record.quantity), living: sum.living + living(record),
      dead: sum.dead + Number(record.dead), replaced: sum.replaced + Number(record.replaced)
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
  $("#siteCountLabel").textContent = `${locations.length} registered planting sites`;
  $("#siteList").innerHTML = locations.map(location => {
    const planted = activeRecords().filter(record => record.locationId === location.id).reduce((total, record) => total + Number(record.quantity), 0);
    const coordinates = hasCoordinates(location) ? `${Number(location.latitude).toFixed(4)}, ${Number(location.longitude).toFixed(4)}` : "Coordinates not set";
    return `<div class="site-item"><span class="site-pin"><svg><use href="#i-pin"/></svg></span><span class="site-details"><strong>${escapeHtml(location.siteName)}</strong><small>${escapeHtml(location.barangay)} · ${coordinates}</small></span><span class="site-trees">${number(planted)} trees</span><span class="row-actions"><button class="mini-button" title="Edit location" aria-label="Edit location" data-edit-location="${location.id}"><svg><use href="#i-edit"/></svg></button><button class="mini-button danger" title="Delete location" aria-label="Delete location" data-delete-location="${location.id}"><svg><use href="#i-trash"/></svg></button></span></div>`;
  }).join("") || `<div class="empty-state">No locations registered.</div>`;
  renderMap();
}

function renderMap() {
  const element = $("#siteMap");
  if (!window.L) {
    element.innerHTML = `<div class="map-placeholder">Map preview needs an internet connection. Coordinates remain available in the site list.</div>`;
    return;
  }
  const sites = state.locations.filter(hasCoordinates);
  if (!sites.length) {
    if (state.map) {
      state.map.remove();
      state.map = null;
      state.markers = null;
    }
    element.innerHTML = `<div class="map-placeholder">No site coordinates yet. Add a pin on the map when creating or editing a location.</div>`;
    return;
  }
  if (!state.map) {
    element.innerHTML = "";
    state.map = L.map(element, { scrollWheelZoom: false }).setView([14.2, 121.4], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "&copy; OpenStreetMap contributors" }).addTo(state.map);
    state.markers = L.featureGroup().addTo(state.map);
  }
  state.markers.clearLayers();
  for (const site of sites) {
    const marker = L.marker([Number(site.latitude), Number(site.longitude)]);
    marker.bindPopup(`<strong>${escapeHtml(site.siteName)}</strong><br>${escapeHtml(site.barangay)}`);
    state.markers.addLayer(marker);
  }
  if (sites.length) state.map.fitBounds(state.markers.getBounds().pad(.18), { maxZoom: 12 });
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
    const planted = activeRecords().filter(record => record.speciesId === item.id).reduce((sum, record) => sum + Number(record.quantity), 0);
    return `<article class="species-card"><div class="species-card-top"><span class="species-icon"><svg><use href="#i-tree"/></svg></span><div class="row-actions"><button class="mini-button" title="Edit species" aria-label="Edit species" data-edit-species="${item.id}"><svg><use href="#i-edit"/></svg></button><button class="mini-button danger" title="Delete species" aria-label="Delete species" data-delete-species="${item.id}"><svg><use href="#i-trash"/></svg></button></div></div><h2>${escapeHtml(item.name)}</h2><em>${escapeHtml(item.scientificName || "Scientific name not added")}</em><p>${escapeHtml(item.description || "No description provided.")}</p><div class="species-meta"><span>In planting records</span><strong>${number(planted)} trees</strong></div></article>`;
  }).join("") || `<article class="panel empty-state">No species in the catalog.</article>`;
}

function renderStatus() {
  const records = activeRecords();
  const totals = records.reduce((sum, row) => ({ alive: sum.alive + Number(row.alive), dead: sum.dead + Number(row.dead), replaced: sum.replaced + Number(row.replaced) }), { alive: 0, dead: 0, replaced: 0 });
  $("#statusSummary").innerHTML = `<div class="status-card"><i class="status-count-mark"></i><span><strong>${number(totals.alive)}</strong><small>Alive trees</small></span></div><div class="status-card dead"><i class="status-count-mark"></i><span><strong>${number(totals.dead)}</strong><small>Dead trees</small></span></div><div class="status-card replaced"><i class="status-count-mark"></i><span><strong>${number(totals.replaced)}</strong><small>Replaced trees</small></span></div>`;
  $("#statusRows").innerHTML = records.map(record => `<tr><td>${record.year} batch</td><td>${escapeHtml(speciesById(record.speciesId)?.name || "Deleted species")}</td><td>${escapeHtml(locationById(record.locationId)?.siteName || "Deleted site")}</td><td><span class="status-pill">${number(record.alive)}</span></td><td><span class="status-pill dead">${number(record.dead)}</span></td><td><span class="status-pill replaced">${number(record.replaced)}</span></td><td><button class="button button-outline" data-update-status="${record.id}">Update status</button></td></tr>`).join("");
}

function renderSchedule() {
  const now = new Date();
  $("#scheduleMonth").textContent = now.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const schedules = [...state.schedules].sort((a, b) => a.date.localeCompare(b.date));
  $("#scheduleList").innerHTML = schedules.map(item => {
    const date = new Date(`${item.date}T00:00:00`);
    return `<div class="schedule-item"><span class="date-tile"><b>${date.getDate()}</b><small>${date.toLocaleDateString(undefined, { month: "short" })}</small></span><span class="schedule-copy"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(locationById(item.locationId)?.siteName || "All locations")} · ${date.getFullYear()}</small></span><span class="schedule-state ${item.status}">${escapeHtml(item.status)}</span>${item.status !== "completed" ? `<button class="mini-button" title="Mark inspection completed" aria-label="Mark inspection completed" data-complete-schedule="${item.id}">✓</button>` : ""}</div>`;
  }).join("");
  const notes = [...state.schedules].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  $("#inspectionNotes").innerHTML = notes.map(item => `<div class="inspection-note"><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.notes || "No field notes recorded yet.")}</p><small>${formatDate(item.date)} · ${escapeHtml(locationById(item.locationId)?.barangay || "All locations")}</small></div>`).join("");
}

function renderSurvival() {
  const groups = new Map();
  for (const record of filteredRecords()) {
    const location = locationById(record.locationId);
    const species = speciesById(record.speciesId);
    const key = `${record.year}-${record.locationId}-${record.speciesId}`;
    const row = groups.get(key) || { year: record.year, location: location?.siteName || "Deleted site", species: species?.name || "Deleted species", planted: 0, living: 0, dead: 0, replaced: 0 };
    row.planted += Number(record.quantity);
    row.living += living(record);
    row.dead += Number(record.dead);
    row.replaced += Number(record.replaced);
    groups.set(key, row);
  }
  $("#survivalRows").innerHTML = [...groups.values()].sort((a, b) => b.year - a.year).map(row => `<tr><td>${row.year}</td><td>${escapeHtml(row.location)}</td><td>${escapeHtml(row.species)}</td><td>${number(row.planted)}</td><td>${number(row.living)}</td><td>${number(row.dead)}</td><td>${number(row.replaced)}</td><td><span class="status-pill">${row.planted ? (row.living / row.planted * 100).toFixed(1) : "0.0"}%</span></td></tr>`).join("") || `<tr><td colspan="8" class="empty-cell">No survival records match these filters.</td></tr>`;
}

function reportSummary() {
  const groups = new Map();
  for (const record of filteredRecords()) {
    const location = locationById(record.locationId);
    const key = `${record.year}|${record.locationId}`;
    const row = groups.get(key) || { year: record.year, location: location?.siteName || "Deleted site", planted: 0, living: 0, dead: 0, replaced: 0 };
    row.planted += Number(record.quantity);
    row.living += living(record);
    row.dead += Number(record.dead);
    row.replaced += Number(record.replaced);
    groups.set(key, row);
  }
  return [...groups.values()].sort((a, b) => b.year - a.year);
}

function renderReport() {
  const rows = reportSummary();
  $("#reportRows").innerHTML = rows.map(row => `<tr><td>${row.year}</td><td>${escapeHtml(row.location)}</td><td>${number(row.planted)}</td><td>${number(row.living)}</td><td>${number(row.dead)}</td><td>${number(row.replaced)}</td><td>${row.planted ? (row.living / row.planted * 100).toFixed(1) : "0.0"}%</td></tr>`).join("") || `<tr><td colspan="7" class="empty-cell">No data for these filters.</td></tr>`;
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
  const rows = reportSummary();
  const headers = ["Year", "Location", "Planted", "Living", "Dead", "Replaced", "Survival rate"];
  const csvCell = value => {
    let text = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = [headers, ...rows.map(row => [
    row.year, row.location, row.planted, row.living, row.dead, row.replaced,
    `${row.planted ? (row.living / row.planted * 100).toFixed(1) : "0.0"}%`
  ])].map(row => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  downloadFile(blob, `tree-monitoring-report-${new Date().toISOString().slice(0, 10)}.csv`);
  showToast("Filtered summary downloaded as a CSV file for Excel.");
}

function reportPdf(rows) {
  const escapePdfText = value => String(value ?? "")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
  const text = (value, x, y, size, bold = false) => `BT /F${bold ? 2 : 1} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfText(value)}) Tj ET`;
  const line = (x1, y1, x2, y2) => `${x1} ${y1} m ${x2} ${y2} l S`;
  const edges = [40, 88, 300, 372, 438, 498, 566, 752];
  const header = ["Year", "Location", "Planted", "Living", "Dead", "Replaced", "Survival rate"];
  const printableRows = rows.length ? rows : [{ year: "", location: "No records match these filters.", planted: "", living: "", dead: "", replaced: "", rate: "" }];
  const pageRows = [];
  let page = [];
  let top = 510;
  const headerHeight = 25;
  const rowHeight = 22;
  const drawTableHeader = () => {
    page.push("0.91 0.96 0.91 rg");
    page.push(`${edges[0]} ${top - headerHeight} ${edges[edges.length - 1] - edges[0]} ${headerHeight} re f`);
    page.push("0.65 0.72 0.66 RG 0.6 w");
    page.push(line(edges[0], top, edges[edges.length - 1], top));
    page.push(line(edges[0], top - headerHeight, edges[edges.length - 1], top - headerHeight));
    header.forEach((label, index) => page.push(text(label, edges[index] + 5, top - 16, 8, true)));
    top -= headerHeight;
  };
  const startPage = () => {
    page = [
      text("Tree Monitoring System - Planting and Survival Report", 40, 568, 16, true),
      text(`Generated ${new Date().toLocaleDateString()}`, 40, 549, 9),
      text(`Filters: ${$("#filterYear").selectedOptions[0]?.textContent || "All years"} | ${$("#filterLocation").selectedOptions[0]?.textContent || "All locations"}`, 40, 534, 9),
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
    const values = [
      row.year,
      row.location,
      row.planted === "" ? "" : number(row.planted),
      row.living === "" ? "" : number(row.living),
      row.dead === "" ? "" : number(row.dead),
      row.replaced === "" ? "" : number(row.replaced),
      row.planted ? `${(row.living / row.planted * 100).toFixed(1)}%` : row.rate || ""
    ];
    values.forEach((value, index) => page.push(text(value, edges[index] + 5, top - 15, 8)));
    top -= rowHeight;
    page.push(line(edges[0], top, edges[edges.length - 1], top));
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
  const blob = reportPdf(reportSummary());
  downloadFile(blob, `tree-monitoring-report-${new Date().toISOString().slice(0, 10)}.pdf`);
  showToast("Filtered summary downloaded as a PDF.");
}

function renderAll() {
  renderFilters();
  renderDashboard();
  renderRecords();
  renderBatches();
  renderSpecies();
  renderStatus();
  renderSchedule();
  renderSurvival();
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

function renderModal(kind, item = null, directory = null) {
  closeLocationPickerMap();
  state.modal = { kind, item };
  const fields = $("#modalFields");
  const today = new Date().toISOString().slice(0, 10);
  if (kind === "record") {
    $("#modalTitle").textContent = item ? "Edit planting record" : "Add planting record";
    $("#modalEyebrow").textContent = "PLANTING DATA";
    fields.innerHTML = field("Planting year", "year", "number", item?.year || new Date().getFullYear(), { min: 1900, max: 2200 }) + field("Planting date", "plantedOn", "date", item?.plantedOn || today) + field("Location", "locationId", "select", item?.locationId || state.locations[0]?.id, { choices: state.locations.map(site => ({ value: site.id, label: `${site.siteName}, ${site.barangay}` })) }) + field("Tree species", "speciesId", "select", item?.speciesId || state.species[0]?.id, { choices: state.species.map(species => ({ value: species.id, label: species.name })) }) + field("Total planted", "quantity", "number", item?.quantity || 1, { min: 1, max: 50000 }) + field("Notes", "notes", "textarea", item?.notes || "", { required: false, wide: true });
  } else if (kind === "location") {
    $("#modalTitle").textContent = item ? "Edit planting location" : "Add planting location";
    $("#modalEyebrow").textContent = "FIELD SITES";
    fields.innerHTML = locationFields(item, directory);
    updateLocationDropdowns(directory, null, item);
  } else if (kind === "species") {
    $("#modalTitle").textContent = item ? "Edit tree species" : "Add tree species";
    $("#modalEyebrow").textContent = "SPECIES CATALOG";
    fields.innerHTML = field("Common name", "name", "text", item?.name || "") + field("Scientific name", "scientificName", "text", item?.scientificName || "", { required: false }) + field("Description", "description", "textarea", item?.description || "", { required: false, wide: true });
  } else if (kind === "schedule") {
    $("#modalTitle").textContent = "Schedule inspection";
    $("#modalEyebrow").textContent = "FIELD MONITORING";
    fields.innerHTML = field("Inspection title", "title", "text", "") + field("Inspection date", "date", "date", today) + field("Location", "locationId", "select", state.locations[0]?.id, { choices: [{ value: "", label: "All locations" }, ...state.locations.map(site => ({ value: site.id, label: `${site.siteName}, ${site.barangay}` }))] }) + field("Field notes", "notes", "textarea", "", { required: false, wide: true });
  } else if (kind === "status") {
    const record = item;
    $("#modalTitle").textContent = "Update tree status";
    $("#modalEyebrow").textContent = `${record.year} PLANTING BATCH`;
    const choices = ["alive", "dead", "replaced"].filter(status => record[status] > 0).map(status => ({ value: status, label: `${status[0].toUpperCase()}${status.slice(1)} (${record[status]})` }));
    fields.innerHTML = field("Current status", "fromStatus", "select", choices[0]?.value, { choices }) + field("New status", "toStatus", "select", "dead", { choices: ["alive", "dead", "replaced"].map(status => ({ value: status, label: `${status[0].toUpperCase()}${status.slice(1)}` })) }) + field("Number of trees", "quantity", "number", 1, { min: 1, max: record.quantity }) + field("Observation", "notes", "textarea", "", { required: false, wide: true });
  }
  $("#modalBackdrop").hidden = false;
  if (kind === "location") initializeLocationPicker(item);
  $("#modalFields input, #modalFields select")?.focus();
}

function closeModal() {
  closeLocationPickerMap();
  $("#modalBackdrop").hidden = true;
  $("#modalForm").reset();
  state.modal = null;
}

function formValues(form) {
  const values = Object.fromEntries(new FormData(form).entries());
  for (const key of ["year", "quantity", "locationId", "speciesId"]) if (values[key] !== undefined && values[key] !== "") values[key] = Number(values[key]);
  for (const key of ["latitude", "longitude"]) values[key] = values[key] === "" || values[key] === undefined ? null : Number(values[key]);
  if (values.locationId === "") values.locationId = null;
  return values;
}

function saveModal(event) {
  event.preventDefault();
  if (!state.modal) return;
  $$(".field-error", $("#modalFields")).forEach(error => {
    error.textContent = "";
    error.hidden = true;
  });
  $$("#modalFields [aria-invalid='true']").forEach(control => control.setAttribute("aria-invalid", "false"));
  const { kind, item } = state.modal;
  const value = formValues(event.currentTarget);
  if (kind === "record") {
    if (item) {
      const nonAlive = item.dead + item.replaced;
      if (value.quantity < nonAlive) return showFieldError("quantity", `Total planted must be at least ${nonAlive} to include trees already marked dead or replaced.`);
      item.quantity = value.quantity;
      item.alive = value.quantity - nonAlive;
      Object.assign(item, value);
    } else state.records.push({ id: state.nextId++, ...value, alive: value.quantity, dead: 0, replaced: 0, notes: value.notes || "" });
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
    if (item) Object.assign(item, value); else state.species.push({ id: state.nextId++, ...value });
  }
  if (kind === "schedule") state.schedules.push({ id: state.nextId++, ...value, status: "scheduled" });
  if (kind === "status") {
    const quantity = Number(value.quantity);
    if (quantity < 1 || quantity > item[value.fromStatus]) return showFieldError("quantity", `Enter a count from 1 to ${number(item[value.fromStatus])} for the selected current status.`);
    if (value.fromStatus === value.toStatus) return showFieldError("toStatus", "Choose a new status different from the current status.");
    item[value.fromStatus] -= quantity;
    item[value.toStatus] += quantity;
    item.notes = value.notes || item.notes;
  }
  trackSavedActivity(kind, item, value);
  closeModal();
  renderAll();
  const successMessages = {
    record: item ? "Planting record updated for this session." : "Planting record added for this session.",
    location: item ? "Planting location updated for this session." : "Planting location added for this session.",
    species: item ? "Tree species updated for this session." : "Tree species added for this session.",
    schedule: "Inspection scheduled for this session.",
    status: "Tree status updated for this session."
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
      ? state.records.filter(record => record.speciesId === item.id)
      : [];
  const relatedSchedules = kind === "location"
    ? state.schedules.filter(schedule => schedule.locationId === item.id)
    : [];
  const consequences = [];
  if (relatedRecords.length) consequences.push(`${relatedRecords.length} related planting record${relatedRecords.length === 1 ? "" : "s"}`);
  if (relatedSchedules.length) consequences.push(`${relatedSchedules.length} related inspection schedule${relatedSchedules.length === 1 ? "" : "s"}`);
  const impact = consequences.length ? `\n\nThis will also permanently delete ${consequences.join(" and ")}.` : "";
  if (!confirm(`Are you sure you want to delete this ${label}?${impact}\n\nThis action cannot be undone.`)) return;

  const species = kind === "record" ? speciesById(item.speciesId) : null;
  const location = kind === "record" ? locationById(item.locationId) : null;
  if (kind === "location") {
    state.records = state.records.filter(record => record.locationId !== item.id);
    state.schedules = state.schedules.filter(schedule => schedule.locationId !== item.id);
    if (Number(state.filters.locationId) === item.id) state.filters.locationId = "";
  } else if (kind === "species") {
    state.records = state.records.filter(record => record.speciesId !== item.id);
  }
  collection.splice(index, 1);
  if (state.filters.year && !state.records.some(record => Number(record.year) === Number(state.filters.year))) {
    state.filters.year = "";
  }
  const detail = kind === "record"
    ? `${number(item.quantity)} ${species?.name || "trees"} · ${location?.siteName || "Deleted site"}`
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
  $("#modalFields").addEventListener("input", event => clearFieldError(event.target));
  $("#modalFields").addEventListener("change", event => {
    clearFieldError(event.target);
    if (["latitude", "longitude"].includes(event.target.name)) updateLocationPickerFromInputs();
    if (["regionCode", "provinceCode", "cityMunicipalityCode"].includes(event.target.name)) {
      updateLocationDropdowns(psgcDirectory, event.target.name);
    }
  });
  $("#modalFields").addEventListener("click", event => {
    if (event.target.closest("#useCurrentLocation")) useCurrentLocation();
  });
  $("#modalFields").addEventListener("invalid", event => {
    if (event.target.name) showFieldError(event.target.name, event.target.validationMessage);
  }, true);
  $("#recordSort").addEventListener("change", event => {
    state.recordSort.key = event.target.value;
    state.recordSort.direction = ["species", "location"].includes(state.recordSort.key) ? "asc" : "desc";
    renderRecords();
  });
  $("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  $$("[data-action]").forEach(button => button.addEventListener("click", () => openModal(button.dataset.action.replace("new-", ""))));
  $("#modalForm").addEventListener("submit", saveModal);
  $("#closeModal").addEventListener("click", closeModal);
  $("#cancelModal").addEventListener("click", closeModal);
  $("#modalBackdrop").addEventListener("click", event => { if (event.target === event.currentTarget) closeModal(); });
  $("#settingsForm").addEventListener("submit", event => { event.preventDefault(); showToast("Preferences saved for this presentation."); });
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
    if (data.updateStatus) openModal("status", state.records.find(item => item.id === Number(data.updateStatus)));
    if (data.completeSchedule) {
      const schedule = state.schedules.find(item => item.id === Number(data.completeSchedule));
      if (schedule) {
        schedule.status = "completed";
        const location = locationById(schedule.locationId);
        addActivity("inspection", "Inspection completed", `${schedule.title} · ${location?.siteName || "All locations"}`);
      }
      renderSchedule();
      renderDashboard();
      showToast("Inspection marked completed in this prototype.");
    }
    if (data.export === "PDF") exportReportPdf();
    if (data.export === "CSV") exportReportCsv();
  });
}

function initialize() {
  $("#todayLabel").textContent = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  bindEvents();
  renderAll();
}

initialize();