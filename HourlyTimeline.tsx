import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { HourlyForecast } from "@/data/weatherData";
import { WeatherIcon } from "./WeatherIcon";
import { Droplets, Wind, Thermometer } from "lucide-react";

interface HourlyTimelineProps {
  hourly: HourlyForecast[];
}

const conditionLabels: Record<string, string> = {
  clear: "céu limpo",
  "partly-cloudy": "parcialmente nublado",
  cloudy: "nublado",
  rainy: "chuvoso",
  stormy: "trovoada",
};

export const HourlyTimeline = ({ hourly }: HourlyTimelineProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const currentHour = new Date().getHours();

  useEffect(() => {
    if (scrollRef.current) {
      const activeEl = scrollRef.current.querySelector("[data-active='true']");
      if (activeEl) {
        activeEl.scrollIntoView({ inline: "center", behavior: "smooth", block: "nearest" });
      }
    }
  }, []);

  // Temperature gradient bar data
  const temps = hourly.map((h) => h.temp);
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const range = maxT - minT || 1;

  return (
    <section className="glass-card-strong p-4" aria-label="Previsão horária">
      <h3 className="mb-2 text-sm font-semibold text-foreground">Evolução do dia</h3>

      {/* Temperature gradient bar */}
      <div className="mb-3 h-2 rounded-full overflow-hidden bg-muted" aria-hidden="true">
        <div className="flex h-full w-full">
          {hourly.map((h, i) => {
            const pct = (h.temp - minT) / range;
            // Blue (cold) → Orange (warm) → Red (hot)
            const hue = 220 - pct * 190;
            const sat = 70 + pct * 20;
            const light = 55 + (1 - pct) * 15;
            return (
              <div
                key={i}
                className="flex-1 relative"
                style={{ backgroundColor: `hsl(${hue}, ${sat}%, ${light}%)` }}
              >
                {h.hour === currentHour && (
                  <motion.div
                    className="absolute inset-0 bg-primary-foreground/60 rounded-full"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-0 overflow-x-auto pb-2 scrollbar-hide"
        role="list"
        aria-label="Temperaturas hora a hora"
      >
        {hourly.map((h, i) => {
          const isNow = h.hour === currentHour;
          const isNextToNow = hourly[i - 1]?.hour === currentHour || hourly[i + 1]?.hour === currentHour;
          const timeLabel = isNow ? "Agora" : `${h.hour} horas`;
          const srText = `${timeLabel}: ${h.temp} graus, sensação ${h.feelsLike} graus, ${conditionLabels[h.condition]}${h.precipitation > 0 ? `, ${h.precipitation}% probabilidade de chuva` : ""}, vento ${h.wind} quilómetros por hora`;
          const showDivider = i > 0 && !isNow && hourly[i - 1]?.hour !== currentHour;

          return (
            <div key={h.hour} className="flex flex-shrink-0 items-stretch">
              {showDivider && (
                <div className="my-3 w-px bg-border/40" aria-hidden="true" />
              )}
              <motion.div
                data-active={isNow}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.02 }}
                className={`flex flex-col items-center gap-1 rounded-2xl px-3 py-3 transition-all duration-200 ${
                  isNow
                    ? "bg-primary text-primary-foreground shadow-[0_4px_24px_-4px_hsl(var(--primary)/0.5)] scale-105 z-10 ring-2 ring-primary-foreground/20"
                    : isNextToNow
                    ? "text-muted-foreground bg-primary/8"
                    : "text-muted-foreground hover:bg-muted/50"
                }`}
                style={{ minWidth: 64 }}
                role="listitem"
                aria-label={srText}
              >
              <span className={`text-[10px] font-semibold ${isNow ? "text-primary-foreground" : ""}`} aria-hidden="true">
                {isNow ? "Agora" : `${h.hour}h`}
              </span>
               <WeatherIcon
                 condition={h.condition}
                 size={20}
                 className={isNow ? "text-primary-foreground" : ""}
                 hour={h.hour}
               />
              <span className={`text-sm font-bold ${isNow ? "text-primary-foreground" : "text-foreground"}`} aria-hidden="true">
                {h.temp}°
              </span>
              {/* Feels like */}
              <span className={`flex items-center gap-0.5 text-[9px] ${isNow ? "text-primary-foreground/70" : "text-muted-foreground"}`} aria-hidden="true">
                <Thermometer size={8} />
                {h.feelsLike}°
              </span>
              {h.precipitation > 0 && (
                <span className={`flex items-center gap-0.5 text-[9px] ${isNow ? "text-primary-foreground/70" : "text-weather-rain"}`} aria-hidden="true">
                  <Droplets size={8} />
                  {h.precipitation}%
                </span>
              )}
              <span className={`flex items-center gap-0.5 text-[9px] ${isNow ? "text-primary-foreground/60" : "text-muted-foreground"}`} aria-hidden="true">
                <Wind size={8} />
                {h.wind}
              </span>
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
};