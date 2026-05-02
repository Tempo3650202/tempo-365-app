import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DistrictWeather } from "@/data/weatherData";
import { WeatherIcon } from "./WeatherIcon";
import { AmbientSound } from "./AmbientSound";
import { HeroParticles } from "./HeroParticles";
import { MainInsight } from "./MainInsight";
import { AgriculturalInsight } from "./AgriculturalInsight";
import { FishingInsight } from "./FishingInsight";
import { Droplets, Wind, Sun, Sunrise, Sunset, Clock } from "lucide-react";

interface HeroWeatherProps {
  weather: DistrictWeather;
}

const conditionLabels: Record<string, Record<string, string>> = {
  clear: { day: "Céu limpo", night: "Céu limpo com luar" },
  "partly-cloudy": { day: "Parcialmente nublado", night: "Parcialmente nublado com luar" },
  cloudy: { day: "Nublado", night: "Nublado" },
  rainy: { day: "Chuvoso", night: "Chuvoso" },
  stormy: { day: "Trovoada", night: "Trovoada" },
};

const getTimeOfDay = () => {
  const h = new Date().getHours();
  if (h >= 6 && h < 12) return "morning";
  if (h >= 12 && h < 18) return "afternoon";
  if (h >= 18 && h < 21) return "evening";
  return "night";
};

