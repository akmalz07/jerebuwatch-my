/**
 * View 2: Time-Lag Correlation Chart, 14-Day Economic & Asthma Burden Chart & Auto Executive SitRep.
 */

import {
  FORECAST_STATE,
  HAZE_DATA,
  buildSitRepMarkdown,
  computeHotspotLag,
} from "./dataset.js";

export function initReportView() {
  const lagCanvas = document.getElementById("lag-series-canvas");
  const econCanvas = document.getElementById("econ-asthma-canvas");
  const lagBadge = document.getElementById("lag-r-badge");
  const sitrepBox = document.getElementById("sitrep-preview");
  const copyBtn = document.getElementById("btn-copy-sitrep");
  const dlMdBtn = document.getElementById("btn-download-sitrep");
  const dlCsvBtn = document.getElementById("btn-export-haze-csv");

  const lag = computeHotspotLag();
  lagBadge.textContent = `Lag 0d: r=${lag.lag0} · Lag +1d: r=${lag.lag1} (Peak)`;

  function drawLagSeries() {
    const ctx = lagCanvas.getContext("2d");
    const w = lagCanvas.width, h = lagCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const ser = HAZE_DATA.filter((r) => r.station === "Johan Setia, Klang").sort((a, b) => a.day - b.day);
    const padL = 44, padR = 46, padT = 32, padB = 30;
    const pw = w - padL - padR, ph = h - padT - padB;
    const maxHs = Math.max(750, ...ser.map((s) => s.hotspots_regional)) * 1.08;
    const maxPm = Math.max(240, ...ser.map((s) => s.pm25_ug_m3)) * 1.12;
    const colW = pw / ser.length;

    ctx.strokeStyle = "rgba(255, 237, 213, 0.08)";
    for (let i = 0; i <= 4; i++) {
      const y = padT + (i / 4) * ph;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    }

    // Hotspot bars (ember)
    ser.forEach((s, i) => {
      const x = padL + i * colW + colW * 0.16;
      const bw = colW * 0.68;
      const bh = (s.hotspots_regional / maxHs) * ph;
      ctx.fillStyle = "rgba(249, 115, 22, 0.42)";
      ctx.fillRect(x, padT + ph - bh, bw, bh);

      ctx.fillStyle = "#b8a396";
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(`D${s.day}`, padL + i * colW + colW / 2, h - 10);
    });

    // PM2.5 curve (amber/white)
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ser.forEach((s, i) => {
      const x = padL + i * colW + colW / 2;
      const y = padT + (1 - s.pm25_ug_m3 / maxPm) * ph;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ser.forEach((s, i) => {
      const x = padL + i * colW + colW / 2;
      const y = padT + (1 - s.pm25_ug_m3 / maxPm) * ph;
      ctx.fillStyle = s.ipu > 200 ? "#ef4444" : "#fbbf24";
      ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill();
    });

    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = "#f97316";
    ctx.textAlign = "left";
    ctx.fillText("■ Sumatra Hotspots (Day t)", padL, 16);
    ctx.fillStyle = "#fbbf24";
    ctx.textAlign = "right";
    ctx.fillText("● Johan Setia PM2.5 µg/m³ (Day t+1)", w - padR, 16);
  }

  function drawEconAsthma() {
    const ctx = econCanvas.getContext("2d");
    const w = econCanvas.width, h = econCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const bySt = new Map();
    for (const r of HAZE_DATA) {
      if (!bySt.has(r.station)) bySt.set(r.station, { station: r.station, loss: 0, asthma: 0, closed: 0 });
      const o = bySt.get(r.station);
      o.loss += r.econ_loss_rm_m;
      o.asthma += r.asthma_visits;
      o.closed += r.school_closure;
    }
    const rows = [...bySt.values()].sort((a, b) => b.loss - a.loss);
    const padL = 138, padR = 72, padT = 28, padB = 18;
    const pw = w - padL - padR;
    const maxL = Math.max(100, ...rows.map((r) => r.loss)) * 1.12;
    const rowH = (h - padT - padB) / rows.length;
    const bh = Math.min(20, rowH * 0.56);

    ctx.fillStyle = "#b8a396";
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = "left";
    ctx.fillText("14-Day Cumulative Economic Loss (RM Million) & Closed Days", padL, 14);

    rows.forEach((r, idx) => {
      const y = padT + idx * rowH + (rowH - bh) / 2;
      ctx.fillStyle = "#fff7ed";
      ctx.font = '600 10px "Space Grotesk", sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(r.station.split(",")[0], padL - 10, y + bh / 2 - 4);
      ctx.fillStyle = "#b8a396";
      ctx.font = '500 8.5px "JetBrains Mono", monospace';
      ctx.fillText(`${r.asthma.toLocaleString()} asthma`, padL - 10, y + bh / 2 + 7);

      const bw = (r.loss / maxL) * pw;
      ctx.fillStyle = r.closed >= 5 ? "#ef4444" : r.closed >= 2 ? "#f97316" : "#14b8a6";
      ctx.fillRect(padL, y, Math.max(4, bw), bh);

      ctx.fillStyle = "#fed7aa";
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = "left";
      ctx.fillText(`RM ${r.loss.toFixed(0)}M (${r.closed}d)`, padL + bw + 6, y + bh / 2);
    });
  }

  function renderSitRep() {
    sitrepBox.textContent = buildSitRepMarkdown(FORECAST_STATE);
  }

  copyBtn.addEventListener("click", () => {
    if (navigator.clipboard) navigator.clipboard.writeText(sitrepBox.textContent);
    copyBtn.textContent = "✅ Copied!";
    setTimeout(() => { copyBtn.textContent = "📋 Copy Report"; }, 1800);
  });

  dlMdBtn.addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([sitrepBox.textContent], { type: "text/markdown;charset=utf-8" }));
    a.download = "jerebuwatch_my_sitrep.md";
    a.click();
  });

  dlCsvBtn.addEventListener("click", () => {
    const cols = Object.keys(HAZE_DATA[0]);
    const csv = [cols.join(","), ...HAZE_DATA.map((r) => cols.map((c) => r[c]).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "jerebuwatch_malaysia_doe_14d.csv";
    a.click();
  });

  FORECAST_STATE.onChange(renderSitRep);
  drawLagSeries();
  drawEconAsthma();
  renderSitRep();
}
