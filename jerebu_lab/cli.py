"""CLI executive report for JerebuWatch MY."""

from __future__ import annotations

from .analytics import compute_hotspot_lag_correlation, forecast_72h_haze, load_haze_data


def main() -> None:
    rows = load_haze_data()
    lag = compute_hotspot_lag_correlation(rows)
    severe = forecast_72h_haze(hotspots=650, sw_wind_kmh=26.0, el_nino_dryness=0.85, cloud_seeding_rain_mm=0.0)
    seeded = forecast_72h_haze(hotspots=650, sw_wind_kmh=26.0, el_nino_dryness=0.85, cloud_seeding_rain_mm=38.0)

    print("=== JerebuWatch MY: Transboundary Haze, IPU Forecast & Public Health Impact ===")
    print(f"DOE Station-Day Rows  : {len(rows)} (8 stations x 14 days)")
    print(f"Hotspot->PM2.5 Lag    : Lag-0d r={lag['lag_0d_r']} | Lag-+1d r={lag['lag_1d_r']} | Lag-+2d r={lag['lag_2d_r']}")
    print(
        f"El Nino Severe Peak   : Max IPU {severe['max_ipu']} ({severe['overall_category']}) | "
        f"Closed Zones: {severe['schools_closed_zones']}/8 | Loss: RM {severe['total_daily_loss_rm_m']}M/day"
    )
    print(
        f"After Cloud Seeding   : Max IPU {seeded['max_ipu']} ({seeded['overall_category']}) | "
        f"Closed Zones: {seeded['schools_closed_zones']}/8 | Loss: RM {seeded['total_daily_loss_rm_m']}M/day"
    )


if __name__ == "__main__":
    main()
