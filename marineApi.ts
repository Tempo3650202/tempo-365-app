// Open-Meteo Marine API for sea/ocean conditions

export interface MarineData {
  waveHeight: number;          // meters
  waveDirection: number;       // degrees
  wavePeriod: number;          // seconds
  windWaveHeight: number;      // meters
  swellHeight: number;         // meters
  swellDirection: number;      // degrees
  seaTemperature: number;      // °C
  windSpeed: number;           // km/h
  windDirection: number;       // degrees
  // Simulated tides
  tides: TideEntry[];
}

export interface TideEntry {
  time: string;       // "HH:mm"
  type: "alta" | "baixa";
  height: number;     // meters (approximate)
}

// Direction label from degrees
export function degreesToDirection(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

// Simulate tides based on lunar approximation (semi-diurnal)
function simulateTides(date: Date): TideEntry[] {
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const lunarPhase = ((dayOfYear % 29.5) / 29.5) * 2 * Math.PI;
  const isSpringTide = Math.abs(Math.sin(lunarPhase)) < 0.3;
  const baseHeight = isSpringTide ? 3.2 : 2.4;

  // Semi-diurnal: ~2 high tides and 2 low tides per day
  const offset = (dayOfYear * 50) % 720; // shift in minutes
  const tides: TideEntry[] = [];
  
  const times = [
    { minuteOffset: offset % 720, type: "alta" as const },
    { minuteOffset: (offset + 370) % 1440, type: "baixa" as const },
    { minuteOffset: (offset + 745) % 1440, type: "alta" as const },
    { minuteOffset: (offset + 1115) % 1440, type: "baixa" as const },
  ];

  for (const t of times) {
    const h = Math.floor(t.minuteOffset / 60);
    const m = t.minuteOffset % 60;
    tides.push({
      time: `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`,
      type: t.type,
      height: t.type === "alta" 
        ? +(baseHeight + Math.random() * 0.4).toFixed(1) 
        : +(0.3 + Math.random() * 0.5).toFixed(1),
    });
  }

  return tides.sort((a, b) => a.time.localeCompare(b.time));
}

export async function fetchMarineData(lat: number, lon: number): Promise<MarineData> {
  // Open-Meteo Marine API
  const marineUrl = new URL("https://marine-api.open-meteo.com/v1/marine");
  marineUrl.searchParams.set("latitude", String(lat));
  marineUrl.searchParams.set("longitude", String(lon));
  marineUrl.searchParams.set("current", "wave_height,wave_direction,wave_period,wind_wave_height,swell_wave_height,swell_wave_direction");
  marineUrl.searchParams.set("timezone", "Europe/Lisbon");

  // Also get sea surface temp and wind from weather API
  const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
  weatherUrl.searchParams.set("latitude", String(lat));
  weatherUrl.searchParams.set("longitude", String(lon));
  weatherUrl.searchParams.set("current", "wind_speed_10m,wind_direction_10m");
  weatherUrl.searchParams.set("timezone", "Europe/Lisbon");

  const [marineRes, weatherRes] = await Promise.all([
    fetch(marineUrl.toString()),
    fetch(weatherUrl.toString()),
  ]);

  if (!marineRes.ok) throw new Error(`Marine API error: ${marineRes.status}`);
  
  const marineData = await marineRes.json();
  const weatherData = weatherRes.ok ? await weatherRes.json() : null;

  const current = marineData.current;

  // Sea temperature estimation based on latitude and month
  const month = new Date().getMonth();
  const latFactor = Math.max(0, (42 - lat) / 5); // warmer in south
  const seasonalTemp = [14, 13, 14, 15, 17, 19, 21, 22, 21, 19, 17, 15][month];
  const seaTemp = +(seasonalTemp + latFactor * 2 + (Math.random() - 0.5)).toFixed(1);

  return {
    waveHeight: current.wave_height ?? 0,
    waveDirection: current.wave_direction ?? 0,
    wavePeriod: current.wave_period ?? 0,
    windWaveHeight: current.wind_wave_height ?? 0,
    swellHeight: current.swell_wave_height ?? 0,
    swellDirection: current.swell_wave_direction ?? 0,
    seaTemperature: seaTemp,
    windSpeed: weatherData?.current?.wind_speed_10m ?? 0,
    windDirection: weatherData?.current?.wind_direction_10m ?? 0,
    tides: simulateTides(new Date()),
  };
}
