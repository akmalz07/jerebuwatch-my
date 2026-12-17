/**
 * View 1: Live Animated Geospatial Haze & Southwest Monsoon Wind Radar + 72-Hr IPU Predictor + Action Deck.
 */

import {
  FORECAST_STATE,
  HAZE_DATA,
  forecast72h,
  ipuCategory,
  ipuColor,
} from "./dataset.js";

const PRESETS = {
  severe: { hs: 650, wind: 26, dry: 85, rain: 0 },
  moderate: { hs: 320, wind: 18, dry: 50, rain: 4 },
  seeding: { hs: 650, wind: 24, dry: 80, rain: 38 },
  clean: { hs: 75, wind: 10, dry: 15, rain: 42 },
};

// Geographic bounding box covering Sumatra, Peninsular Malaysia, Singapore & Borneo (Sabah/Sarawak/Kalimantan)
const LON_MIN = 96.5, LON_MAX = 119.5;
const LAT_MIN = -3.4, LAT_MAX = 7.4;

// Simplified coastline polygons [lon, lat]
const LANDMASSES = [
  // Peninsular Malaysia
  {
    name: "PENINSULAR MY",
    fill: "#1e1a18",
    stroke: "rgba(251, 191, 36, 0.45)",
    pts: [
      [100.1, 6.45], [100.4, 5.4], [100.8, 4.3], [101.35, 3.2], [101.9, 2.45],
      [102.6, 1.9], [103.55, 1.3], [104.25, 1.4], [103.9, 2.3], [103.4, 3.6],
      [103.1, 5.3], [102.1, 6.2], [100.9, 6.55],
    ],
  },
  // Borneo (Sabah, Sarawak & Kalimantan)
  {
    name: "BORNEO",
    fill: "#1a1715",
    stroke: "rgba(251, 191, 36, 0.38)",
    pts: [
      [109.2, 1.5], [110.4, 1.7], [111.5, 2.7], [113.2, 3.4], [114.9, 4.9],
      [116.1, 6.0], [117.0, 6.9], [118.8, 5.4], [118.4, 4.2], [117.7, 2.2],
      [118.2, 0.6], [116.5, -2.5], [113.0, -3.2], [110.4, -3.1], [108.9, -0.5],
    ],
  },
  // Sumatra (Transboundary Hotspot Source)
  {
    name: "SUMATRA (ID)",
    fill: "#221410",
    stroke: "rgba(249, 115, 22, 0.45)",
    pts: [
      [97.0, 4.6], [98.8, 3.6], [100.1, 2.1], [102.1, 1.5], [103.5, 0.2],
      [104.6, -1.2], [105.8, -3.3], [102.2, -3.3], [100.2, -0.8], [98.0, 1.8],
    ],
  },
];

// Fire hotspot source coordinates [lon, lat, region]
const FIRE_ZONES = [
  [101.4, 0.55, "Peninsular"], [102.1, 1.1, "Peninsular"], [102.7, -0.2, "Peninsular"],
  [103.3, -1.3, "Peninsular"], [100.6, 1.4, "Peninsular"], [104.1, -2.2, "Peninsular"],
  [109.7, -0.4, "Borneo"], [110.9, -1.1, "Borneo"], [112.4, -1.8, "Borneo"],
  [113.8, -2.1, "Borneo"], [111.6, 0.1, "Borneo"],
];