function useCurrentTime() {
  const [time, setTime] = useState(() => new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }));
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }));
    }, 30_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export const HeroWeather = ({ weather }: HeroWeatherProps) => {
  const timeOfDay = getTimeOfDay();
  const isNight = timeOfDay === "night" || timeOfDay === "evening";
  const currentTime = useCurrentTime();

  const gradientMap: Record<string, Record<string, string>> = {
    clear: {
      morning: "from-[hsl(200,80%,60%)] via-[hsl(42,90%,65%)] to-[hsl(195,75%,55%)]",
      afternoon: "from-[hsl(205,85%,55%)] via-[hsl(200,80%,62%)] to-[hsl(195,75%,70%)]",
      evening: "from-[hsl(25,80%,50%)] via-[hsl(280,40%,40%)] to-[hsl(230,45%,30%)]",
      night: "from-[hsl(230,35%,15%)] via-[hsl(225,40%,20%)] to-[hsl(220,30%,25%)]",
    },
    "partly-cloudy": {
      morning: "from-[hsl(205,70%,58%)] via-[hsl(210,50%,65%)] to-[hsl(200,60%,60%)]",
      afternoon: "from-[hsl(210,65%,55%)] via-[hsl(215,55%,62%)] to-[hsl(205,50%,68%)]",
      evening: "from-[hsl(30,50%,45%)] via-[hsl(260,30%,38%)] to-[hsl(225,35%,28%)]",
      night: "from-[hsl(228,30%,18%)] via-[hsl(225,35%,22%)] to-[hsl(220,25%,28%)]",
    },
    cloudy: {
      morning: "from-[hsl(215,20%,58%)] via-[hsl(215,18%,65%)] to-[hsl(210,15%,70%)]",
      afternoon: "from-[hsl(215,18%,55%)] via-[hsl(215,15%,62%)] to-[hsl(210,12%,68%)]",
      evening: "from-[hsl(220,20%,40%)] via-[hsl(225,18%,35%)] to-[hsl(215,15%,30%)]",
      night: "from-[hsl(225,20%,16%)] via-[hsl(220,18%,20%)] to-[hsl(215,15%,25%)]",
    },
    rainy: {
      morning: "from-[hsl(220,35%,42%)] via-[hsl(215,30%,50%)] to-[hsl(210,25%,55%)]",
      afternoon: "from-[hsl(220,30%,38%)] via-[hsl(215,28%,46%)] to-[hsl(210,22%,52%)]",
      evening: "from-[hsl(225,30%,30%)] via-[hsl(220,25%,35%)] to-[hsl(215,20%,40%)]",
      night: "from-[hsl(225,25%,14%)] via-[hsl(220,22%,18%)] to-[hsl(215,18%,24%)]",
    },
    stormy: {
      morning: "from-[hsl(225,35%,32%)] via-[hsl(240,30%,38%)] to-[hsl(220,25%,42%)]",
      afternoon: "from-[hsl(230,32%,28%)] via-[hsl(240,28%,34%)] to-[hsl(225,22%,40%)]",
      evening: "from-[hsl(235,30%,22%)] via-[hsl(240,28%,28%)] to-[hsl(230,20%,32%)]",
      night: "from-[hsl(235,28%,10%)] via-[hsl(240,25%,14%)] to-[hsl(230,20%,20%)]",
    },
  };

  const gradient = gradientMap[weather.condition]?.[timeOfDay] ?? gradientMap.clear.afternoon;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className={`bg-gradient-to-br ${gradient} relative overflow-hidden rounded-3xl p-6 pb-8 text-primary-foreground transition-all duration-1000`}
      aria-label={`Tempo atual em ${weather.district}: ${weather.currentTemp} graus, ${conditionLabels[weather.condition]?.[isNight ? "night" : "day"]}`}
    >
      {/* Interactive particles */}
      <HeroParticles condition={weather.condition} />

      {/* Decorative circles */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary-foreground/10" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-primary-foreground/5" aria-hidden="true" />

      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-primary-foreground/80">{weather.district}</p>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-primary-foreground/90">
              <Clock size={15} aria-hidden="true" />
              {currentTime}
            </span>
            <AmbientSound condition={weather.condition} isNight={isNight} />
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <div>
            <motion.p
              key={weather.currentTemp}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-7xl font-light tracking-tighter drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]"
              aria-label={`${weather.currentTemp} graus celsius`}
            >
              {weather.currentTemp}°
            </motion.p>
            <p className="mt-1 text-sm text-primary-foreground/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)]">
              Sensação {weather.feelsLike}°
            </p>
          </div>

          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden="true"
          >
            <WeatherIcon condition={weather.condition} size={72} className="text-primary-foreground drop-shadow-[0_4px_12px_rgba(0,0,0,0.25)]" hour={new Date().getHours()} />
          </motion.div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-primary-foreground/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
          {weather.summary}
        </p>

        <MainInsight weather={weather} />
        <AgriculturalInsight weather={weather} />
        <FishingInsight weather={weather} />

        <div className="mt-5 flex flex-wrap gap-3" role="list" aria-label="Condições meteorológicas">
          <StatPill icon={<Droplets size={14} aria-hidden="true" />} label={`${weather.humidity}%`} srLabel={`Humidade: ${weather.humidity} por cento`} />
          <StatPill icon={<Wind size={14} aria-hidden="true" />} label={`${weather.wind} | ${weather.windGust} km/h`} srLabel={`Vento: ${weather.wind} km/h, rajadas: ${weather.windGust} km/h`} />
          <StatPill icon={<Sun size={14} aria-hidden="true" />} label={`UV ${weather.uvIndex}`} srLabel={`Índice ultravioleta: ${weather.uvIndex}`} />
        </div>

        {/* Sunrise / Sunset */}
        <div className="mt-3 flex gap-5" role="list" aria-label="Nascer e pôr do sol">
          <span className="flex items-center gap-1.5 text-sm font-medium text-primary-foreground/80" role="listitem" aria-label={`Nascer do sol: ${weather.sunrise}`}>
            <Sunrise size={16} aria-hidden="true" />
            {weather.sunrise}
          </span>
          <span className="flex items-center gap-1.5 text-sm font-medium text-primary-foreground/80" role="listitem" aria-label={`Pôr do sol: ${weather.sunset}`}>
            <Sunset size={16} aria-hidden="true" />
            {weather.sunset}
          </span>
        </div>
      </div>
    </motion.section>
  );
};

const StatPill = ({ icon, label, srLabel }: { icon: React.ReactNode; label: string; srLabel: string }) => (
  <div
    className="flex items-center gap-1.5 rounded-full bg-primary-foreground/20 px-3 py-1.5 text-xs font-semibold text-primary-foreground backdrop-blur-sm shadow-[0_2px_8px_-2px_rgba(0,0,0,0.15)]"
    role="listitem"
    aria-label={srLabel}
  >
    {icon}
    <span aria-hidden="true">{label}</span>
  </div>
);
