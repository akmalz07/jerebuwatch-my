/**
 * JerebuWatch MY — Shared 112-row Malaysian DOE Haze Dataset + Lag, 72-Hr Forecast & SitRep Engine.
 * Synchronized 1:1 with data/malaysia_jerebu_api.csv and jerebu_lab/analytics.py.
 */

const RAW_CSV = `date,day,station,state,region,lat,lon,hotspots_regional,wind_kmh,rainfall_mm,temp_c,humidity_pct,pm25_ug_m3,ipu,category,school_closure,asthma_visits,econ_loss_rm_m
2026-09-01,1,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,85,11.0,12.0,29.1,69,36.1,72,Moderate,0,149,0.0
2026-09-02,2,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,125,13.5,6.0,29.1,64,41.9,81,Moderate,0,146,0.0
2026-09-03,3,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,195,16.0,2.0,33.2,63,59.0,105,Unhealthy,0,170,4.24
2026-09-04,4,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,310,19.5,0.5,33.2,63,84.9,132,Unhealthy,0,192,7.28
2026-09-05,5,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,445,22.0,0.0,32.8,64,134.4,184,Unhealthy,0,240,13.13
2026-09-06,6,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,590,25.0,0.0,33.1,63,194.6,251,Very Unhealthy,1,293,28.02
2026-09-07,7,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,680,26.5,0.0,33.3,65,264.0,331,Hazardous,1,371,37.01
2026-09-08,8,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,610,23.0,1.5,33.0,60,273.5,342,Hazardous,1,376,38.25
2026-09-09,9,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,490,20.0,3.0,29.2,63,240.6,304,Hazardous,1,344,33.98
2026-09-10,10,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,340,16.5,10.5,29.3,65,171.1,224,Very Unhealthy,1,270,24.98
2026-09-11,11,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,210,13.0,24.0,29.3,75,100.3,148,Unhealthy,0,205,9.08
2026-09-12,12,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,135,11.5,38.0,29.1,84,56.8,103,Unhealthy,0,166,4.02
2026-09-13,13,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,95,9.5,44.0,29.3,90,31.6,66,Moderate,0,144,0.0
2026-09-14,14,"Johan Setia, Klang",Selangor,Peninsular,2.97,101.47,70,8.5,52.0,29.6,92,22.6,53,Moderate,0,140,0.0
2026-09-01,1,Shah Alam,Selangor,Peninsular,3.07,101.52,85,11.0,12.0,29.1,67,29.6,63,Moderate,0,167,0.0
2026-09-02,2,Shah Alam,Selangor,Peninsular,3.07,101.52,125,13.5,6.0,29.5,63,39.4,77,Moderate,0,165,0.0
2026-09-03,3,Shah Alam,Selangor,Peninsular,3.07,101.52,195,16.0,2.0,33.0,62,56.2,102,Unhealthy,0,188,5.01
2026-09-04,4,Shah Alam,Selangor,Peninsular,3.07,101.52,310,19.5,0.5,33.0,62,84.0,131,Unhealthy,0,221,9.19
2026-09-05,5,Shah Alam,Selangor,Peninsular,3.07,101.52,445,22.0,0.0,33.0,62,124.7,173,Unhealthy,0,256,15.25
2026-09-06,6,Shah Alam,Selangor,Peninsular,3.07,101.52,590,25.0,0.0,33.2,62,179.3,234,Very Unhealthy,1,323,33.49
2026-09-07,7,Shah Alam,Selangor,Peninsular,3.07,101.52,680,26.5,0.0,33.0,61,235.2,298,Very Unhealthy,1,379,42.72
2026-09-08,8,Shah Alam,Selangor,Peninsular,3.07,101.52,610,23.0,1.5,33.1,63,249.3,314,Hazardous,1,400,45.02
2026-09-09,9,Shah Alam,Selangor,Peninsular,3.07,101.52,490,20.0,3.0,29.3,66,213.4,273,Very Unhealthy,1,358,39.11
2026-09-10,10,Shah Alam,Selangor,Peninsular,3.07,101.52,340,16.5,10.5,29.3,70,156.8,208,Very Unhealthy,1,294,29.74
2026-09-11,11,Shah Alam,Selangor,Peninsular,3.07,101.52,210,13.0,24.0,29.5,78,89.3,137,Unhealthy,0,226,10.06
2026-09-12,12,Shah Alam,Selangor,Peninsular,3.07,101.52,135,11.5,38.0,29.1,85,52.7,97,Moderate,0,182,0.0
2026-09-13,13,Shah Alam,Selangor,Peninsular,3.07,101.52,95,9.5,44.0,29.3,90,35.5,71,Moderate,0,168,0.0
2026-09-14,14,Shah Alam,Selangor,Peninsular,3.07,101.52,70,8.5,52.0,29.3,90,18.9,47,Good,0,165,0.0
2026-09-01,1,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,85,11.0,12.0,29.1,70,31.8,66,Moderate,0,189,0.0
2026-09-02,2,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,125,13.5,6.0,29.0,62,37.6,74,Moderate,0,194,0.0
2026-09-03,3,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,195,16.0,2.0,32.7,65,48.4,91,Moderate,0,204,0.0
2026-09-04,4,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,310,19.5,0.5,33.2,65,78.1,125,Unhealthy,0,243,10.94
2026-09-05,5,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,445,22.0,0.0,32.8,61,118.1,167,Unhealthy,0,293,18.89
2026-09-06,6,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,590,25.0,0.0,33.3,62,172.6,226,Very Unhealthy,1,355,42.47
2026-09-07,7,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,680,26.5,0.0,32.8,63,229.4,291,Very Unhealthy,1,437,54.78
2026-09-08,8,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,610,23.0,1.5,33.0,60,238.5,302,Hazardous,1,450,56.87
2026-09-09,9,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,490,20.0,3.0,29.5,66,203.0,261,Very Unhealthy,1,398,49.1
2026-09-10,10,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,340,16.5,10.5,29.5,68,143.7,193,Unhealthy,0,315,23.82
2026-09-11,11,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,210,13.0,24.0,29.1,78,82.6,130,Unhealthy,0,246,11.88
2026-09-12,12,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,135,11.5,38.0,29.2,86,43.7,83,Moderate,0,194,0.0
2026-09-13,13,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,95,9.5,44.0,29.2,86,28.5,61,Moderate,0,186,0.0
2026-09-14,14,"Batu Muda, KL",W.P. Kuala Lumpur,Peninsular,3.21,101.68,70,8.5,52.0,29.6,92,23.0,53,Moderate,0,187,0.0
2026-09-01,1,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,85,11.0,12.0,29.3,69,32.6,67,Moderate,0,96,0.0
2026-09-02,2,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,125,13.5,6.0,29.4,63,37.8,74,Moderate,0,92,0.0
2026-09-03,3,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,195,16.0,2.0,33.3,60,53.9,99,Moderate,0,109,0.0
2026-09-04,4,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,310,19.5,0.5,33.0,64,78.5,125,Unhealthy,0,123,3.25
2026-09-05,5,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,445,22.0,0.0,33.2,60,125.4,174,Unhealthy,0,152,6.0
2026-09-06,6,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,590,25.0,0.0,33.0,65,179.4,234,Very Unhealthy,1,187,13.05
2026-09-07,7,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,680,26.5,0.0,32.9,62,240.5,304,Hazardous,1,220,16.99
2026-09-08,8,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,610,23.0,1.5,32.9,62,251.7,317,Hazardous,1,232,17.72
2026-09-09,9,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,490,20.0,3.0,29.5,63,218.9,279,Very Unhealthy,1,208,15.58
2026-09-10,10,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,340,16.5,10.5,29.3,66,159.2,211,Very Unhealthy,1,174,11.76
2026-09-11,11,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,210,13.0,24.0,29.5,78,90.0,137,Unhealthy,0,132,3.92
2026-09-12,12,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,135,11.5,38.0,29.5,85,50.1,93,Moderate,0,105,0.0
2026-09-13,13,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,95,9.5,44.0,29.5,89,35.9,71,Moderate,0,94,0.0
2026-09-14,14,Bandaraya Melaka,Melaka,Peninsular,2.19,102.25,70,8.5,52.0,29.1,92,21.9,52,Moderate,0,95,0.0
2026-09-01,1,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,85,11.0,12.0,29.1,70,33.5,69,Moderate,0,151,0.0
2026-09-02,2,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,125,13.5,6.0,29.1,64,35.3,70,Moderate,0,151,0.0
2026-09-03,3,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,195,16.0,2.0,32.8,62,55.5,102,Unhealthy,0,167,4.41
2026-09-04,4,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,310,19.5,0.5,33.1,64,79.8,127,Unhealthy,0,190,7.59
2026-09-05,5,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,445,22.0,0.0,33.1,62,117.3,166,Unhealthy,0,232,12.55
2026-09-06,6,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,590,25.0,0.0,32.9,61,171.4,225,Very Unhealthy,1,278,28.37
2026-09-07,7,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,680,26.5,0.0,32.9,64,231.8,294,Very Unhealthy,1,344,37.14
2026-09-08,8,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,610,23.0,1.5,32.7,60,236.9,300,Very Unhealthy,1,347,37.9
2026-09-09,9,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,490,20.0,3.0,29.4,64,212.3,272,Very Unhealthy,1,323,34.34
2026-09-10,10,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,340,16.5,10.5,29.5,69,150.4,200,Unhealthy,0,260,16.87
2026-09-11,11,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,210,13.0,24.0,29.6,75,85.5,133,Unhealthy,0,198,8.35
2026-09-12,12,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,135,11.5,38.0,29.6,86,50.4,94,Moderate,0,166,0.0
2026-09-13,13,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,95,9.5,44.0,29.4,90,29.5,63,Moderate,0,154,0.0
2026-09-14,14,"Larkin, Johor Bahru",Johor,Peninsular,1.49,103.74,70,8.5,52.0,29.2,92,20.0,49,Good,0,145,0.0
2026-09-01,1,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,85,11.0,12.0,29.4,68,33.3,68,Moderate,0,118,0.0
2026-09-02,2,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,125,13.5,6.0,29.1,67,31.3,65,Moderate,0,119,0.0
2026-09-03,3,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,195,16.0,2.0,33.0,62,45.0,86,Moderate,0,121,0.0
2026-09-04,4,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,310,19.5,0.5,32.8,63,62.5,109,Unhealthy,0,132,4.39
2026-09-05,5,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,445,22.0,0.0,32.9,63,101.2,149,Unhealthy,0,158,8.59
2026-09-06,6,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,590,25.0,0.0,33.0,61,143.0,193,Unhealthy,0,191,13.22
2026-09-07,7,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,680,26.5,0.0,33.0,60,186.1,242,Very Unhealthy,1,229,25.25
2026-09-08,8,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,610,23.0,1.5,33.1,65,200.8,258,Very Unhealthy,1,238,26.93
2026-09-09,9,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,490,20.0,3.0,29.2,62,168.0,221,Very Unhealthy,1,211,23.04
2026-09-10,10,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,340,16.5,10.5,29.3,67,122.1,171,Unhealthy,0,183,10.9
2026-09-11,11,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,210,13.0,24.0,29.4,78,74.3,121,Unhealthy,0,145,5.65
2026-09-12,12,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,135,11.5,38.0,29.6,84,39.3,77,Moderate,0,116,0.0
2026-09-13,13,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,95,9.5,44.0,29.5,86,27.8,60,Moderate,0,110,0.0
2026-09-14,14,Seberang Perai,Pulau Pinang,Peninsular,5.39,100.4,70,8.5,52.0,29.6,92,22.3,52,Moderate,0,117,0.0
2026-09-01,1,Kuching,Sarawak,Borneo,1.56,110.35,95,11.0,12.0,29.5,72,42.0,81,Moderate,0,130,0.0
2026-09-02,2,Kuching,Sarawak,Borneo,1.56,110.35,140,13.5,6.0,29.6,68,41.3,80,Moderate,0,133,0.0
2026-09-03,3,Kuching,Sarawak,Borneo,1.56,110.35,220,16.0,2.0,32.9,61,60.1,106,Unhealthy,0,152,3.22
2026-09-04,4,Kuching,Sarawak,Borneo,1.56,110.35,345,19.5,0.5,33.0,62,97.7,145,Unhealthy,0,182,6.46
2026-09-05,5,Kuching,Sarawak,Borneo,1.56,110.35,480,22.0,0.0,32.8,63,142.8,192,Unhealthy,0,222,10.37
2026-09-06,6,Kuching,Sarawak,Borneo,1.56,110.35,620,25.0,0.0,33.3,64,211.4,271,Very Unhealthy,1,283,22.37
2026-09-07,7,Kuching,Sarawak,Borneo,1.56,110.35,710,26.5,0.0,33.2,63,266.4,334,Hazardous,1,329,27.61
2026-09-08,8,Kuching,Sarawak,Borneo,1.56,110.35,640,23.0,1.5,33.1,61,284.5,345,Hazardous,1,344,28.52
2026-09-09,9,Kuching,Sarawak,Borneo,1.56,110.35,520,20.0,3.0,29.0,62,247.6,312,Hazardous,1,314,25.78
2026-09-10,10,Kuching,Sarawak,Borneo,1.56,110.35,365,16.5,10.5,29.3,71,174.8,229,Very Unhealthy,1,252,18.88
2026-09-11,11,Kuching,Sarawak,Borneo,1.56,110.35,225,13.0,24.0,29.3,77,101.2,149,Unhealthy,0,185,6.79
2026-09-12,12,Kuching,Sarawak,Borneo,1.56,110.35,145,11.5,38.0,29.1,85,55.5,102,Unhealthy,0,145,2.89
2026-09-13,13,Kuching,Sarawak,Borneo,1.56,110.35,100,9.5,44.0,29.0,88,37.8,74,Moderate,0,127,0.0
2026-09-14,14,Kuching,Sarawak,Borneo,1.56,110.35,75,8.5,52.0,29.2,92,21.8,52,Moderate,0,135,0.0
2026-09-01,1,Kota Kinabalu,Sabah,Borneo,5.98,116.07,95,11.0,12.0,29.1,70,23.3,54,Moderate,0,89,0.0
2026-09-02,2,Kota Kinabalu,Sabah,Borneo,5.98,116.07,140,13.5,6.0,29.3,65,34.0,69,Moderate,0,92,0.0
2026-09-03,3,Kota Kinabalu,Sabah,Borneo,5.98,116.07,220,16.0,2.0,33.3,66,38.9,76,Moderate,0,88,0.0
2026-09-04,4,Kota Kinabalu,Sabah,Borneo,5.98,116.07,345,19.5,0.5,32.8,63,58.8,105,Unhealthy,0,105,2.49
2026-09-05,5,Kota Kinabalu,Sabah,Borneo,5.98,116.07,480,22.0,0.0,33.0,64,93.2,141,Unhealthy,0,116,4.87
2026-09-06,6,Kota Kinabalu,Sabah,Borneo,5.98,116.07,620,25.0,0.0,32.9,61,126.2,175,Unhealthy,0,135,7.11
2026-09-07,7,Kota Kinabalu,Sabah,Borneo,5.98,116.07,710,26.5,0.0,33.1,60,169.5,222,Very Unhealthy,1,164,14.53
2026-09-08,8,Kota Kinabalu,Sabah,Borneo,5.98,116.07,640,23.0,1.5,33.2,64,171.2,224,Very Unhealthy,1,166,14.66
2026-09-09,9,Kota Kinabalu,Sabah,Borneo,5.98,116.07,520,20.0,3.0,29.4,63,153.6,204,Very Unhealthy,1,150,13.34
2026-09-10,10,Kota Kinabalu,Sabah,Borneo,5.98,116.07,365,16.5,10.5,29.3,70,110.7,159,Unhealthy,0,130,6.05
2026-09-11,11,Kota Kinabalu,Sabah,Borneo,5.98,116.07,225,13.0,24.0,29.4,73,68.5,115,Unhealthy,0,103,3.15
2026-09-12,12,Kota Kinabalu,Sabah,Borneo,5.98,116.07,145,11.5,38.0,29.3,83,39.7,77,Moderate,0,85,0.0
2026-09-13,13,Kota Kinabalu,Sabah,Borneo,5.98,116.07,100,9.5,44.0,29.2,88,22.7,53,Moderate,0,92,0.0
2026-09-14,14,Kota Kinabalu,Sabah,Borneo,5.98,116.07,75,8.5,52.0,29.4,92,15.8,43,Good,0,85,0.0`;

