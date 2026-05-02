export type WeatherCondition = "clear" | "partly-cloudy" | "cloudy" | "rainy" | "stormy";

export interface HourlyForecast {
  hour: number;
  temp: number;
  feelsLike: number;
  condition: WeatherCondition;
  precipitation: number;
  wind: number;
}

export interface DailyForecast {
  day: string;
  dayShort: string;
  min: number;
  max: number;
  feelsLikeMin: number;
  feelsLikeMax: number;
  condition: WeatherCondition;
  precipitation: number;
  wind: number;
  windGust: number;
  hourly?: HourlyForecast[];
}

export interface DistrictWeather {
  district: string;
  currentTemp: number;
  feelsLike: number;
  condition: WeatherCondition;
  summary: string;
  humidity: number;
  wind: number;
  windGust: number;
  uvIndex: number;
  sunrise: string;
  sunset: string;
  hourly: HourlyForecast[];
  weekly: DailyForecast[];
}

export type ActivityType = "run" | "beach" | "bike" | "umbrella" | "hike" | "indoor";

export interface ActivitySuggestion {
  type: ActivityType;
  label: string;
  recommended: boolean;
  reason: string;
}

const DISTRICTS = [
  "Aveiro", "Beja", "Braga", "Bragança", "Castelo Branco",
  "Coimbra", "Évora", "Faro", "Guarda", "Leiria",
  "Lisboa", "Portalegre", "Porto", "Santarém",
  "Setúbal", "Viana do Castelo", "Vila Real", "Viseu"
];

export const getDistricts = () => DISTRICTS;

const conditions: WeatherCondition[] = ["clear", "partly-cloudy", "cloudy", "rainy"];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function generateHourly(baseSeed: number, baseTemp: number): HourlyForecast[] {
  const rand = seededRandom(baseSeed);
  const hours: HourlyForecast[] = [];
  for (let h = 0; h < 24; h++) {
    const variation = Math.round((rand() - 0.5) * 8);
    const nightDrop = h >= 0 && h < 7 ? -4 : h >= 20 ? -2 : 0;
    const peakBoost = h >= 12 && h <= 16 ? 3 : 0;
    const temp = baseTemp + variation + nightDrop + peakBoost;
    hours.push({
      hour: h,
      temp,
      feelsLike: temp + Math.round((rand() - 0.5) * 4),
      condition: conditions[Math.floor(rand() * conditions.length)],
      precipitation: rand() > 0.7 ? Math.round(rand() * 80) : 0,
      wind: 5 + Math.round(rand() * 25),
    });
  }
  return hours;
}

function generateWeekly(baseSeed: number, baseTemp: number): DailyForecast[] {
  const rand = seededRandom(baseSeed + 1000);
  const dayNames = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  const dayShorts = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const today = new Date().getDay();
  const days: DailyForecast[] = [];
  for (let d = 0; d < 7; d++) {
    const idx = (today + d) % 7;
    const variation = Math.round((rand() - 0.5) * 6);
    const max = baseTemp + variation + Math.round(rand() * 3);
    const min = max - 6 - Math.round(rand() * 4);
    const dayHourly = generateHourly(baseSeed + d * 100, baseTemp + variation);
    // Days 4-6: filter to 3-hour intervals
    const filteredHourly = d >= 4 ? dayHourly.filter(h => h.hour % 3 === 0) : dayHourly;
    days.push({
      day: d === 0 ? "Hoje" : d === 1 ? "Amanhã" : dayNames[idx],
      dayShort: d === 0 ? "Hoje" : d === 1 ? "Amanhã" : dayShorts[idx],
      min,
      max,
      feelsLikeMin: min + Math.round((rand() - 0.5) * 4),
      feelsLikeMax: max + Math.round((rand() - 0.5) * 4),
      condition: conditions[Math.floor(rand() * conditions.length)],
      precipitation: rand() > 0.5 ? Math.round(rand() * 70) : 0,
      wind: 5 + Math.round(rand() * 20),
      windGust: 10 + Math.round(rand() * 35),
      hourly: filteredHourly,
    });
  }
  return days;
}

const summaries: Record<WeatherCondition, string[]> = {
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

const nightSummaries: Partial<Record<WeatherCondition, string[]>> = {
  clear: [
    "Noite de céu limpo com luar. Boa visibilidade.",
    "Céu limpo durante a noite. Aproveite a tranquilidade.",
  ],
  "partly-cloudy": [
    "Algumas nuvens, mas com boas abertas de luar.",
    "Períodos de céu nublado com luar entre nuvens.",
  ],
};

export function getDistrictWeather(district: string): DistrictWeather {
  const seed = district.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const rand = seededRandom(seed);

  const southernDistricts = ["Faro", "Beja", "Évora", "Setúbal", "Portalegre"];
  const baseTemp = southernDistricts.includes(district) ? 22 + Math.round(rand() * 5) : 16 + Math.round(rand() * 6);
  const condition = conditions[Math.floor(rand() * conditions.length)];
  const isNight = new Date().getHours() >= 21 || new Date().getHours() < 6;
  const summaryList = (isNight && nightSummaries[condition]) ? nightSummaries[condition]! : summaries[condition];

  return {
    district,
    currentTemp: baseTemp + Math.round((rand() - 0.5) * 4),
    feelsLike: baseTemp + Math.round((rand() - 0.5) * 6),
    condition,
    summary: summaryList[Math.floor(rand() * summaryList.length)],
    humidity: 40 + Math.round(rand() * 40),
    wind: 5 + Math.round(rand() * 25),
    windGust: 10 + Math.round(rand() * 35),
    uvIndex: condition === "clear" ? 6 + Math.round(rand() * 4) : 2 + Math.round(rand() * 3),
    sunrise: "06:45",
    sunset: "19:30",
    hourly: generateHourly(seed, baseTemp),
    weekly: generateWeekly(seed, baseTemp),
  };
}

export function getActivities(weather: DistrictWeather): ActivitySuggestion[] {
  const { condition, currentTemp, wind } = weather;
  const activities: ActivitySuggestion[] = [];

  const isGoodForOutdoor = condition === "clear" || condition === "partly-cloudy";
  const isHot = currentTemp >= 28;
  const isWindy = wind > 20;

  activities.push({
    type: "run",
    label: "Corrida",
    recommended: isGoodForOutdoor && !isHot,
    reason: isGoodForOutdoor && !isHot ? "Condições ideais" : isHot ? "Muito quente" : "Chuva prevista",
  });

  activities.push({
    type: "beach",
    label: "Praia",
    recommended: isGoodForOutdoor && currentTemp >= 22 && !isWindy,
    reason: isGoodForOutdoor && currentTemp >= 22 ? "Dia perfeito!" : "Não recomendado",
  });

  activities.push({
    type: "bike",
    label: "Bicicleta",
    recommended: isGoodForOutdoor && !isWindy,
    reason: isGoodForOutdoor && !isWindy ? "Bom para pedalar" : isWindy ? "Muito vento" : "Chuva prevista",
  });

  activities.push({
    type: "umbrella",
    label: "Guarda-chuva",
    recommended: condition === "rainy" || condition === "stormy",
    reason: condition === "rainy" || condition === "stormy" ? "Leve consigo!" : "Não necessário",
  });

  return activities;
}
