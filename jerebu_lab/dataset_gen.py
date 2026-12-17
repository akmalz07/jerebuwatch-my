"""Deterministic generator for 8 Malaysian DOE (JAS) air quality stations x 14 days (112 rows).

Models a realistic Southwest Monsoon / El Nino transboundary haze episode:
- Sumatra (Riau/Jambi) & West Kalimantan fire hotspots + SW wind speed drive PM2.5 / IPU
  with a realistic 1-day atmospheric transport time-lag across the Strait of Malacca & Borneo.
- Computes official Malaysian API/IPU tiers, KPM School Closure triggers (IPU > 200),
  KKM respiratory/asthma clinic surge %, and daily outdoor economic loss (RM Million).
"""

from __future__ import annotations

import csv
from pathlib import Path
import random

OUT_CSV = Path(__file__).resolve().parent.parent / "data" / "malaysia_jerebu_api.csv"

# (station, state, region, lat, lon, sensitivity, daily_gdp_exposed_rm_m, base_asthma_daily)
STATIONS = [
    ("Johan Setia, Klang", "Selangor", "Peninsular", 2.97, 101.47, 1.24, 92.0, 145),
    ("Shah Alam", "Selangor", "Peninsular", 3.07, 101.52, 1.12, 118.0, 165),
    ("Batu Muda, KL", "W.P. Kuala Lumpur", "Peninsular", 3.21, 101.68, 1.06, 155.0, 190),
    ("Bandaraya Melaka", "Melaka", "Peninsular", 2.19, 102.25, 1.14, 46.0, 95),
    ("Larkin, Johor Bahru", "Johor", "Peninsular", 1.49, 103.74, 1.08, 104.0, 150),
    ("Seberang Perai", "Pulau Pinang", "Peninsular", 5.39, 100.40, 0.88, 86.0, 115),
    ("Kuching", "Sarawak", "Borneo", 1.56, 110.35, 1.22, 68.0, 130),
    ("Kota Kinabalu", "Sabah", "Borneo", 5.98, 116.07, 0.72, 54.0, 88),
]

# 14-day regional hotspot & SW wind profile (peaks Days 6-10, clears Days 12-14 via rain/cloud seeding)
SUMATRA_HOTSPOTS = [85, 125, 195, 310, 445, 590, 680, 610, 490, 340, 210, 135, 95, 70]
KALIMANTAN_HOTSPOTS = [95, 140, 220, 345, 480, 620, 710, 640, 520, 365, 225, 145, 100, 75]
SW_WIND_KMH = [11.0, 13.5, 16.0, 19.5, 22.0, 25.0, 26.5, 23.0, 20.0, 16.5, 13.0, 11.5, 9.5, 8.5]
RAIN_MM = [12.0, 6.0, 2.0, 0.5, 0.0, 0.0, 0.0, 1.5, 3.0, 10.5, 24.0, 38.0, 44.0, 52.0]


def ipu_category(ipu: int) -> str:
    if ipu <= 50:
        return "Good"
    if ipu <= 100:
        return "Moderate"
    if ipu <= 200:
        return "Unhealthy"
    if ipu <= 300:
        return "Very Unhealthy"
    return "Hazardous"


def generate_haze_dataset(out_path: Path = OUT_CSV, seed: int = 2026) -> list[dict]:
    rng = random.Random(seed)
    rows: list[dict] = []

    for station, state, region, lat, lon, sens, gdp_exp, base_asthma in STATIONS:
        hs_series = SUMATRA_HOTSPOTS if region == "Peninsular" else KALIMANTAN_HOTSPOTS
        for d in range(14):
            day_num = d + 1
            date_str = f"2026-09-{day_num:02d}"
            hs_today = hs_series[d]
            hs_lag1 = hs_series[max(0, d - 1)]  # 1-day transboundary plume transport lag!
            hs_lag2 = hs_series[max(0, d - 2)]
            wind = SW_WIND_KMH[d]
            rain = RAIN_MM[d]
            temp = round(30.4 + (2.6 if rain < 3 else -1.1) + rng.uniform(-0.3, 0.3), 1)
            humidity = int(round(max(48, min(92, 62 + rain * 0.58 + rng.uniform(-3, 3)))))

            # Transported PM2.5 (ug/m3): 76% driven by 1-day lagged hotspots * wind factor - rain washout
            plume_idx = (hs_lag1 * 0.76 + hs_lag2 * 0.14 + hs_today * 0.10) * (0.72 + wind / 42.0)
            rain_wash = max(0.45, 1.0 - (rain / 110.0))
            pm25 = round(max(12.0, (14.0 + plume_idx * 0.255 * sens) * rain_wash + rng.uniform(-4.5, 4.5)), 1)

            # Malaysia DOE IPU / API approximation calibrated to PM2.5 concentration breakpoints
            if pm25 <= 35:
                ipu = int(round(20 + pm25 * 1.45))
            elif pm25 <= 55:
                ipu = int(round(70 + (pm25 - 35) * 1.55))
            elif pm25 <= 150:
                ipu = int(round(101 + (pm25 - 55) * 1.04))
            else:
                ipu = int(round(200 + (pm25 - 150) * 1.15))
            ipu = max(24, min(345, ipu))

            school_closed = 1 if ipu > 200 else 0
            # Asthma / respiratory clinic visits surge non-linearly above IPU 100
            asthma_mult = 1.0 + max(0.0, (ipu - 80) / 140.0) * 0.85
            asthma_visits = int(round(base_asthma * asthma_mult + rng.uniform(-5, 5)))

            # Daily economic productivity & tourism/outdoor loss (RM Million)
            loss_factor = 0.0 if ipu <= 100 else (0.04 + ((ipu - 100) / 180.0) * 0.22 + (0.08 if school_closed else 0.0))
            econ_loss = round(gdp_exp * loss_factor, 2)

            rows.append(
                {
                    "date": date_str,
                    "day": day_num,
                    "station": station,
                    "state": state,
                    "region": region,
                    "lat": lat,
                    "lon": lon,
                    "hotspots_regional": hs_today,
                    "wind_kmh": wind,
                    "rainfall_mm": rain,
                    "temp_c": temp,
                    "humidity_pct": humidity,
                    "pm25_ug_m3": pm25,
                    "ipu": ipu,
                    "category": ipu_category(ipu),
                    "school_closure": school_closed,
                    "asthma_visits": asthma_visits,
                    "econ_loss_rm_m": econ_loss,
                }
            )

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    return rows


if __name__ == "__main__":
    data = generate_haze_dataset()
    closed = sum(r["school_closure"] for r in data)
    print(f"Generated {len(data)} DOE station-day rows ({closed} school-closure days) -> {OUT_CSV}")
