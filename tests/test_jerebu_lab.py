"""Unit tests for JerebuWatch MY haze dataset, 1-day lag correlation, 72-hr forecast, SitRep & SQL."""

from __future__ import annotations

from pathlib import Path
import unittest

from jerebu_lab.analytics import (
    build_sqlite_db,
    compute_hotspot_lag_correlation,
    forecast_72h_haze,
    generate_executive_sitrep,
    load_haze_data,
    run_sql_query,
)

SQL_FILE = Path(__file__).resolve().parents[1] / "sql" / "jerebu_queries.sql"


class TestJerebuWatchLab(unittest.TestCase):
    def test_dataset_and_one_day_transport_lag(self) -> None:
        rows = load_haze_data()
        self.assertEqual(len(rows), 112)
        lag = compute_hotspot_lag_correlation(rows)
        self.assertEqual(lag["peak_lag_days"], 1)
        self.assertGreater(lag["lag_1d_r"], 0.90)
        self.assertGreater(lag["lag_1d_r"], lag["lag_0d_r"])

    def test_forecast_and_cloud_seeding_relief(self) -> None:
        severe = forecast_72h_haze(hotspots=650, sw_wind_kmh=26.0, el_nino_dryness=0.85, cloud_seeding_rain_mm=0.0)
        seeded = forecast_72h_haze(hotspots=650, sw_wind_kmh=26.0, el_nino_dryness=0.85, cloud_seeding_rain_mm=40.0)
        clean = forecast_72h_haze(hotspots=75, sw_wind_kmh=10.0, el_nino_dryness=0.15, cloud_seeding_rain_mm=40.0)

        self.assertGreater(severe["max_ipu"], 250)
        self.assertGreater(severe["schools_closed_zones"], 0)
        self.assertLess(seeded["max_ipu"], severe["max_ipu"])
        self.assertLess(seeded["total_daily_loss_rm_m"], severe["total_daily_loss_rm_m"])
        self.assertLessEqual(clean["max_ipu"], 100)
        self.assertEqual(clean["schools_closed_zones"], 0)

    def test_executive_sitrep_generation(self) -> None:
        rep = generate_executive_sitrep(hotspots=650, sw_wind_kmh=26.0)
        self.assertIn("Situation Report", rep["markdown"])
        self.assertIn("KPM", rep["markdown"])

    def test_all_six_sql_queries_in_sqlite(self) -> None:
        raw = SQL_FILE.read_text(encoding="utf-8")
        cleaned = [ln for ln in raw.splitlines() if not ln.strip().startswith("--")]
        stmts = [s.strip() for s in "\n".join(cleaned).split(";") if s.strip()]
        self.assertEqual(len(stmts), 6)
        conn = build_sqlite_db()
        try:
            for idx, stmt in enumerate(stmts, 1):
                res = run_sql_query(stmt, conn=conn)
                self.assertGreater(res["row_count"], 0, msg=f"Q{idx} returned 0 rows")
        finally:
            conn.close()


if __name__ == "__main__":
    unittest.main()
