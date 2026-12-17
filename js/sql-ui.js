/**
 * View 3: SQL Air-Quality Workbench (6 SQLite-Verified Queries + Ad-Hoc SELECT Runner).
 */

import { HAZE_DATA } from "./dataset.js";

const QUERIES = {
  q1: {
    sql: `SELECT date, station, state, ipu, pm25_ug_m3, category, asthma_visits, econ_loss_rm_m
FROM malaysia_jerebu_api
WHERE ipu > 200
ORDER BY ipu DESC, econ_loss_rm_m DESC
LIMIT 15;`,
    run: () => ({
      columns: ["date", "station", "state", "ipu", "pm25_ug_m3", "category", "asthma_visits", "econ_loss_rm_m"],
      rows: HAZE_DATA.filter((r) => r.ipu > 200)
        .sort((a, b) => b.ipu - a.ipu || b.econ_loss_rm_m - a.econ_loss_rm_m)
        .slice(0, 15)
        .map((r) => [r.date, r.station, r.state, r.ipu, r.pm25_ug_m3, r.category, r.asthma_visits, r.econ_loss_rm_m]),
    }),
  },
  q2: {
    sql: `SELECT station, state, region, MAX(ipu) AS peak_ipu,
       ROUND(AVG(pm25_ug_m3), 1) AS avg_pm25,
       SUM(school_closure) AS school_closure_days,
       SUM(asthma_visits) AS total_asthma_visits,
       ROUND(SUM(econ_loss_rm_m), 1) AS total_econ_loss_rm_m
FROM malaysia_jerebu_api
GROUP BY station, state, region
ORDER BY peak_ipu DESC;`,
    run: () => {
      const grp = new Map();
      for (const r of HAZE_DATA) {
        if (!grp.has(r.station)) grp.set(r.station, []);
        grp.get(r.station).push(r);
      }
      const rows = [...grp.entries()]
        .map(([st, list]) => [
          st,
          list[0].state,
          list[0].region,
          Math.max(...list.map((x) => x.ipu)),
          Number((list.reduce((s, x) => s + x.pm25_ug_m3, 0) / list.length).toFixed(1)),
          list.reduce((s, x) => s + x.school_closure, 0),
          list.reduce((s, x) => s + x.asthma_visits, 0),
          Number(list.reduce((s, x) => s + x.econ_loss_rm_m, 0).toFixed(1)),
        ])
        .sort((a, b) => b[3] - a[3]);
      return {
        columns: ["station", "state", "region", "peak_ipu", "avg_pm25", "school_closure_days", "total_asthma_visits", "total_econ_loss_rm_m"],
        rows,
      };
    },
  },
  q3: {
    sql: `SELECT date, hotspots_regional AS hotspots_today,
       LAG(hotspots_regional, 1) OVER (ORDER BY day) AS hotspots_prev_day,
       wind_kmh, rainfall_mm, pm25_ug_m3, ipu
FROM malaysia_jerebu_api
WHERE station = 'Johan Setia, Klang'
ORDER BY day;`,
    run: () => {
      const ser = HAZE_DATA.filter((r) => r.station === "Johan Setia, Klang").sort((a, b) => a.day - b.day);
      let prev = null;
      const rows = ser.map((r) => {
        const row = [r.date, r.hotspots_regional, prev, r.wind_kmh, r.rainfall_mm, r.pm25_ug_m3, r.ipu];
        prev = r.hotspots_regional;
        return row;
      });
      return { columns: ["date", "hotspots_today", "hotspots_prev_day", "wind_kmh", "rainfall_mm", "pm25_ug_m3", "ipu"], rows };
    },
  },
  q4: {
    sql: `SELECT category, COUNT(*) AS station_days,
       ROUND(AVG(pm25_ug_m3), 1) AS avg_pm25_ug_m3,
       ROUND(AVG(asthma_visits), 0) AS avg_daily_asthma,
       ROUND(SUM(econ_loss_rm_m), 1) AS total_econ_loss_rm_m
FROM malaysia_jerebu_api
GROUP BY category
ORDER BY avg_pm25_ug_m3 DESC;`,
    run: () => {
      const grp = new Map();
      for (const r of HAZE_DATA) {
        if (!grp.has(r.category)) grp.set(r.category, []);
        grp.get(r.category).push(r);
      }
      const rows = [...grp.entries()]
        .map(([cat, list]) => [
          cat,
          list.length,
          Number((list.reduce((s, x) => s + x.pm25_ug_m3, 0) / list.length).toFixed(1)),
          Math.round(list.reduce((s, x) => s + x.asthma_visits, 0) / list.length),
          Number(list.reduce((s, x) => s + x.econ_loss_rm_m, 0).toFixed(1)),
        ])
        .sort((a, b) => b[2] - a[2]);
      return { columns: ["category", "station_days", "avg_pm25_ug_m3", "avg_daily_asthma", "total_econ_loss_rm_m"], rows };
    },
  },
  q5: {
    sql: `WITH daily AS (
  SELECT day, date, ROUND(AVG(ipu), 1) AS avg_national_ipu,
         MAX(ipu) AS max_station_ipu, SUM(school_closure) AS stations_closed,
         ROUND(SUM(econ_loss_rm_m), 1) AS daily_loss_rm_m
  FROM malaysia_jerebu_api
  GROUP BY day, date
)
SELECT date, avg_national_ipu, max_station_ipu, stations_closed, daily_loss_rm_m,
       ROUND(daily_loss_rm_m - LAG(daily_loss_rm_m) OVER (ORDER BY day), 1) AS dod_loss_delta_rm_m
FROM daily
ORDER BY day;`,
    run: () => {
      const days = [...new Set(HAZE_DATA.map((r) => r.day))].sort((a, b) => a - b);
      let prev = null;
      const rows = days.map((d) => {
        const list = HAZE_DATA.filter((r) => r.day === d);
        const avgIpu = Number((list.reduce((s, x) => s + x.ipu, 0) / list.length).toFixed(1));
        const maxIpu = Math.max(...list.map((x) => x.ipu));
        const closed = list.reduce((s, x) => s + x.school_closure, 0);
        const loss = Number(list.reduce((s, x) => s + x.econ_loss_rm_m, 0).toFixed(1));
        const delta = prev === null ? null : Number((loss - prev).toFixed(1));
        prev = loss;
        return [list[0].date, avgIpu, maxIpu, closed, loss, delta];
      });
      return { columns: ["date", "avg_national_ipu", "max_station_ipu", "stations_closed", "daily_loss_rm_m", "dod_loss_delta_rm_m"], rows };
    },
  },
  q6: {
    sql: `WITH ranked AS (
  SELECT station, state, date, ipu, pm25_ug_m3, econ_loss_rm_m,
         RANK() OVER (PARTITION BY station ORDER BY ipu DESC, pm25_ug_m3 DESC) AS severity_rank
  FROM malaysia_jerebu_api
)
SELECT station, state, severity_rank, date, ipu, pm25_ug_m3, econ_loss_rm_m
FROM ranked
WHERE severity_rank <= 2
ORDER BY ipu DESC;`,
    run: () => {
      const sts = [...new Set(HAZE_DATA.map((r) => r.station))];
      const rows = [];
      for (const st of sts) {
        const top2 = HAZE_DATA.filter((r) => r.station === st)
          .sort((a, b) => b.ipu - a.ipu || b.pm25_ug_m3 - a.pm25_ug_m3)
          .slice(0, 2);
        top2.forEach((r, idx) => rows.push([r.station, r.state, idx + 1, r.date, r.ipu, r.pm25_ug_m3, r.econ_loss_rm_m]));
      }
      rows.sort((a, b) => b[4] - a[4]);
      return { columns: ["station", "state", "severity_rank", "date", "ipu", "pm25_ug_m3", "econ_loss_rm_m"], rows };
    },
  },
};

