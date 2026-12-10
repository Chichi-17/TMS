const state = {
  records: [
    { id: 1, plantedOn: "2024-06-12", year: 2024, locationId: 1, speciesId: 1, quantity: 500, alive: 420, dead: 80, replaced: 0, notes: "Initial community planting day" },
    { id: 2, plantedOn: "2024-08-04", year: 2024, locationId: 2, speciesId: 2, quantity: 280, alive: 225, dead: 45, replaced: 10, notes: "Riverbank rehabilitation" },
    { id: 3, plantedOn: "2023-06-16", year: 2023, locationId: 3, speciesId: 3, quantity: 350, alive: 245, dead: 95, replaced: 10, notes: "Watershed restoration" },
    { id: 4, plantedOn: "2025-03-22", year: 2025, locationId: 1, speciesId: 1, quantity: 420, alive: 390, dead: 30, replaced: 0, notes: "School grounds and nearby trail" }
  ],
  locations: [
    { id: 1, siteName: "Riverside Reforestation", barangay: "Brgy Cansuso", municipality: "San Isidro", latitude: 14.5995, longitude: 120.9842 },
    { id: 2, siteName: "East Ridge Watershed", barangay: "Brgy Sumucab", municipality: "San Isidro", latitude: 15.1450, longitude: 120.5887 },
    { id: 3, siteName: "Community Greenbelt", barangay: "Brgy Caliraya", municipality: "Santa Elena", latitude: 13.6218, longitude: 123.1948 }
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
  filters: { year: "", locationId: "" },
  modal: null,
  map: null,
  markers: null,
  nextId: 20,
  toastTimer: null
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const number = value => new Intl.NumberFormat().format(Number(value || 0));
const speciesById = id => state.species.find(item => item.id === Number(id));
const locationById = id => state.locations.find(item => item.id === Number(id));
const living = record => Number(record.alive) + Number(record.replaced);
const activeRecords = () => state.records.filter(record => !record.archived);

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
  locationSelect.innerHTML = `<option value="">All locations</option>${state.locations.filter(item => !item.archived).map(item => `<option value="${item.id}">${escapeHtml(`${item.siteName} · ${item.barangay}`)}</option>`).join("")}`;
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

  const years = [...new Set(records.map(record => Number(record.year)))].sort((a, b) => a - b);
  const yearData = years.map(year => records.filter(record => Number(record.year) === year).reduce((sum, record) => ({
    year, planted: sum.planted + Number(record.quantity), living: sum.living + living(record)
  }), { year, planted: 0, living: 0 }));
  const maxYear = Math.max(1, ...yearData.map(row => row.planted));
  $("#yearChart").innerHTML = yearData.length ? yearData.map(row => `<div class="year-bar-group" title="${row.year}: ${number(row.living)} living of ${number(row.planted)} planted"><small>${Math.round(row.living / row.planted * 100)}%</small><div class="year-bar" style="height:${Math.max(2, row.planted / maxYear * 100)}%"></div><div class="year-bar living" style="height:${Math.max(2, row.living / maxYear * 100)}%"></div><label>${row.year}</label></div>`).join("") : `<div class="empty-state">No records match these filters.</div>`;

  const locationData = state.locations.filter(item => !item.archived).map(location => ({
    location,
    planted: records.filter(record => Number(record.locationId) === location.id).reduce((total, record) => total + Number(record.quantity), 0)
  })).sort((a, b) => b.planted - a.planted).slice(0, 5);
  const maxLocation = Math.max(1, ...locationData.map(item => item.planted));
  $("#locationBars").innerHTML = locationData.length ? locationData.map(item => `<div class="location-row"><span class="location-name" title="${escapeHtml(item.location.siteName)}">${escapeHtml(item.location.siteName)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(item.planted ? 3 : 0, item.planted / maxLocation * 100)}%"></div></div><span class="location-count">${number(item.planted)}</span></div>`).join("") : `<div class="empty-state">No location data.</div>`;
  const recent = [...records].sort((a, b) => b.plantedOn.localeCompare(a.plantedOn)).slice(0, 6);
  $("#recentRows").innerHTML = recent.length ? recent.map(record => `<tr><td>${formatDate(record.plantedOn)}</td><td>${escapeHtml(speciesById(record.speciesId)?.name || "Archived species")}</td><td>${escapeHtml(locationById(record.locationId)?.barangay || "Archived site")}</td><td>${record.year}</td><td>${number(record.quantity)}</td><td><span class="status-pill">${number(living(record))}</span></td><td><span class="status-tag">${record.dead ? "Monitoring" : "On track"}</span></td></tr>`).join("") : `<tr><td colspan="7" class="empty-cell">No planting records match the selected filters.</td></tr>`;
}

function renderRecords() {
  const search = $("#recordSearch")?.value || "";
  const rows = filteredRecords(search).sort((a, b) => b.plantedOn.localeCompare(a.plantedOn));
  $("#recordSummary").textContent = `${rows.length} visible planting record${rows.length === 1 ? "" : "s"} · sample data`;
  $("#recordRows").innerHTML = rows.length ? rows.map(record => {
    const species = speciesById(record.speciesId);
    const location = locationById(record.locationId);
    return `<tr><td>${formatDate(record.plantedOn)}</td><td>${escapeHtml(species?.name || "Archived species")}</td><td>${escapeHtml(`${location?.siteName || "Archived site"}, ${location?.barangay || ""}`)}</td><td>${record.year}</td><td>${number(record.quantity)}</td><td><span class="status-pill">${number(record.alive)}</span></td><td><span class="status-pill dead">${number(record.dead)}</span></td><td><span class="status-pill replaced">${number(record.replaced)}</span></td><td><div class="row-actions"><button class="mini-button" title="Edit record" aria-label="Edit record" data-edit-record="${record.id}"><svg><use href="#i-edit"/></svg></button><button class="mini-button danger" title="Archive record" aria-label="Archive record" data-archive-record="${record.id}"><svg><use href="#i-archive"/></svg></button></div></td></tr>`;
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
  const locations = state.locations.filter(item => !item.archived);
  $("#siteCountLabel").textContent = `${locations.length} registered planting sites`;
  $("#siteList").innerHTML = locations.map(location => {
    const planted = activeRecords().filter(record => record.locationId === location.id).reduce((total, record) => total + Number(record.quantity), 0);
    return `<div class="site-item"><span class="site-controls"><span class="site-pin"><svg><use href="#i-pin"/></svg></span><span class="row-actions"><button class="mini-button" title="Edit location" aria-label="Edit location" data-edit-location="${location.id}"><svg><use href="#i-edit"/></svg></button><button class="mini-button danger" title="Archive location" aria-label="Archive location" data-archive-location="${location.id}"><svg><use href="#i-archive"/></svg></button></span></span><span class="site-content"><span class="site-details"><strong>${escapeHtml(location.siteName)}</strong><small>${escapeHtml(`${location.barangay}, ${location.municipality}`)} · ${Number(location.latitude).toFixed(4)}, ${Number(location.longitude).toFixed(4)}</small></span></span><span class="site-trees">${number(planted)} trees</span></div>`;
  }).join("") || `<div class="empty-state">No locations registered.</div>`;
  renderMap();
}

function renderMap() {
  const element = $("#siteMap");
  if (!window.L) {
    element.innerHTML = `<div class="map-placeholder">Map preview needs an internet connection. Coordinates remain available in the site list.</div>`;
    return;
  }
  if (!state.map) {
    element.innerHTML = "";
    state.map = L.map(element, { scrollWheelZoom: false }).setView([14.2, 121.4], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "&copy; OpenStreetMap contributors" }).addTo(state.map);
    state.markers = L.featureGroup().addTo(state.map);
  }
  state.markers.clearLayers();
  const sites = state.locations.filter(item => !item.archived);
  for (const site of sites) {
    const marker = L.marker([site.latitude, site.longitude]);
    marker.bindPopup(`<strong>${escapeHtml(site.siteName)}</strong><br>${escapeHtml(`${site.barangay}, ${site.municipality}`)}`);
    state.markers.addLayer(marker);
  }
  if (sites.length) state.map.fitBounds(state.markers.getBounds().pad(.18), { maxZoom: 12 });
  setTimeout(() => state.map.invalidateSize(), 60);
}

function renderSpecies() {
  $("#speciesGrid").innerHTML = state.species.filter(item => !item.archived).map(item => {
    const planted = activeRecords().filter(record => record.speciesId === item.id).reduce((sum, record) => sum + Number(record.quantity), 0);
    return `<article class="species-card"><div class="species-card-top"><span class="species-icon"><svg><use href="#i-tree"/></svg></span><div class="row-actions"><button class="mini-button" title="Edit species" aria-label="Edit species" data-edit-species="${item.id}"><svg><use href="#i-edit"/></svg></button><button class="mini-button danger" title="Archive species" aria-label="Archive species" data-archive-species="${item.id}"><svg><use href="#i-archive"/></svg></button></div></div><h2>${escapeHtml(item.name)}</h2><em>${escapeHtml(item.scientificName || "Scientific name not added")}</em><p>${escapeHtml(item.description || "No description provided.")}</p><div class="species-meta"><span>In planting records</span><strong>${number(planted)} trees</strong></div></article>`;
  }).join("") || `<article class="panel empty-state">No species in the catalog.</article>`;
}

function renderStatus() {
  const records = activeRecords();
  const totals = records.reduce((sum, row) => ({ alive: sum.alive + Number(row.alive), dead: sum.dead + Number(row.dead), replaced: sum.replaced + Number(row.replaced) }), { alive: 0, dead: 0, replaced: 0 });
  $("#statusSummary").innerHTML = `<div class="status-card"><i class="status-count-mark"></i><span><strong>${number(totals.alive)}</strong><small>Alive trees</small></span></div><div class="status-card dead"><i class="status-count-mark"></i><span><strong>${number(totals.dead)}</strong><small>Dead trees</small></span></div><div class="status-card replaced"><i class="status-count-mark"></i><span><strong>${number(totals.replaced)}</strong><small>Replaced trees</small></span></div>`;
  $("#statusRows").innerHTML = records.map(record => `<tr><td>${record.year} batch</td><td>${escapeHtml(speciesById(record.speciesId)?.name || "Archived species")}</td><td>${escapeHtml(locationById(record.locationId)?.siteName || "Archived site")}</td><td><span class="status-pill">${number(record.alive)}</span></td><td><span class="status-pill dead">${number(record.dead)}</span></td><td><span class="status-pill replaced">${number(record.replaced)}</span></td><td><button class="button button-outline" data-update-status="${record.id}">Update status</button></td></tr>`).join("");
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
    const row = groups.get(key) || { year: record.year, location: location?.siteName || "Archived site", species: species?.name || "Archived species", planted: 0, living: 0, dead: 0, replaced: 0 };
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
    const row = groups.get(key) || { year: record.year, location: location?.siteName || "Archived site", planted: 0, living: 0, dead: 0, replaced: 0 };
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
  if (type === "select") {
    return `<label class="field${wide}">${label}<select name="${name}" ${required}>${(options.choices || []).map(item => `<option value="${escapeHtml(item.value)}" ${String(item.value) === String(value) ? "selected" : ""}>${escapeHtml(item.label)}</option>`).join("")}</select></label>`;
  }
  if (type === "textarea") return `<label class="field${wide}">${label}<textarea name="${name}" rows="3" ${required}>${escapeHtml(value)}</textarea></label>`;
  return `<label class="field${wide}">${label}<input name="${name}" type="${type}" value="${escapeHtml(value)}" ${required} ${options.min != null ? `min="${options.min}"` : ""} ${options.max != null ? `max="${options.max}"` : ""} ${options.step ? `step="${options.step}"` : ""} placeholder="${options.placeholder || ""}"></label>`;
}

function openModal(kind, item = null) {
  state.modal = { kind, item };
  const fields = $("#modalFields");
  const today = new Date().toISOString().slice(0, 10);
  if (kind === "record") {
    $("#modalTitle").textContent = item ? "Edit planting record" : "Add planting record";
    $("#modalEyebrow").textContent = "PLANTING DATA";
    fields.innerHTML = field("Planting year", "year", "number", item?.year || new Date().getFullYear(), { min: 1900, max: 2200 }) + field("Planting date", "plantedOn", "date", item?.plantedOn || today) + field("Location", "locationId", "select", item?.locationId || state.locations[0]?.id, { choices: state.locations.filter(site => !site.archived).map(site => ({ value: site.id, label: `${site.siteName}, ${site.barangay}` })) }) + field("Tree species", "speciesId", "select", item?.speciesId || state.species[0]?.id, { choices: state.species.filter(species => !species.archived).map(species => ({ value: species.id, label: species.name })) }) + field("Total planted", "quantity", "number", item?.quantity || 1, { min: 1, max: 50000 }) + field("Notes", "notes", "textarea", item?.notes || "", { required: false, wide: true });
  } else if (kind === "location") {
    $("#modalTitle").textContent = item ? "Edit planting location" : "Add planting location";
    $("#modalEyebrow").textContent = "FIELD SITES";
    fields.innerHTML = field("Site name", "siteName", "text", item?.siteName || "") + field("Barangay", "barangay", "text", item?.barangay || "") + field("Municipality", "municipality", "text", item?.municipality || "") + field("Latitude", "latitude", "number", item?.latitude ?? "", { required: false, min: -90, max: 90, step: "any", placeholder: "e.g. 14.5995" }) + field("Longitude", "longitude", "number", item?.longitude ?? "", { required: false, min: -180, max: 180, step: "any", placeholder: "e.g. 120.9842" });
  } else if (kind === "species") {
    $("#modalTitle").textContent = item ? "Edit tree species" : "Add tree species";
    $("#modalEyebrow").textContent = "SPECIES CATALOG";
    fields.innerHTML = field("Common name", "name", "text", item?.name || "") + field("Scientific name", "scientificName", "text", item?.scientificName || "", { required: false }) + field("Description", "description", "textarea", item?.description || "", { required: false, wide: true });
  } else if (kind === "schedule") {
    $("#modalTitle").textContent = "Schedule inspection";
    $("#modalEyebrow").textContent = "FIELD MONITORING";
    fields.innerHTML = field("Inspection title", "title", "text", "") + field("Inspection date", "date", "date", today) + field("Location", "locationId", "select", state.locations[0]?.id, { choices: [{ value: "", label: "All locations" }, ...state.locations.filter(site => !site.archived).map(site => ({ value: site.id, label: `${site.siteName}, ${site.barangay}` }))] }) + field("Field notes", "notes", "textarea", "", { required: false, wide: true });
  } else if (kind === "status") {
    const record = item;
    $("#modalTitle").textContent = "Update tree status";
    $("#modalEyebrow").textContent = `${record.year} PLANTING BATCH`;
    const choices = ["alive", "dead", "replaced"].filter(status => record[status] > 0).map(status => ({ value: status, label: `${status[0].toUpperCase()}${status.slice(1)} (${record[status]})` }));
    fields.innerHTML = field("Current status", "fromStatus", "select", choices[0]?.value, { choices }) + field("New status", "toStatus", "select", "dead", { choices: ["alive", "dead", "replaced"].map(status => ({ value: status, label: `${status[0].toUpperCase()}${status.slice(1)}` })) }) + field("Number of trees", "quantity", "number", 1, { min: 1, max: record.quantity }) + field("Observation", "notes", "textarea", "", { required: false, wide: true });
  }
  $("#modalBackdrop").hidden = false;
  $("#modalFields input, #modalFields select")?.focus();
}

function closeModal() {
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
  const { kind, item } = state.modal;
  const value = formValues(event.currentTarget);
  if (kind === "record") {
    if (item) {
      const nonAlive = item.dead + item.replaced;
      if (value.quantity < nonAlive) return showToast("Total planted cannot be lower than trees already marked dead or replaced.", true);
      item.quantity = value.quantity;
      item.alive = value.quantity - nonAlive;
      Object.assign(item, value);
    } else state.records.push({ id: state.nextId++, ...value, alive: value.quantity, dead: 0, replaced: 0, notes: value.notes || "" });
  }
  if (kind === "location") {
    value.latitude = value.latitude ?? 14.2;
    value.longitude = value.longitude ?? 121.4;
    if (item) Object.assign(item, value); else state.locations.push({ id: state.nextId++, ...value });
  }
  if (kind === "species") {
    if (item) Object.assign(item, value); else state.species.push({ id: state.nextId++, ...value });
  }
  if (kind === "schedule") state.schedules.push({ id: state.nextId++, ...value, status: "scheduled" });
  if (kind === "status") {
    const quantity = Number(value.quantity);
    if (quantity < 1 || quantity > item[value.fromStatus]) return showToast("Enter a tree count available in the selected current status.", true);
    if (value.fromStatus === value.toStatus) return showToast("Choose a different new status.", true);
    item[value.fromStatus] -= quantity;
    item[value.toStatus] += quantity;
    item.notes = value.notes || item.notes;
  }
  closeModal();
  renderAll();
  showToast(kind === "status" ? "Sample tree status updated." : item ? "Changes saved in this prototype." : "Sample item added.");
}

function archiveItem(kind, id) {
  const label = kind === "record" ? "planting record" : kind;
  if (!confirm(`Archive this ${label}?`)) return;
  const collection = kind === "record" ? state.records : kind === "location" ? state.locations : state.species;
  const item = collection.find(row => row.id === Number(id));
  if (item) item.archived = true;
  renderAll();
  showToast(`${label[0].toUpperCase()}${label.slice(1)} archived in this prototype.`);
}

function bindEvents() {
  $$(".nav-link").forEach(button => button.addEventListener("click", () => setPage(button.dataset.page)));
  $$('[data-nav]').forEach(button => button.addEventListener("click", () => setPage(button.dataset.nav)));
  $("#filterYear").addEventListener("change", event => { state.filters.year = event.target.value; renderAll(); });
  $("#filterLocation").addEventListener("change", event => { state.filters.locationId = event.target.value; renderAll(); });
  $("#recordSearch").addEventListener("input", renderRecords);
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
    if (data.archiveRecord) archiveItem("record", data.archiveRecord);
    if (data.editLocation) openModal("location", state.locations.find(item => item.id === Number(data.editLocation)));
    if (data.archiveLocation) archiveItem("location", data.archiveLocation);
    if (data.editSpecies) openModal("species", state.species.find(item => item.id === Number(data.editSpecies)));
    if (data.archiveSpecies) archiveItem("species", data.archiveSpecies);
    if (data.updateStatus) openModal("status", state.records.find(item => item.id === Number(data.updateStatus)));
    if (data.completeSchedule) {
      const schedule = state.schedules.find(item => item.id === Number(data.completeSchedule));
      if (schedule) schedule.status = "completed";
      renderSchedule();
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

const enlargedFontElements = new WeakSet();

function increaseFontSizes(root) {
  const elements = root instanceof HTMLElement
    ? [root, ...root.querySelectorAll("*")]
    : [...root.querySelectorAll("*")];
  const originalSizes = elements.map(element => ({
    element,
    fontSize: parseFloat(getComputedStyle(element).fontSize)
  }));

  originalSizes.forEach(({ element, fontSize }) => {
    if (element instanceof HTMLElement && !enlargedFontElements.has(element) && Number.isFinite(fontSize)) {
      enlargedFontElements.add(element);
      element.style.fontSize = `${fontSize + 2}px`;
    }
  });
}

increaseFontSizes(document.body);

const fontSizeObserver = new MutationObserver(mutations => {
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      if (node instanceof HTMLElement) increaseFontSizes(node);
    });
  });
});

fontSizeObserver.observe(document.body, { childList: true, subtree: true });

initialize();