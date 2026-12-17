"""JerebuWatch MY — Transboundary Haze Lag Analytics, 72-Hr IPU Predictor & Executive SitRep Engine."""

from __future__ import annotations

import csv
import math
from pathlib import Path
import sqlite3
from typing import Dict, List, Optional

from .dataset_gen import STATIONS, generate_haze_dataset, ipu_category

DATA_CSV = Path(__file__).resolve().parent.parent / "data" / "malaysia_jerebu_api.csv"


def load_haze_data(csv_path: Path = DATA_CSV) -> List[Dict[str, object]]:
    if not csv_path.exists():
        generate_haze_dataset(csv_path)
    rows: List[Dict[str, object]] = []
    with open(csv_path, "r", encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            rows.append(
                {
                    "date": r["date"],
                    "day": int(r["day"]),
                    "station": r["station"],
                    "state": r["state"],
                    "region": r["region"],
                    "lat": float(r["lat"]),
                    "lon": float(r["lon"]),
                    "hotspots_regional": int(r["hotspots_regional"]),
                    "wind_kmh": float(r["wind_kmh"]),
                    "rainfall_mm": float(r["rainfall_mm"]),
                    "temp_c": float(r["temp_c"]),
                    "humidity_pct": int(r["humidity_pct"]),
                    "pm25_ug_m3": float(r["pm25_ug_m3"]),
                    "ipu": int(r["ipu"]),
                    "category": r["category"],
                    "school_closure": int(r["school_closure"]),
                    "asthma_visits": int(r["asthma_visits"]),
                    "econ_loss_rm_m": float(r["econ_loss_rm_m"]),
                }
            )
    return rows


def build_sqlite_db(rows: Optional[List[Dict[str, object]]] = None) -> sqlite3.Connection:
    data = rows if rows is not None else load_haze_data()
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
        CREATE TABLE malaysia_jerebu_api (
            date TEXT NOT NULL,
            day INTEGER NOT NULL,
            station TEXT NOT NULL,
            state TEXT NOT NULL,
            region TEXT NOT NULL,
            lat REAL NOT NULL,
            lon REAL NOT NULL,
            hotspots_regional INTEGER NOT NULL,
            wind_kmh REAL NOT NULL,
            rainfall_mm REAL NOT NULL,
            temp_c REAL NOT NULL,
            humidity_pct INTEGER NOT NULL,
            pm25_ug_m3 REAL NOT NULL,
            ipu INTEGER NOT NULL,
            category TEXT NOT NULL,
            school_closure INTEGER NOT NULL,
            asthma_visits INTEGER NOT NULL,
            econ_loss_rm_m REAL NOT NULL
        )
        """
    )
    conn.executemany(
        """
        INSERT INTO malaysia_jerebu_api VALUES (
            :date, :day, :station, :state, :region, :lat, :lon,
            :hotspots_regional, :wind_kmh, :rainfall_mm, :temp_c, :humidity_pct,
            :pm25_ug_m3, :ipu, :category, :school_closure, :asthma_visits, :econ_loss_rm_m
        )
        """,
        data,
    )
    conn.commit()
    return conn


def run_sql_query(sql: str, conn: Optional[sqlite3.Connection] = None) -> Dict[str, object]:
    cleaned = sql.strip().rstrip(";")
    first = cleaned.split()[0].upper() if cleaned else ""
    if first not in ("SELECT", "WITH"):
        raise ValueError("Only read-only SELECT / WITH queries are permitted.")
    own = conn is None
    db = conn if conn is not None else build_sqlite_db()
    try:
        cur = db.execute(cleaned)
        cols = [d[0] for d in cur.description] if cur.description else []
        res = [dict(r) for r in cur.fetchall()]
        return {"columns": cols, "rows": res, "row_count": len(res)}
    finally:
        if own:
            db.close()


def _pearson(xs: List[float], ys: List[float]) -> float:
    n = len(xs)
    if n < 3:
        return 0.0
    mx, my = sum(xs) / n, sum(ys) / n
    num = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    dx = math.sqrt(sum((x - mx) ** 2 for x in xs))
    dy = math.sqrt(sum((y - my) ** 2 for y in ys))
    return round(num / max(1e-9, dx * dy), 3)


def compute_hotspot_lag_correlation(rows: Optional[List[Dict[str, object]]] = None) -> Dict[str, object]:
    """Compute Pearson correlation between regional hotspots*wind and PM2.5 at Lag 0, +1 day & +2 days."""
    data = rows if rows is not None else load_haze_data()
    stations = sorted({str(r["station"]) for r in data})
    l0x, l0y, l1x, l1y, l2x, l2y = [], [], [], [], [], []

    for st in stations:
        ser = sorted([r for r in data if r["station"] == st], key=lambda x: int(x["day"]))
        hs = [float(s["hotspots_regional"]) * (0.72 + float(s["wind_kmh"]) / 42.0) for s in ser]
        pm = [float(s["pm25_ug_m3"]) for s in ser]
        for i in range(2, len(ser)):
            l0x.append(hs[i]); l0y.append(pm[i])
            l1x.append(hs[i - 1]); l1y.append(pm[i])
            l2x.append(hs[i - 2]); l2y.append(pm[i])

    r0, r1, r2 = _pearson(l0x, l0y), _pearson(l1x, l1y), _pearson(l2x, l2y)
    return {
        "lag_0d_r": r0,
        "lag_1d_r": r1,
        "lag_2d_r": r2,
        "peak_lag_days": 1 if r1 >= max(r0, r2) else (0 if r0 >= r2 else 2),
    }


def forecast_72h_haze(
    hotspots: int = 580,             # 50 to 950 regional Sumatra/Kalimantan hotspots
    sw_wind_kmh: float = 24.0,       # 5 to 40 km/h SW monsoon wind
    el_nino_dryness: float = 0.75,   # 0.0 (wet) to 1.0 (severe El Nino)
    cloud_seeding_rain_mm: float = 0.0,  # 0 to 50 mm induced/natural rainfall
) -> Dict[str, object]:
    """72-hour (6h step = 12 steps) weather & IPU prediction across all 8 Malaysian DOE stations."""
    steps = []
    station_peaks = []
    dry_mult = 0.72 + el_nino_dryness * 0.48
    rain_wash = max(0.42, 1.0 - cloud_seeding_rain_mm / 95.0)
    wind_factor = 0.70 + sw_wind_kmh / 38.0

    for st_name, state, region, lat, lon, sens, gdp_exp, base_asthma in STATIONS:
        hourly = []
        peak_ipu = 0
        for h_idx in range(13):
            hr = h_idx * 6
            # Diurnal boundary-layer trapping peaks at night/early morning + 18-30h plume transport peak
            plume_wave = 0.82 + 0.24 * math.sin((hr / 72.0) * math.pi)
            diurnal = 1.06 if (hr % 24 in (0, 6)) else 0.96
            pm25 = max(14.0, (14.0 + hotspots * 0.245 * wind_factor * sens * dry_mult * plume_wave * diurnal) * rain_wash)
            if pm25 <= 35:
                ipu = int(round(20 + pm25 * 1.45))
            elif pm25 <= 55:
                ipu = int(round(70 + (pm25 - 35) * 1.55))
            elif pm25 <= 150:
                ipu = int(round(101 + (pm25 - 55) * 1.04))
            else:
                ipu = int(round(200 + (pm25 - 150) * 1.15))
            ipu = max(25, min(360, ipu))
            peak_ipu = max(peak_ipu, ipu)
            hourly.append({"hour": hr, "ipu": ipu, "pm25": round(pm25, 1)})

        closed = peak_ipu > 200
        asthma_surge_pct = round(max(0.0, ((peak_ipu - 80) / 140.0) * 85.0), 1)
        loss_factor = 0.0 if peak_ipu <= 100 else (0.04 + ((peak_ipu - 100) / 180.0) * 0.22 + (0.08 if closed else 0.0))
        daily_loss = round(gdp_exp * loss_factor, 2)

        station_peaks.append(
            {
                "station": st_name,
                "state": state,
                "region": region,
                "lat": lat,
                "lon": lon,
                "peak_ipu": peak_ipu,
                "category": ipu_category(peak_ipu),
                "school_closure": closed,
                "asthma_surge_pct": asthma_surge_pct,
                "daily_econ_loss_rm_m": daily_loss,
                "hourly": hourly,
            }
        )

    station_peaks.sort(key=lambda s: s["peak_ipu"], reverse=True)
    max_ipu = station_peaks[0]["peak_ipu"]
    closed_cnt = sum(1 for s in station_peaks if s["school_closure"])
    tot_loss = round(sum(s["daily_econ_loss_rm_m"] for s in station_peaks), 1)
    avg_asthma = round(sum(s["asthma_surge_pct"] for s in station_peaks) / len(station_peaks), 1)

    # Actionable Malaysian multi-stakeholder recommendations ("Apa Perlu Buat?")
    advisories = []
    if max_ipu > 200:
        advisories.append({
            "role": "Ibu Bapa & Sekolah (KPM SOP >200)",
            "urgency": "CRITICAL",
            "action": f"Tutup sekolah serta-merta di {closed_cnt} zon stesen (IPU > 200), tukar ke PdPR dalam talian, dan batalkan semua aktiviti kokurikulum luar.",
        })
        advisories.append({
            "role": "Kesihatan Awam (KKM)",
            "urgency": "CRITICAL",
            "action": f"Aktifkan bilik nebulizer tambahan (unjuran lonjakan kes asma +{avg_asthma}%), wajibkan pelitup muka N95 di luar, dan tutup tingkap/hidupkan penapis HEPA.",
        })
        advisories.append({
            "role": "Kerajaan / NADMA / JAS / TUDM",
            "urgency": "HIGH",
            "action": "Laksanakan Operasi Pembenihan Awan (OPA) di Lembah Klang, Johor & Sarawak serta keluarkan notis diplomatik ASEAN Transboundary Haze Agreement.",
        })
    elif max_ipu > 100:
        advisories.append({
            "role": "Ibu Bapa & Sekolah (KPM)",
            "urgency": "ELEVATED",
            "action": "Hentikan semua aktiviti luar bilik darjah (IPU 101–200), pantau bacaan APIMS JAS setiap jam, dan bekalkan air minuman mencukupi.",
        })
        advisories.append({
            "role": "Pekerja Luar & Majikan (DOSH / JKKP)",
            "urgency": "ELEVATED",
            "action": "Bekalkan respirator N95 kepada pekerja pembinaan/penghantar makanan, jadualkan rehat kerap, dan alih syif berat ke waktu kurang berjerebu.",
        })
    else:
        advisories.append({
            "role": "Orang Awam & JAS",
            "urgency": "NORMAL",
            "action": "Kualiti udara dalam paras Baik hingga Sederhana (IPU ≤ 100). Teruskan pemantauan titik panas ASMC dan elakkan pembakaran terbuka.",
        })

    return {
        "max_ipu": max_ipu,
        "overall_category": ipu_category(max_ipu),
        "schools_closed_zones": closed_cnt,
        "total_daily_loss_rm_m": tot_loss,
        "avg_asthma_surge_pct": avg_asthma,
        "advisories": advisories,
        "stations": station_peaks,
    }


def generate_executive_sitrep(
    hotspots: int = 580,
    sw_wind_kmh: float = 24.0,
    el_nino_dryness: float = 0.75,
    cloud_seeding_rain_mm: float = 0.0,
) -> Dict[str, object]:
    """Build a downloadable Markdown Executive Situation Report (SitRep)."""
    fc = forecast_72h_haze(hotspots, sw_wind_kmh, el_nino_dryness, cloud_seeding_rain_mm)
    lag = compute_hotspot_lag_correlation()
    top3 = fc["stations"][:3]
    top_lines = "\n".join(
        f"- **{s['station']} ({s['state']})**: Peak IPU `{s['peak_ipu']}` ({s['category']}) | Asthma Surge `+{s['asthma_surge_pct']}%` | Loss `RM {s['daily_econ_loss_rm_m']}M/day`"
        for s in top3
    )
    adv_lines = "\n".join(f"- **[{a['urgency']}] {a['role']}**: {a['action']}" for a in fc["advisories"])
    md = (
        f"# JerebuWatch MY — 72-Hour Haze Situation Report (SitRep)\n\n"
        f"- **Regional Hotspots:** {hotspots} | **SW Monsoon Wind:** {sw_wind_kmh} km/h | **Cloud-Seeding Rain:** {cloud_seeding_rain_mm} mm\n"
        f"- **Peak Forecast IPU:** `{fc['max_ipu']}` ({fc['overall_category']}) | **KPM School-Closure Zones (>200):** `{fc['schools_closed_zones']}/8`\n"
        f"- **Estimated Economic Loss:** `RM {fc['total_daily_loss_rm_m']}M/day` | **Avg Asthma Clinic Surge:** `+{fc['avg_asthma_surge_pct']}%`\n"
        f"- **Atmospheric Transport Lag Evidence:** Hotspot×Wind → PM2.5 peaks at **+1 day lag (`r = {lag['lag_1d_r']}`)** vs same-day (`r = {lag['lag_0d_r']}`).\n\n"
        f"## Top 3 Affected DOE Stations\n{top_lines}\n\n"
        f"## Recommended Immediate Actions (Apa Perlu Buat)\n{adv_lines}\n"
    )
    return {"markdown": md, "forecast": fc, "lag": lag}