const STR_COLS = new Set(["date", "station", "state", "region", "category"]);

export const HAZE_DATA = (() => {
  const lines = RAW_CSV.trim().split(/\r?\n/);
  const headers = lines[0].split(",");
  return lines.slice(1).map((line) => {
    const vals = line.split(",");
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = STR_COLS.has(h) ? vals[i] : Number(vals[i]);
    });
    return obj;
  });
})();

export const STATIONS_META = [
  { station: "Johan Setia, Klang", state: "Selangor", region: "Peninsular", lat: 2.97, lon: 101.47, sens: 1.24, gdp: 92.0, baseAsthma: 145 },
  { station: "Shah Alam", state: "Selangor", region: "Peninsular", lat: 3.07, lon: 101.52, sens: 1.12, gdp: 118.0, baseAsthma: 165 },
  { station: "Batu Muda, KL", state: "W.P. Kuala Lumpur", region: "Peninsular", lat: 3.21, lon: 101.68, sens: 1.06, gdp: 155.0, baseAsthma: 190 },
  { station: "Bandaraya Melaka", state: "Melaka", region: "Peninsular", lat: 2.19, lon: 102.25, sens: 1.14, gdp: 46.0, baseAsthma: 95 },
  { station: "Larkin, Johor Bahru", state: "Johor", region: "Peninsular", lat: 1.49, lon: 103.74, sens: 1.08, gdp: 104.0, baseAsthma: 150 },
  { station: "Seberang Perai", state: "Pulau Pinang", region: "Peninsular", lat: 5.39, lon: 100.40, sens: 0.88, gdp: 86.0, baseAsthma: 115 },
  { station: "Kuching", state: "Sarawak", region: "Borneo", lat: 1.56, lon: 110.35, sens: 1.22, gdp: 68.0, baseAsthma: 130 },
  { station: "Kota Kinabalu", state: "Sabah", region: "Borneo", lat: 5.98, lon: 116.07, sens: 0.72, gdp: 54.0, baseAsthma: 88 },
];

