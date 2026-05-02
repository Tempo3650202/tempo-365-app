import type { WeatherCondition, DistrictWeather, HourlyForecast, DailyForecast } from "@/data/weatherData";

// Coordinates for all 18 districts of continental Portugal
const DISTRICT_COORDS: Record<string, { lat: number; lon: number }> = {
  "Aveiro":           { lat: 40.6405, lon: -8.6538 },
  "Beja":             { lat: 38.0154, lon: -7.8631 },
  "Braga":            { lat: 41.5503, lon: -8.4200 },
  "Bragança":         { lat: 41.8057, lon: -6.7589 },
  "Castelo Branco":   { lat: 39.8223, lon: -7.4931 },
  "Coimbra":          { lat: 40.2033, lon: -8.4103 },
  "Évora":            { lat: 38.5667, lon: -7.9000 },
  "Faro":             { lat: 37.0194, lon: -7.9322 },
  "Guarda":           { lat: 40.5373, lon: -7.2676 },
  "Leiria":           { lat: 39.7437, lon: -8.8070 },
  "Lisboa":           { lat: 38.7223, lon: -9.1393 },
  "Portalegre":       { lat: 39.2968, lon: -7.4284 },
  "Porto":            { lat: 41.1579, lon: -8.6291 },
  "Santarém":         { lat: 39.2369, lon: -8.6850 },
  "Setúbal":          { lat: 38.5244, lon: -8.8882 },
  "Viana do Castelo": { lat: 41.6937, lon: -8.8327 },
  "Vila Real":        { lat: 41.2959, lon: -7.7464 },
  "Viseu":            { lat: 40.6610, lon: -7.9097 },
};

// Map WMO weather codes to our WeatherCondition type
function wmoToCondition(code: number): WeatherCondition {
  if (code <= 1) return "clear";
  if (code <= 3) return "partly-cloudy";
  if (code <= 48) return "cloudy";
  if (code <= 67 || (code >= 80 && code <= 82)) return "rainy";
  if (code >= 95) return "stormy";
  if (code >= 71 && code <= 77) return "rainy"; // snow → rainy icon
  return "cloudy";
}

const conditionSummaries: Record<WeatherCondition, string[]> = {
  clear: [
    "Dia soalheiro e agradável. Perfeito para atividades ao ar livre.",
    "Céu limpo durante todo o dia. Aproveite o sol!",
  ],
  "partly-cloudy": [
    "Algumas nuvens, mas com boas abertas de sol.",
    "Períodos de céu nublado com sol entre nuvens.",
  ],
  cloudy: [
    "Céu encoberto. Temperaturas amenas.",
    "Dia nublado, sem chuva prevista.",
  ],
  rainy: [
    "Chuva prevista para várias horas. Leve guarda-chuva.",
    "Dia chuvoso. Ideal para atividades de interior.",
  ],
  stormy: [
    "Tempestade prevista. Evite atividades ao ar livre.",
    "Trovoada e chuva forte esperadas.",
  ],
};

const nightConditionSummaries: Partial<Record<WeatherCondition, string[]>> = {
  clear: [
    "Noite de céu limpo com luar. Boa visibilidade.",
    "Céu limpo durante a noite. Aproveite a tranquilidade.",
  ],
  "partly-cloudy": [
    "Algumas nuvens, mas com boas abertas de luar.",
    "Períodos de céu nublado com luar entre nuvens.",
  ],
};