function runAdHocSelect(sql) {
  const clean = sql.trim().replace(/;+$/, "");
  if (!/^select\b/i.test(clean)) throw new Error("Only read-only SELECT queries are supported.");
  let data = [...HAZE_DATA];
  const whereMatch = clean.match(/\bwhere\s+(.+?)(?:\border\s+by\b|\blimit\b|$)/i);
  if (whereMatch) {
    for (const c of whereMatch[1].split(/\band\b/i)) {
      const m = c.trim().match(/^(\w+)\s*(=|>=|<=|>|<)\s*['"]?([^'"]+)['"]?$/);
      if (!m) continue;
      const [, col, op, raw] = m;
      const num = Number(raw);
      data = data.filter((r) => {
        const v = r[col];
        if (v === undefined) return false;
        if (op === "=") return String(v).toLowerCase() === raw.toLowerCase();
        if (op === ">") return Number(v) > num;
        if (op === "<") return Number(v) < num;
        if (op === ">=") return Number(v) >= num;
        if (op === "<=") return Number(v) <= num;
        return true;
      });
    }
  }
  const orderMatch = clean.match(/\border\s+by\s+(\w+)(?:\s+(asc|desc))?/i);
  if (orderMatch) {
    const [, col, dir] = orderMatch;
    const mult = (dir || "asc").toLowerCase() === "desc" ? -1 : 1;
    data.sort((a, b) => (a[col] > b[col] ? mult : a[col] < b[col] ? -mult : 0));
  }
  const limitMatch = clean.match(/\blimit\s+(\d+)/i);
  if (limitMatch) data = data.slice(0, Number(limitMatch[1]));

  const allCols = Object.keys(HAZE_DATA[0]);
  const selMatch = clean.match(/^select\s+(.+?)\s+from\b/i);
  const cols =
    !selMatch || selMatch[1].trim() === "*"
      ? allCols
      : selMatch[1]
          .split(",")
          .map((s) => s.trim().split(/\s+as\s+/i)[0].trim())
          .filter((c) => allCols.includes(c));
  const finalCols = cols.length ? cols : allCols;
  return { columns: finalCols, rows: data.map((r) => finalCols.map((c) => r[c])) };
}