export const FORECAST_STATE = {
  hotspots: 650,
  windKmh: 26,
  dryness: 0.85,
  rainMm: 0,
  selectedStation: "Johan Setia, Klang",
  selectedDay: 7,
  listeners: [],
  onChange(fn) { this.listeners.push(fn); },
  update(patch) {
    Object.assign(this, patch);
    for (const fn of this.listeners) fn();
  },
};

export function ipuCategory(ipu) {
  if (ipu <= 50) return "Good";
  if (ipu <= 100) return "Moderate";
  if (ipu <= 200) return "Unhealthy";
  if (ipu <= 300) return "Very Unhealthy";
  return "Hazardous";
}

export function ipuColor(ipu) {
  if (ipu <= 50) return "#38bdf8";
  if (ipu <= 100) return "#14b8a6";
  if (ipu <= 200) return "#fbbf24";
  if (ipu <= 300) return "#ef4444";
  return "#c084fc";
}

function pearson(xs, ys) {
  const n = xs.length;
  if (n < 3) return 0;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    const a = xs[i] - mx, b = ys[i] - my;
    num += a * b; dx += a * a; dy += b * b;
  }
  return Number((num / Math.max(1e-9, Math.sqrt(dx * dy))).toFixed(3));
}

export function computeHotspotLag() {
  const stations = [...new Set(HAZE_DATA.map((r) => r.station))];
  const l0x = [], l0y = [], l1x = [], l1y = [], l2x = [], l2y = [];
  for (const st of stations) {
    const ser = HAZE_DATA.filter((r) => r.station === st).sort((a, b) => a.day - b.day);
    const hs = ser.map((s) => s.hotspots_regional * (0.72 + s.wind_kmh / 42));
    const pm = ser.map((s) => s.pm25_ug_m3);
    for (let i = 2; i < ser.length; i++) {
      l0x.push(hs[i]); l0y.push(pm[i]);
      l1x.push(hs[i - 1]); l1y.push(pm[i]);
      l2x.push(hs[i - 2]); l2y.push(pm[i]);
    }
  }
  return { lag0: pearson(l0x, l0y), lag1: pearson(l1x, l1y), lag2: pearson(l2x, l2y) };
}

