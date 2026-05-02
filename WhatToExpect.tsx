import { motion } from "framer-motion";
import { Thermometer, Wind, CloudRain, Sun, ChevronDown } from "lucide-react";
import { DistrictWeather } from "@/data/weatherData";

interface WhatToExpectProps {
  weather: DistrictWeather;
}

function tempHint(min?: number, max?: number) {
  if (min == null || max == null) return "Sem dados";
  const amp = max - min;
  if (amp >= 12) return "Amplitude elevada";
  if (amp >= 7) return "Amplitude moderada";
  return "Amplitude baixa";
}

function windHint(wind: number, gust: number) {
  if (wind >= 35 || gust >= 50) return "Vento forte";
  if (wind >= 20) return "Vento moderado";
  return "Vento fraco";
}

function precipHint(maxPrecip: number) {
  if (maxPrecip >= 60) return "Chuva provável";
  if (maxPrecip >= 30) return "Possibilidade de aguaceiros";
  return "Sem chuva prevista";
}

function uvHint(uv: number) {
  if (uv >= 8) return "Muito elevado — proteção";
  if (uv >= 6) return "Elevado — use protetor";
  if (uv >= 3) return "Moderado";
  return "Baixo";
}

export const WhatToExpect = ({ weather }: WhatToExpectProps) => {
  const todayForecast = weather.weekly[0];
  const maxPrecip = Math.max(...weather.hourly.map(h => h.precipitation));

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="rounded-2xl bg-card p-5 shadow-sm"
      aria-label="O que esperar hoje"
    >
      <h2 className="mb-3 text-sm font-semibold text-foreground">O que esperar hoje</h2>
      <div className="grid grid-cols-2 gap-3">
        <ExpectItem
          icon={<Thermometer size={20} className="text-orange-500" />}
          label="Temperatura"
          value={`${todayForecast?.min ?? "--"}° / ${todayForecast?.max ?? "--"}°`}
          hint={tempHint(todayForecast?.min, todayForecast?.max)}
        />
        <ExpectItem
          icon={<Wind size={20} className="text-blue-500" />}
          label="Vento | Rajadas"
          value={`${weather.wind} | ${weather.windGust} km/h`}
          hint={windHint(weather.wind, weather.windGust)}
        />
        <ExpectItem
          icon={<CloudRain size={20} className="text-sky-500" />}
          label="Precipitação"
          value={`${maxPrecip}%`}
          hint={precipHint(maxPrecip)}
        />
        <ExpectItem
          icon={<Sun size={20} className="text-yellow-500" />}
          label="Índice UV"
          value={`${weather.uvIndex}`}
          hint={uvHint(weather.uvIndex)}
        />
      </div>
      <p className="mt-3 flex items-center justify-center gap-1 text-[10px] text-muted-foreground/70">
        <ChevronDown size={12} />
        Continua para mais detalhes
      </p>
    </motion.section>
  );
};

const ExpectItem = ({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint: string }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    transition={{ type: "spring", stiffness: 300, damping: 20 }}
    className="flex min-h-[64px] items-center gap-3 rounded-xl bg-muted/50 px-3 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-shadow hover:shadow-md"
  >
    <div className="shrink-0">{icon}</div>
    <div className="min-w-0">
      <p className="text-[10px] font-normal text-gray-500">{label}</p>
      <p className="truncate text-sm font-semibold text-foreground">{value}</p>
      <p className="mt-0.5 truncate text-[10px] font-normal text-muted-foreground/80">{hint}</p>
    </div>
  </motion.div>
);