export function initGeoRadarView({ switchTab }) {
  const canvas = document.getElementById("geo-radar-canvas");
  const fcCanvas = document.getElementById("forecast-72h-canvas");
  const scrubber = document.getElementById("day-scrubber");
  const dayLabel = document.getElementById("day-label");
  const playBtn = document.getElementById("btn-play-timelapse");
  const windBtn = document.getElementById("btn-toggle-wind");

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
  let stationHitboxes = [];

  // Wind particles drifting SW -> NE
  const particles = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    life: Math.random(),
  }));

  function proj(lon, lat) {
    const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * canvas.width;
    const y = (1 - (lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * canvas.height;
    return [x, y];
  }

  function drawForecastCurve(fc) {
    const ctx = fcCanvas.getContext("2d");
    const w = fcCanvas.width, h = fcCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const st = fc.stations.find((s) => s.station === FORECAST_STATE.selectedStation) || fc.stations[0];
    const padL = 38, padR = 14, padT = 18, padB = 26;
    const pw = w - padL - padR, ph = h - padT - padB;
    const maxY = Math.max(240, ...st.hourly.map((p) => p.ipu + 25));

    // KPM 200 line
    const y200 = padT + (1 - 200 / maxY) * ph;
    ctx.fillStyle = "rgba(239, 68, 68, 0.12)";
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

    // Grid ticks
    ctx.fillStyle = "#b8a396";
    for (const v of [0, 100, 200, 300]) {
      if (v > maxY) continue;
      const y = padT + (1 - v / maxY) * ph;
      ctx.fillText(String(v), padL - 5, y + 3);
    }

    // Line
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

    // X ticks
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

    drawForecastCurve(fc);
  }

  let tick = 0;
  function renderMapFrame() {
    tick++;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = "#080b0f";
    ctx.fillRect(0, 0, w, h);

    // Tactical lat/lon grid
    ctx.strokeStyle = "rgba(255, 237, 213, 0.06)";
    ctx.lineWidth = 1;
    for (let lon = 98; lon <= 118; lon += 4) {
      const [x] = proj(lon, 0);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let lat = -2; lat <= 6; lat += 2) {
      const [, y] = proj(100, lat);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Draw landmass polygons
    for (const land of LANDMASSES) {
      ctx.beginPath();
      land.pts.forEach(([lon, lat], idx) => {
        const [x, y] = proj(lon, lat);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = land.fill;
      ctx.fill();
      ctx.strokeStyle = land.stroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Water labels
    ctx.fillStyle = "rgba(184, 163, 150, 0.35)";
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    const [sx, sy] = proj(100.3, 3.0);
    ctx.fillText("STRAIT OF MALACCA", sx, sy);
    const [scx, scy] = proj(107.2, 4.2);
    ctx.fillText("SOUTH CHINA SEA", scx, scy);

    // Diffusing transboundary smoke plumes (scaled by live day + forecast intensity)
    const dayRows = HAZE_DATA.filter((r) => r.day === FORECAST_STATE.selectedDay);
    const plumeAlpha = Math.max(0.06, Math.min(0.45, (FORECAST_STATE.hotspots / 950) * (1 - FORECAST_STATE.rainMm / 70) * 0.45));

    for (const [flon, flat] of FIRE_ZONES) {
      const [fx, fy] = proj(flon, flat);
      // Drifting NE smoke ellipse
      const driftX = fx + 62 + Math.sin(tick * 0.03 + flon) * 8;
      const driftY = fy - 42 + Math.cos(tick * 0.025 + flat) * 6;
      const grad = ctx.createRadialGradient(driftX, driftY, 8, driftX, driftY, 115);
      grad.addColorStop(0, `rgba(249, 115, 22, ${plumeAlpha})`);
      grad.addColorStop(0.5, `rgba(217, 119, 6, ${plumeAlpha * 0.55})`);
      grad.addColorStop(1, "rgba(12, 9, 8, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(driftX, driftY, 115, 0, Math.PI * 2); ctx.fill();

      // Pulsing fire hotspot ember
      const pulseR = 3.2 + Math.sin(tick * 0.14 + flon * 3) * 1.4;
      ctx.fillStyle = "#f97316";
      ctx.beginPath(); ctx.arc(fx, fy, pulseR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(fx, fy, 1.7, 0, Math.PI * 2); ctx.fill();
    }

    // Animated Southwest Monsoon wind streamlines (blowing SW -> NE)
    if (showWind) {
      const spd = 0.55 + FORECAST_STATE.windKmh / 16;
      ctx.strokeStyle = FORECAST_STATE.rainMm > 20 ? "rgba(20, 184, 166, 0.52)" : "rgba(251, 191, 36, 0.36)";
      ctx.lineWidth = 1.3;
      for (const p of particles) {
        const vx = spd * 1.15;
        const vy = -spd * 0.72;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + vx * 9, p.y + vy * 9);
        ctx.stroke();
        p.x += vx;
        p.y += vy;
        if (p.x > w + 10 || p.y < -10) {
          p.x = Math.random() * w * 0.85;
          p.y = h * (0.25 + Math.random() * 0.75);
        }
      }
    }

    // Draw clickable Malaysian DOE Station Beacons (showing Day-Scrubber + Forecast sync)
    const fc = forecast72h(FORECAST_STATE);
    stationHitboxes = [];
    for (const r of dayRows) {
      const fcSt = fc.stations.find((s) => s.station === r.station);
      const dispIpu = playing ? r.ipu : fcSt ? fcSt.peakIpu : r.ipu;
      const [x, y] = proj(r.lon, r.lat);
      const col = ipuColor(dispIpu);
      const isSel = r.station === FORECAST_STATE.selectedStation;
      stationHitboxes.push({ station: r.station, x, y });

      // Pulsing outer alert ring for IPU > 200
      if (dispIpu > 200) {
        const rr = 11 + ((tick * 0.5) % 14);
        ctx.strokeStyle = col;
        ctx.globalAlpha = Math.max(0.05, 1 - (rr - 11) / 14);
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (isSel) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(x, y, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#0c0908";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // IPU tag beside pin
      const short = r.station.split(",")[0];
      const lx = r.station === "Johan Setia, Klang" ? x - 12 : x + 12;
      ctx.textAlign = r.station === "Johan Setia, Klang" ? "right" : "left";
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = "#fff7ed";
      ctx.fillText(`${short} ${dispIpu}`, lx, y + 3);
    }

    requestAnimationFrame(renderMapFrame);
  }

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const my = ((e.clientY - rect.top) / rect.height) * canvas.height;
    for (const hit of stationHitboxes) {
      if (Math.hypot(mx - hit.x, my - hit.y) <= 18) {
        FORECAST_STATE.update({ selectedStation: hit.station });
        break;
      }
    }
  });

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
    playBtn.textContent = playing ? "⏸ Pause Episode" : "▶ Play 14-Day Episode";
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
    windBtn.textContent = `Wind Vectors: ${showWind ? "ON" : "OFF"}`;
  });

  document.getElementById("btn-jump-sitrep").addEventListener("click", () => switchTab("report"));
  FORECAST_STATE.onChange(updateUIState);

  updateUIState();
  requestAnimationFrame(renderMapFrame);
}