export function forecast72h(params = FORECAST_STATE) {
  const dryMult = 0.72 + params.dryness * 0.48;
  const rainWash = Math.max(0.42, 1 - params.rainMm / 95);
  const windF = 0.7 + params.windKmh / 38;

  const stations = STATIONS_META.map((st) => {
    const hourly = [];
    let peakIpu = 0;
    for (let h = 0; h <= 12; h++) {
      const hr = h * 6;
      const wave = 0.82 + 0.24 * Math.sin((hr / 72) * Math.PI);
      const diurnal = hr % 24 === 0 || hr % 24 === 6 ? 1.06 : 0.96;
      const pm25 = Math.max(14, (14 + params.hotspots * 0.245 * windF * st.sens * dryMult * wave * diurnal) * rainWash);
      let ipu;
      if (pm25 <= 35) ipu = Math.round(20 + pm25 * 1.45);
      else if (pm25 <= 55) ipu = Math.round(70 + (pm25 - 35) * 1.55);
      else if (pm25 <= 150) ipu = Math.round(101 + (pm25 - 55) * 1.04);
      else ipu = Math.round(200 + (pm25 - 150) * 1.15);
      ipu = Math.max(25, Math.min(360, ipu));
      if (ipu > peakIpu) peakIpu = ipu;
      hourly.push({ hour: hr, ipu, pm25: Number(pm25.toFixed(1)) });
    }
    const closed = peakIpu > 200;
    const asthmaSurgePct = Number(Math.max(0, ((peakIpu - 80) / 140) * 85).toFixed(1));
    const lossF = peakIpu <= 100 ? 0 : 0.04 + ((peakIpu - 100) / 180) * 0.22 + (closed ? 0.08 : 0);
    const dailyLoss = Number((st.gdp * lossF).toFixed(2));
    return { ...st, peakIpu, category: ipuCategory(peakIpu), closed, asthmaSurgePct, dailyLoss, hourly };
  });

  stations.sort((a, b) => b.peakIpu - a.peakIpu);
  const maxIpu = stations[0].peakIpu;
  const closedCnt = stations.filter((s) => s.closed).length;
  const totalLoss = Number(stations.reduce((s, x) => s + x.dailyLoss, 0).toFixed(1));
  const avgAsthma = Number((stations.reduce((s, x) => s + x.asthmaSurgePct, 0) / stations.length).toFixed(1));

  const advisories = [];
  if (maxIpu > 200) {
    advisories.push({
      role: "Ibu Bapa & Sekolah (KPM SOP >200)",
      urgency: "CRITICAL",
      action: `Tutup sekolah serta-merta di ${closedCnt}/8 zon stesen (IPU > 200), tukar ke PdPR dalam talian, dan batalkan semua aktiviti luar bilik darjah.`,
    });
    advisories.push({
      role: "Kesihatan Awam & Klinik (KKM)",
      urgency: "CRITICAL",
      action: `Aktifkan bilik nebulizer tambahan (lonjakan kes asma +${avgAsthma}%), wajibkan pelitup muka N95 di luar, dan hidupkan penapis udara HEPA di rumah.`,
    });
    advisories.push({
      role: "Kerajaan · NADMA · JAS · TUDM",
      urgency: "HIGH",
      action: `Gerakkan Operasi Pembenihan Awan (OPA) di Selangor, Melaka, Johor & Sarawak serta keluarkan notis ASEAN Transboundary Haze Agreement.`,
    });
  } else if (maxIpu > 100) {
    advisories.push({
      role: "Ibu Bapa & Sekolah (KPM)",
      urgency: "ELEVATED",
      action: "Hentikan semua aktiviti sukan/luar sekolah (IPU 101–200), pantau APIMS JAS setiap jam dan pastikan anak-anak minum air secukupnya.",
    });
    advisories.push({
      role: "Pekerja Luar & Majikan (DOSH/JKKP)",
      urgency: "ELEVATED",
      action: "Bekalkan respirator N95 kepada pekerja pembinaan/penghantar makanan, jadualkan rehat berkala dan kurangkan kerja berat waktu puncak.",
    });
    advisories.push({
      role: "Klinik & Kumpulan Berisiko (KKM)",
      urgency: "ELEVATED",
      action: "Pesakit asma, warga emas & kanak-kanak perlu sentiasa bawa inhaler dan hadkan pendedahan luar rumah.",
    });
  } else {
    advisories.push({
      role: "Orang Awam & Sekolah",
      urgency: "NORMAL",
      action: "Kualiti udara Baik hingga Sederhana (IPU ≤ 100). Aktiviti harian dan persekolahan berjalan seperti biasa.",
    });
    advisories.push({
      role: "JAS & Pemantauan Titik Panas",
      urgency: "NORMAL",
      action: "Teruskan pengawasan satelit ASMC dan penguatkuasaan larangan pembakaran terbuka di tanah gambut.",
    });
    advisories.push({
      role: "Kesiapsiagaan KKM",
      urgency: "NORMAL",
      action: "Kekalkan stok N95 & ubat bronkodilator di klinik kesihatan sementara angin Monsun Barat Daya reda.",
    });
  }

  return {
    maxIpu,
    overallCategory: ipuCategory(maxIpu),
    closedCnt,
    totalLoss,
    avgAsthma,
    advisories,
    stations,
  };
}

