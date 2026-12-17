/**
 * View 1: Zoom.Earth-Style Interactive Leaflet Satellite Map + Animated SW Monsoon Wind/Plume Overlay + 72-Hr Forecast.
 */

import {
  FORECAST_STATE,
  HAZE_DATA,
  STATIONS_META,
  forecast72h,
  ipuColor,
} from "./dataset.js";

const PRESETS = {
  severe: { hs: 650, wind: 26, dry: 85, rain: 0 },
  moderate: { hs: 320, wind: 18, dry: 50, rain: 4 },
  seeding: { hs: 650, wind: 24, dry: 80, rain: 38 },
  clean: { hs: 75, wind: 10, dry: 15, rain: 42 },
};

const AREA_VIEWS = {
  all: { center: [2.8, 107.8], zoom: 5, station: null },
  kl: { center: [3.15, 101.68], zoom: 11, station: "Batu Muda, KL" },
  selangor: { center: [3.02, 101.50], zoom: 11, station: "Johan Setia, Klang" },
  johor: { center: [1.50, 103.74], zoom: 11, station: "Larkin, Johor Bahru" },
  melaka: { center: [2.20, 102.25], zoom: 11, station: "Bandaraya Melaka" },
  penang: { center: [5.39, 100.38], zoom: 11, station: "Seberang Perai" },
  sarawak: { center: [1.56, 110.35], zoom: 11, station: "Kuching" },
  sabah: { center: [5.98, 116.07], zoom: 11, station: "Kota Kinabalu" },
  sumatra: { center: [0.35, 102.1], zoom: 7, station: "Johan Setia, Klang" },
  kalimantan: { center: [-0.9, 111.2], zoom: 7, station: "Kuching" },
};

// Fire hotspot source coordinates [lat, lon]
const FIRE_ZONES = [
  [0.55, 101.4], [1.10, 102.1], [-0.20, 102.7], [-1.30, 103.3],
  [1.40, 100.6], [-2.20, 104.1], [-0.40, 109.7], [-1.10, 110.9],
  [-1.80, 112.4], [-2.10, 113.8], [0.10, 111.6], [0.85, 101.8],
];