export async function fetchDistrictWeather(
  district: string,
  overrideLat?: number,
  overrideLon?: number,
  locationLabel?: string
): Promise<DistrictWeather> {
  const defaultCoords = DISTRICT_COORDS[district];
  if (!defaultCoords && !overrideLat) throw new Error(`Distrito desconhecido: ${district}`);
  const coords = (overrideLat && overrideLon) ? { lat: overrideLat, lon: overrideLon } : defaultCoords;

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(coords.lat));
  url.searchParams.set("longitude", String(coords.lon));
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m");
  url.searchParams.set("hourly", "temperature_2m,apparent_temperature,weather_code,precipitation_probability,wind_speed_10m");
  url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset");
  url.searchParams.set("timezone", "Europe/Lisbon");
  url.searchParams.set("forecast_days", "7");

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();

  const current = data.current;
  const condition = wmoToCondition(current.weather_code);
  const isNight = new Date().getHours() >= 21 || new Date().getHours() < 6;
  const summaryList = (isNight && nightConditionSummaries[condition]) ? nightConditionSummaries[condition]! : conditionSummaries[condition];

  // Build hourly for all 7 days (168 hours total)
  const allHourly: HourlyForecast[][] = [];
  for (let d = 0; d < 7; d++) {
    const dayHours: HourlyForecast[] = [];
    const startIdx = d * 24;
    const step = d >= 4 ? 3 : 1; // 3-hour intervals for days 4-6
    for (let h = 0; h < 24; h += step) {
      const idx = startIdx + h;
      dayHours.push({
        hour: h,
        temp: Math.round(data.hourly.temperature_2m[idx]),
        feelsLike: Math.round(data.hourly.apparent_temperature?.[idx] ?? data.hourly.temperature_2m[idx]),
        condition: wmoToCondition(data.hourly.weather_code[idx]),
        precipitation: data.hourly.precipitation_probability[idx] ?? 0,
        wind: Math.round(data.hourly.wind_speed_10m[idx] ?? 0),
      });
    }
    allHourly.push(dayHours);
  }

  // Today's hourly (for the existing HourlyTimeline)
  const hourly = allHourly[0];

  // Build weekly
  const dayNames = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  const dayShorts = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const weekly: DailyForecast[] = data.daily.time.map((dateStr: string, i: number) => {
    const date = new Date(dateStr + "T00:00:00");
    const dow = date.getDay();
    return {
      day: i === 0 ? "Hoje" : i === 1 ? "Amanhã" : dayNames[dow],
      dayShort: i === 0 ? "Hoje" : i === 1 ? "Amanhã" : dayShorts[dow],
      min: Math.round(data.daily.temperature_2m_min[i]),
      max: Math.round(data.daily.temperature_2m_max[i]),
      feelsLikeMin: Math.round(data.daily.apparent_temperature_min?.[i] ?? data.daily.temperature_2m_min[i]),
      feelsLikeMax: Math.round(data.daily.apparent_temperature_max?.[i] ?? data.daily.temperature_2m_max[i]),
      condition: wmoToCondition(data.daily.weather_code[i]),
      precipitation: data.daily.precipitation_probability_max[i] ?? 0,
      wind: Math.round(data.daily.wind_speed_10m_max[i] ?? 0),
      windGust: Math.round(data.daily.wind_gusts_10m_max?.[i] ?? data.daily.wind_speed_10m_max[i] * 1.5),
      hourly: allHourly[i],
    };
  });

  // UV index: Open-Meteo doesn't include it in free tier, estimate from condition
  const uvEstimate = condition === "clear" ? 7 : condition === "partly-cloudy" ? 5 : 3;

  // Sunrise/sunset from daily data
  const sunrise = data.daily.sunrise?.[0]
    ? new Date(data.daily.sunrise[0]).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })
    : "06:30";
  const sunset = data.daily.sunset?.[0]
    ? new Date(data.daily.sunset[0]).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })
    : "19:30";

  return {
    district: locationLabel ?? district,
    currentTemp: Math.round(current.temperature_2m),
    feelsLike: Math.round(current.apparent_temperature),
    condition,
    summary: summaryList[Math.floor(Math.random() * summaryList.length)],
    humidity: Math.round(current.relative_humidity_2m),
    wind: Math.round(current.wind_speed_10m),
    windGust: Math.round(current.wind_gusts_10m ?? current.wind_speed_10m * 1.5),
    uvIndex: uvEstimate,
    sunrise,
    sunset,
    hourly,
    weekly,
  };
}