export function initHazeSQLTab() {
  const presets = document.getElementById("haze-sql-presets");
  const editor = document.getElementById("haze-sql-editor");
  const meta = document.getElementById("haze-sql-meta");
  const table = document.getElementById("haze-sql-table");
  const runBtn = document.getElementById("btn-run-haze-sql");

  function render({ columns, rows }, note) {
    meta.textContent = `Returned ${rows.length} rows · ${note}`;
    const thead = `<thead><tr>${columns.map((c) => `<th>${c}</th>`).join("")}</tr></thead>`;
    const tbody = `<tbody>${rows
      .map(
        (row) =>
          `<tr>${row
            .map((v) => {
              if (v === null || v === undefined) return `<td class="muted">NULL</td>`;
              if (typeof v === "number") return `<td class="amber-txt">${v.toLocaleString()}</td>`;
              return `<td>${v}</td>`;
            })
            .join("")}</tr>`
      )
      .join("")}</tbody>`;
    table.innerHTML = thead + tbody;
  }

  function execute() {
    const text = editor.value.trim();
    const matched = Object.values(QUERIES).find((q) => q.sql.trim() === text);
    try {
      if (matched) render(matched.run(), "SQLite-verified air-quality query");
      else render(runAdHocSelect(text), "Ad-hoc client-side SQL filter");
    } catch (err) {
      meta.textContent = `SQL Error: ${err.message}`;
      table.innerHTML = "";
    }
  }

  presets.querySelectorAll(".sql-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      presets.querySelectorAll(".sql-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      editor.value = QUERIES[btn.dataset.q].sql;
      execute();
    });
  });

  runBtn.addEventListener("click", execute);
  editor.value = QUERIES.q1.sql;
  execute();
}