export function initGeoRadarView({ switchTab }) {
  const mapStage = document.getElementById("map-stage");
  const mapDiv = document.getElementById("leaflet-map");
  const canvas = document.getElementById("geo-radar-canvas");
  const fcCanvas = document.getElementById("forecast-72h-canvas");
  const scrubber = document.getElementById("day-scrubber");
  const dayLabel = document.getElementById("day-label");
  const playBtn = document.getElementById("btn-play-timelapse");
  const windBtn = document.getElementById("btn-toggle-wind");
  const areaSelect = document.getElementById("area-jump-select");
  const basemapPills = document.getElementById("basemap-pills");
  const areaPills = document.getElementById("area-quick-pills");

  const presetSel = document.getElementById("haze-preset");
  const slHs = document.getElementById("fc-hs");
  const slWind = document.getElementById("fc-wind");
  const slDry = document.getElementById("fc-dry");
  const slRain = document.getElementById("fc-rain");

  const vHs = document.getElementById("fc-hs-val");
  const vWind = document.getElementById("fc-wind-val");
  const vDry = document.getElementById("fc-dry-val");
  const vRain = document.getElementById("fc-rain-val");

  const fcMaxIpu = document.getElementById("fc-max-ipu");
  const fcClosed = document.getElementById("fc-closed");
  const fcAsthma = document.getElementById("fc-asthma");
  const fcLoss = document.getElementById("fc-loss");
  const hudBadge = document.getElementById("hud-overall-badge");
  const hudWind = document.getElementById("hud-wind-readout");
  const hudSchool = document.getElementById("hud-school-readout");

  const stNameEl = document.getElementById("hud-st-name");
  const stIpuEl = document.getElementById("hud-st-ipu");
  const stPmEl = document.getElementById("hud-st-pm");
  const stAsthmaEl = document.getElementById("hud-st-asthma");
  const stLossEl = document.getElementById("hud-st-loss");
  const stSchoolEl = document.getElementById("hud-st-school");
  const advWrap = document.getElementById("advisory-cards");

  let showWind = true;
  let playing = false;
  let playTimer = null;
  let map = null;
  let activeBaseLayers = [];
  const markers = new Map();

  // Initialize Leaflet Zoom.Earth-style interactive satellite map
  if (typeof window.L !== "undefined" && mapDiv) {
    const L = window.L;
    map = L.map(mapDiv, {
      center: [2.8, 107.8],
      zoom: 5,
      minZoom: 4,
      maxZoom: 15,
      zoomControl: true,
    });

    const TILE_SETS = {
      satellite: () => [
        L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          { attribution: "Esri Satellite · JerebuWatch MY", maxZoom: 17 }
        ),
        L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
          { maxZoom: 17, opacity: 0.88 }
        ),
      ],
      dark: () => [
        L.tileLayer(
          "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{y}/{x}{r}.png",
          { attribution: "CARTO Dark · JerebuWatch MY", maxZoom: 18 }
        ),
      ],
      street: () => [
        L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          { attribution: "OpenStreetMap · JerebuWatch MY", maxZoom: 18 }
        ),
      ],
    };

    function setBasemap(key) {
      activeBaseLayers.forEach((lyr) => map.removeLayer(lyr));
      activeBaseLayers = (TILE_SETS[key] || TILE_SETS.satellite)();
      activeBaseLayers.forEach((lyr) => lyr.addTo(map));
    }

    setBasemap("satellite");

    basemapPills.querySelectorAll(".layer-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        basemapPills.querySelectorAll(".layer-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        setBasemap(btn.dataset.layer);
      });
    });

    // Add interactive glowing DOE station pins
    for (const st of STATIONS_META) {
      const m = L.marker([st.lat, st.lon], {
        icon: L.divIcon({
          className: "",
          html: `<div class="doe-pin" style="--pin-col:#fbbf24"><span class="dot"></span>${st.station.split(",")[0]}</div>`,
          iconSize: [0, 0],
        }),
      }).addTo(map);
      m.on("click", () => {
        FORECAST_STATE.update({ selectedStation: st.station });
        map.flyTo([st.lat, st.lon], Math.max(map.getZoom(), 9), { duration: 0.85 });
      });
      markers.set(st.station, m);
    }
  }

  function resizeOverlay() {
    if (!mapStage) return;
    canvas.width = mapStage.clientWidth || 840;
    canvas.height = mapStage.clientHeight || 480;
    if (map) map.invalidateSize();
  }
  window.addEventListener("resize", resizeOverlay);
  resizeOverlay();

  // Wind particles drifting SW -> NE over map viewport
  const particles = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
  }));

  function flyToArea(areaKey) {
    const cfg = AREA_VIEWS[areaKey];
    if (!cfg) return;
    areaSelect.value = areaKey;
    areaPills.querySelectorAll(".area-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.area === areaKey);
    });
    if (cfg.station) FORECAST_STATE.update({ selectedStation: cfg.station });
    if (map) map.flyTo(cfg.center, cfg.zoom, { duration: 1.0 });
  }

  areaSelect.addEventListener("change", () => flyToArea(areaSelect.value));
  areaPills.querySelectorAll(".area-pill").forEach((btn) => {
    btn.addEventListener("click", () => flyToArea(btn.dataset.area));
  });

  function updateStationMarkers(fc) {
    if (!map || typeof window.L === "undefined") return;
    const L = window.L;
    const dayRows = HAZE_DATA.filter((r) => r.day === FORECAST_STATE.selectedDay);
    for (const st of STATIONS_META) {
      const m = markers.get(st.station);
      if (!m) continue;
      const fcSt = fc.stations.find((x) => x.station === st.station);
      const dayRow = dayRows.find((x) => x.station === st.station);
      const val = playing && dayRow ? dayRow.ipu : fcSt ? fcSt.peakIpu : 100;
      const col = ipuColor(val);
      const selCls = st.station === FORECAST_STATE.selectedStation ? " selected" : "";
      const short = st.station.split(",")[0];
      m.setIcon(
        L.divIcon({
          className: "",
          html: `<div class="doe-pin${selCls}" style="--pin-col:${col}"><span class="dot"></span>${short} ${val}</div>`,
          iconSize: [0, 0],
        })
      );
    }
  }

  function drawForecastCurve(fc) {
    const ctx = fcCanvas.getContext("2d");
    const w = fcCanvas.width, h = fcCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const st = fc.stations.find((s) => s.station === FORECAST_STATE.selectedStation) || fc.stations[0];
    const padL = 38, padR = 14, padT = 18, padB = 26;
    const pw = w - padL - padR, ph = h - padT - padB;
    const maxY = Math.max(240, ...st.hourly.map((p) => p.ipu + 25));

    const y200 = padT + (1 - 200 / maxY) * ph;
    ctx.fillStyle = "rgba(239, 68, 68, 0.14)";
    ctx.fillRect(padL, padT, pw, Math.max(0, y200 - padT));

    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(padL, y200); ctx.lineTo(w - padR, y200); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#fca5a5";
    ctx.font = '700 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    ctx.fillText("KPM 200 Close", w - padR - 2, y200 - 3);

    ctx.fillStyle = "#b8a396";
    for (const v of [0, 100, 200, 300]) {
      if (v > maxY) continue;
      const y = padT + (1 - v / maxY) * ph;
      ctx.fillText(String(v), padL - 5, y + 3);
    }

    ctx.strokeStyle = ipuColor(st.peakIpu);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    st.hourly.forEach((pt, idx) => {
      const x = padL + (idx / (st.hourly.length - 1)) * pw;
      const y = padT + (1 - pt.ipu / maxY) * ph;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#b8a396";
    [0, 24, 48, 72].forEach((hr) => {
      const x = padL + (hr / 72) * pw;
      ctx.fillText(`+${hr}h`, x, h - 8);
    });

    ctx.textAlign = "left";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(`${st.station} (Peak ${st.peakIpu})`, padL, 12);
  }

  function updateUIState() {
    vHs.textContent = String(FORECAST_STATE.hotspots);
    vWind.textContent = `${FORECAST_STATE.windKmh} km/h`;
    vDry.textContent = `${Math.round(FORECAST_STATE.dryness * 100)}%`;
    vRain.textContent = `${FORECAST_STATE.rainMm} mm`;

    const dayRows = HAZE_DATA.filter((r) => r.day === FORECAST_STATE.selectedDay);
    const activeDayRow = dayRows.find((r) => r.station === FORECAST_STATE.selectedStation) || dayRows[0];
    dayLabel.textContent = `Day ${FORECAST_STATE.selectedDay} · ${activeDayRow.date} (Hotspots: ${activeDayRow.hotspots_regional})`;

    const fc = forecast72h(FORECAST_STATE);
    fcMaxIpu.textContent = String(fc.maxIpu);
    fcMaxIpu.style.color = ipuColor(fc.maxIpu);
    fcClosed.textContent = `${fc.closedCnt} / 8 Zones`;
    fcAsthma.textContent = `+${fc.avgAsthma}%`;
    fcLoss.textContent = `RM ${fc.totalLoss}M`;

    hudBadge.textContent = fc.overallCategory.toUpperCase();
    hudWind.textContent = `SW MONSOON · ${FORECAST_STATE.windKmh} km/h`;
    hudSchool.textContent = `KPM CLOSURE: ${fc.closedCnt}/8 ZONES`;

    const selFc = fc.stations.find((s) => s.station === FORECAST_STATE.selectedStation) || fc.stations[0];
    stNameEl.textContent = `${selFc.station} (${selFc.state})`;
    stIpuEl.textContent = `${selFc.peakIpu} (${selFc.category})`;
    stIpuEl.style.color = ipuColor(selFc.peakIpu);
    stPmEl.textContent = `${selFc.hourly[6].pm25} µg/m³`;
    stAsthmaEl.textContent = `+${selFc.asthmaSurgePct}%`;
    stLossEl.textContent = `RM ${selFc.dailyLoss}M/day`;
    stSchoolEl.textContent = selFc.closed
      ? "🚨 KPM SOP: Tutup Sekolah Serta-Merta (IPU > 200)"
      : selFc.peakIpu > 100
      ? "⚠️ KPM SOP: Batal Aktiviti Luar (IPU 101–200)"
      : "✅ Kualiti Udara Selamat (Sekolah Beroperasi)";

    advWrap.innerHTML = fc.advisories
      .map(
        (a) => `
      <div class="adv-card ${a.urgency.toLowerCase()}">
        <div class="adv-top">
          <strong>${a.role}</strong>
          <span class="adv-badge mono ${a.urgency.toLowerCase()}">${a.urgency}</span>
        </div>
        <p>${a.action}</p>
      </div>`
      )
      .join("");

    updateStationMarkers(fc);
    drawForecastCurve(fc);
  }

  let tick = 0;
  function renderOverlayFrame() {
    tick++;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const zoomScale = map ? Math.pow(1.22, map.getZoom() - 5) : 1;
    const plumeAlpha = Math.max(0.05, Math.min(0.42, (FORECAST_STATE.hotspots / 950) * (1 - FORECAST_STATE.rainMm / 72) * 0.42));

    // Project fire hotspots & drifting smoke plumes onto live Leaflet viewport
    if (map) {
      for (const [lat, lon] of FIRE_ZONES) {
        const pt = map.latLngToContainerPoint([lat, lon]);
        const driftPt = map.latLngToContainerPoint([lat + 1.15, lon + 1.35]);
        const dx = driftPt.x + Math.sin(tick * 0.03 + lon) * 7;
        const dy = driftPt.y + Math.cos(tick * 0.025 + lat) * 5;
        const plumeR = Math.min(240, Math.max(55, 95 * zoomScale));

        if (dx > -plumeR && dx < w + plumeR && dy > -plumeR && dy < h + plumeR) {
          const grad = ctx.createRadialGradient(dx, dy, 6, dx, dy, plumeR);
          grad.addColorStop(0, `rgba(249, 115, 22, ${plumeAlpha})`);
          grad.addColorStop(0.55, `rgba(217, 119, 6, ${plumeAlpha * 0.48})`);
          grad.addColorStop(1, "rgba(12, 9, 8, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.arc(dx, dy, plumeR, 0, Math.PI * 2); ctx.fill();
        }

        if (pt.x > -20 && pt.x < w + 20 && pt.y > -20 && pt.y < h + 20) {
          const pulseR = 3.5 + Math.sin(tick * 0.14 + lon * 3) * 1.6;
          ctx.fillStyle = "#f97316";
          ctx.beginPath(); ctx.arc(pt.x, pt.y, pulseR, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fef08a";
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Soft ambient haze glow over selected Malaysian stations when IPU > 120
      const fc = forecast72h(FORECAST_STATE);
      for (const st of fc.stations) {
        if (st.peakIpu <= 110) continue;
        const pt = map.latLngToContainerPoint([st.lat, st.lon]);
        const r = Math.min(180, Math.max(42, 65 * zoomScale));
        if (pt.x < -r || pt.x > w + r || pt.y < -r || pt.y > h + r) continue;
        const a = Math.min(0.32, ((st.peakIpu - 100) / 260) * 0.34);
        const grad = ctx.createRadialGradient(pt.x, pt.y, 4, pt.x, pt.y, r);
        grad.addColorStop(0, st.peakIpu > 200 ? `rgba(239, 68, 68, ${a})` : `rgba(251, 191, 36, ${a})`);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Animated Southwest Monsoon wind streamlines (SW -> NE)
    if (showWind) {
      const spd = 0.6 + FORECAST_STATE.windKmh / 16;
      ctx.strokeStyle = FORECAST_STATE.rainMm > 20 ? "rgba(45, 212, 191, 0.65)" : "rgba(253, 224, 71, 0.52)";
      ctx.lineWidth = 1.45;
      for (const p of particles) {
        const vx = spd * 1.15;
        const vy = -spd * 0.72;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + vx * 10, p.y + vy * 10);
        ctx.stroke();
        p.x += vx;
        p.y += vy;
        if (p.x > w + 12 || p.y < -12) {
          p.x = Math.random() * w * 0.9;
          p.y = h * (0.2 + Math.random() * 0.8);
        }
      }
    }

    requestAnimationFrame(renderOverlayFrame);
  }

  function pushSliders() {
    FORECAST_STATE.update({
      hotspots: Number(slHs.value),
      windKmh: Number(slWind.value),
      dryness: Number(slDry.value) / 100,
      rainMm: Number(slRain.value),
    });
  }

  presetSel.addEventListener("change", () => {
    const cfg = PRESETS[presetSel.value];
    if (!cfg) return;
    slHs.value = String(cfg.hs);
    slWind.value = String(cfg.wind);
    slDry.value = String(cfg.dry);
    slRain.value = String(cfg.rain);
    pushSliders();
  });

  [slHs, slWind, slDry, slRain].forEach((el) => el.addEventListener("input", pushSliders));

  scrubber.addEventListener("input", () => {
    const day = Number(scrubber.value);
    const sample = HAZE_DATA.find((r) => r.day === day && r.region === "Peninsular");
    if (sample) {
      slHs.value = String(sample.hotspots_regional);
      slWind.value = String(Math.round(sample.wind_kmh));
      slRain.value = String(Math.round(sample.rainfall_mm));
      FORECAST_STATE.update({
        selectedDay: day,
        hotspots: sample.hotspots_regional,
        windKmh: Math.round(sample.wind_kmh),
        rainMm: Math.round(sample.rainfall_mm),
      });
    }
  });

  playBtn.addEventListener("click", () => {
    playing = !playing;
    playBtn.textContent = playing ? "⏸ Pause" : "▶ Play 14-Day";
    if (playing) {
      playTimer = setInterval(() => {
        const nextDay = FORECAST_STATE.selectedDay >= 14 ? 1 : FORECAST_STATE.selectedDay + 1;
        scrubber.value = String(nextDay);
        scrubber.dispatchEvent(new Event("input"));
      }, 950);
    } else if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
  });

  windBtn.addEventListener("click", () => {
    showWind = !showWind;
    windBtn.textContent = `Wind: ${showWind ? "ON" : "OFF"}`;
  });

  document.getElementById("btn-jump-sitrep").addEventListener("click", () => switchTab("report"));
  FORECAST_STATE.onChange(updateUIState);

  // Also ensure Leaflet invalidates size whenever user switches back to radar tab
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.tab === "radar" && map) setTimeout(() => map.invalidateSize(), 60);
    });
  });

  updateUIState();
  requestAnimationFrame(renderOverlayFrame);
}