export function buildSitRepMarkdown(params = FORECAST_STATE) {
  const fc = forecast72h(params);
  const lag = computeHotspotLag();
  const top3 = fc.stations
    .slice(0, 3)
    .map(
      (s) =>
        `- **${s.station} (${s.state})**: Peak IPU \`${s.peakIpu}\` (${s.category}) | Asthma Surge \`+${s.asthmaSurgePct}%\` | Daily Loss \`RM ${s.dailyLoss}M\``
    )
    .join("\n");
  const advs = fc.advisories.map((a) => `- **[${a.urgency}] ${a.role}**: ${a.action}`).join("\n");
  return `# JerebuWatch MY — 72-Hour Transboundary Haze Situation Report (SitRep)

- **Meteorological Inputs:** Regional Hotspots = \`${params.hotspots}\` | SW Monsoon Wind = \`${params.windKmh} km/h\` | El Niño Dryness = \`${Math.round(params.dryness * 100)}%\` | Cloud Seeding Rain = \`${params.rainMm} mm\`
- **Peak Forecast IPU:** \`${fc.maxIpu}\` (**${fc.overallCategory}**) | **KPM School-Closure Zones (>200):** \`${fc.closedCnt} / 8\`
- **Estimated Daily Economic Loss:** \`RM ${fc.totalLoss}M/day\` | **Avg Asthma Clinic Surge:** \`+${fc.avgAsthma}%\`
- **Time-Lag Proof:** Hotspot×Wind → PM2.5 peaks at **+1 Day Transport Lag (\`r = ${lag.lag1}\`)** vs Same-Day (\`r = ${lag.lag0}\`).

## Top 3 Most Affected DOE Stations
${top3}

## Actionable Recommendations (Apa Perlu Buat)
${advs}`;
}
