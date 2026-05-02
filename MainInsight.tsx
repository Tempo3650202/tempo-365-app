import { motion } from "framer-motion";
import { DistrictWeather } from "@/data/weatherData";

interface MainInsightProps {
  weather: DistrictWeather;
}

function getMainInsight(weather: DistrictWeather): string {
  const h = new Date().getHours();
  const hasRainSoon = weather.hourly.find(hr => hr.precipitation > 40 && hr.hour >= h);
  const strongGust = weather.windGust >= 50;
  const highUV = weather.uvIndex >= 7;

  // Storm — top priority
  if (weather.condition === "stormy")
    return "⚠️ Trovoada prevista — evita deslocações desnecessárias";

  // Strong wind
  if (strongGust)
    return `💨 Rajadas até ${weather.windGust} km/h — cuidado ao ar livre`;

  // Rain coming
  if (hasRainSoon)
    return `🌧️ Chuva prevista a partir das ${String(hasRainSoon.hour).padStart(2, "0")}h — leva guarda-chuva`;

  // Rainy all day
  if (weather.condition === "rainy")
    return "🌧️ Dia chuvoso — prepara-te com agasalho e guarda-chuva";

  // High UV
  if (highUV && weather.condition === "clear")
    return `⚠️ UV elevado (${weather.uvIndex}) — evita exposição entre as 11h e as 16h`;

  if (highUV)
    return `☀️ UV elevado (${weather.uvIndex}) — usa proteção solar`;

  // Clear sky — actionable
  if (weather.condition === "clear") {
    if (weather.currentTemp >= 25)
      return "☀️ Dia ideal para praia e atividades ao ar livre";
    return "☀️ Céu limpo — bom dia para passeios e ar livre";
  }

  // Partly cloudy
  if (weather.condition === "partly-cloudy")
    return "🌤️ Dia agradável com algumas nuvens — aproveita";

  // Cloudy
  return "☁️ Dia nublado — boa opção para programas interiores";
}

export const MainInsight = ({ weather }: MainInsightProps) => {
  const insight = getMainInsight(weather);

  return (
    <motion.p
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="mt-3 rounded-xl bg-primary-foreground/15 px-3.5 py-2.5 text-sm font-semibold leading-snug text-primary-foreground backdrop-blur-sm"
    >
      {insight}
    </motion.p>
  );
};
