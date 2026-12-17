"""Zero-dependency HTTP & SQLite Air-Quality API server for JerebuWatch MY.

Run:
    python app.py
Then open http://127.0.0.1:8090 in your browser.
"""

from __future__ import annotations

import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import urllib.parse

from jerebu_lab.analytics import (
    compute_hotspot_lag_correlation,
    forecast_72h_haze,
    generate_executive_sitrep,
    load_haze_data,
    run_sql_query,
)

WEB_DIR = Path(__file__).resolve().parent / "web"


class JerebuWatchHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)

    def _send_json(self, payload: dict, status: int = 200) -> None:
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            self._send_json({"status": "ok", "engine": "sqlite-geohaze-jerebuwatch-my"})
            return
        if parsed.path == "/api/overview":
            rows = load_haze_data()
            self._send_json({"rows": rows, "lag": compute_hotspot_lag_correlation(rows)})
            return
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length) if length > 0 else b"{}"
        try:
            data = json.loads(body.decode("utf-8"))
        except json.JSONDecodeError:
            self._send_json({"error": "Invalid JSON body"}, status=400)
            return

        try:
            if parsed.path == "/api/forecast":
                res = forecast_72h_haze(
                    hotspots=int(data.get("hotspots", 580)),
                    sw_wind_kmh=float(data.get("sw_wind_kmh", 24.0)),
                    el_nino_dryness=float(data.get("el_nino_dryness", 0.75)),
                    cloud_seeding_rain_mm=float(data.get("cloud_seeding_rain_mm", 0.0)),
                )
                self._send_json(res)
                return

            if parsed.path == "/api/sitrep":
                res = generate_executive_sitrep(
                    hotspots=int(data.get("hotspots", 580)),
                    sw_wind_kmh=float(data.get("sw_wind_kmh", 24.0)),
                    el_nino_dryness=float(data.get("el_nino_dryness", 0.75)),
                    cloud_seeding_rain_mm=float(data.get("cloud_seeding_rain_mm", 0.0)),
                )
                self._send_json(res)
                return

            if parsed.path == "/api/sql":
                self._send_json(run_sql_query(str(data.get("sql", ""))))
                return

            self._send_json({"error": "Not found"}, status=404)
        except Exception as exc:
            self._send_json({"error": str(exc)}, status=400)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run JerebuWatch MY web server.")
    parser.add_argument("--host", default="127.0.0.1", help="Bind address")
    parser.add_argument("--port", type=int, default=8090, help="Port number")
    args = parser.parse_args()

    os.chdir(str(Path(__file__).resolve().parent))
    server = ThreadingHTTPServer((args.host, args.port), JerebuWatchHandler)
    print(f"JerebuWatch MY running at http://{args.host}:{args.port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down JerebuWatch MY.")
        server.server_close()


if __name__ == "__main__":
    main()
