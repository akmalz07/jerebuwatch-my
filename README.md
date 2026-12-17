# JerebuWatch MY 🇲🇾 — Geospatial Transboundary Haze Radar, 72-Hr IPU Forecast & Public Health Command

An interactive **Geospatial Air-Quality, Weather Prediction & Public-Health Impact Platform** for Malaysia (**JAS/DOE, KKM, KPM, NADMA & Insurers**), featuring a live animated **Malaysia–Sumatra–Kalimantan Southwest Monsoon Wind & Smoke Plume Radar**, **1-day atmospheric transport lag analytics (`r = 0.947`)**, a **72-hour IPU/PM2.5 weather predictor**, automatic **KPM school-closure (>200 IPU)** & **KKM asthma surge** alerts, downloadable **Executive Situation Reports (SitRep)**, and 6 SQLite-verified SQL queries.

**Live Geospatial Radar:** https://akmalz07.github.io/jerebuwatch-my/

## Key Analytical Highlights

1. **Animated Geospatial Plume & Wind Radar**: Visualizes Sumatra & Kalimantan fire hotspots, Southwest Monsoon wind-vector streamlines across the Strait of Malacca & Borneo, diffusing smoke plumes, 14-day episode time-lapse playback, and 8 clickable Malaysian DOE stations (`Johan Setia`, `Shah Alam`, `Batu Muda KL`, `Melaka`, `Larkin JB`, `Seberang Perai`, `Kuching`, `Kota Kinabalu`).
2. **24-Hour Atmospheric Transport Lag (`r = 0.947`)**: Regional Hotspot × Wind intensity predicts Malaysian PM2.5 surges at a peak **+1 day lag (`r = 0.947`)** vs. same-day (`r = 0.897`), providing an operational early-warning lead window for school closures, clinic nebulizer prep, and **Operasi Pembenihan Awan (OPA)** cloud seeding.
3. **Actionable "Apa Perlu Buat?" Playbook & SitRep Export**: Live tailored recommendations for parents/schools (KPM >200 SOP), public health clinics (KKM/N95), outdoor workers (DOSH/JKKP), and government/NADMA, plus one-click `.md` Executive SitRep export.

## Quickstart

```bash
# Run CLI haze lag & cloud-seeding summary
python -m jerebu_lab.cli

# Launch local Geospatial Radar + SQLite API (http://127.0.0.1:8090)
python app.py

# Run full unit, lag, SitRep & server integration tests
python -m unittest discover -s tests -v
```

## Official References & Data Sources

1. **Department of Environment Malaysia (JAS / APIMS)** ([apims.doe.gov.my](https://apims.doe.gov.my/)): Official IPU/API breakpoints and continuous PM2.5 station network.
2. **ASEAN Specialised Meteorological Centre (ASMC)** ([asmc.asean.org](https://asmc.asean.org/)): Regional Sumatra/Kalimantan satellite fire-hotspot surveillance and wind plume advisories.
3. **METMalaysia & NADMA** ([met.gov.my](https://www.met.gov.my/)): Southwest Monsoon wind regime, El Niño dryness indicators, and Operasi Pembenihan Awan (OPA).
4. **KPM (>200 IPU School Closure SOP) & KKM Haze Health Advisory** ([moh.gov.my](https://www.moh.gov.my/)): School closure triggers, N95 usage, and acute asthma/respiratory clinic guidance.
5. **WHO Global Air Quality Guidelines (PM2.5)**: Exposure-response benchmarks for respiratory health impacts.

> **Methodology Note:** `data/malaysia_jerebu_api.csv` is a **calibrated synthetic haze episode benchmark** modeled on official Malaysian DOE coordinates, ~24-hour SW Monsoon plume transport physics, and JAS/KPM/KKM thresholds.
