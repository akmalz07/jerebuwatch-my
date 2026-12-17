-- JerebuWatch MY: Production SQL Air Quality, Transboundary Haze & Public Health Queries (SQLite / PostgreSQL)
-- Table: malaysia_jerebu_api (8 Malaysian DOE stations x 14 haze episode days = 112 rows)

-- Q1: Peak Hazardous & Very Unhealthy Days Triggering KPM School Closures (IPU > 200)
SELECT
    date,
    station,
    state,
    ipu,
    pm25_ug_m3,
    category,
    asthma_visits,
    econ_loss_rm_m
FROM malaysia_jerebu_api
WHERE ipu > 200
ORDER BY ipu DESC, econ_loss_rm_m DESC
LIMIT 15;

-- Q2: 14-Day Cumulative Station Burden (Peak IPU, School Closures, Asthma & RM Loss via GROUP BY)
SELECT
    station,
    state,
    region,
    MAX(ipu) AS peak_ipu,
    ROUND(AVG(pm25_ug_m3), 1) AS avg_pm25,
    SUM(school_closure) AS school_closure_days,
    SUM(asthma_visits) AS total_asthma_visits,
    ROUND(SUM(econ_loss_rm_m), 1) AS total_econ_loss_rm_m
FROM malaysia_jerebu_api
GROUP BY station, state, region
ORDER BY peak_ipu DESC;

-- Q3: Transboundary Hotspot -> PM2.5 1-Day Atmospheric Transport Lag for Johan Setia (LAG Window)
SELECT
    date,
    hotspots_regional AS hotspots_today,
    LAG(hotspots_regional, 1) OVER (ORDER BY day) AS hotspots_prev_day,
    wind_kmh,
    rainfall_mm,
    pm25_ug_m3,
    ipu
FROM malaysia_jerebu_api
WHERE station = 'Johan Setia, Klang'
ORDER BY day;

-- Q4: Official JAS / DOE Air Quality Category Distribution & Health Impact (CASE / GROUP BY)
SELECT
    category,
    COUNT(*) AS station_days,
    ROUND(AVG(pm25_ug_m3), 1) AS avg_pm25_ug_m3,
    ROUND(AVG(asthma_visits), 0) AS avg_daily_asthma,
    ROUND(SUM(econ_loss_rm_m), 1) AS total_econ_loss_rm_m
FROM malaysia_jerebu_api
GROUP BY category
ORDER BY avg_pm25_ug_m3 DESC;

-- Q5: National Daily Economic Loss & School Closures Timeline (CTE + YoY/Day-over-Day Delta)
WITH daily AS (
    SELECT
        day,
        date,
        ROUND(AVG(ipu), 1) AS avg_national_ipu,
        MAX(ipu) AS max_station_ipu,
        SUM(school_closure) AS stations_closed,
        ROUND(SUM(econ_loss_rm_m), 1) AS daily_loss_rm_m
    FROM malaysia_jerebu_api
    GROUP BY day, date
)
SELECT
    date,
    avg_national_ipu,
    max_station_ipu,
    stations_closed,
    daily_loss_rm_m,
    ROUND(daily_loss_rm_m - LAG(daily_loss_rm_m) OVER (ORDER BY day), 1) AS dod_loss_delta_rm_m
FROM daily
ORDER BY day;

-- Q6: Worst 2 Haze Days Ranked per DOE Station (RANK Window Function)
WITH ranked AS (
    SELECT
        station,
        state,
        date,
        ipu,
        pm25_ug_m3,
        econ_loss_rm_m,
        RANK() OVER (PARTITION BY station ORDER BY ipu DESC, pm25_ug_m3 DESC) AS severity_rank
    FROM malaysia_jerebu_api
)
SELECT station, state, severity_rank, date, ipu, pm25_ug_m3, econ_loss_rm_m
FROM ranked
WHERE severity_rank <= 2
ORDER BY ipu DESC;
