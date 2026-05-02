import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DailyForecast } from "@/data/weatherData";
import { WeatherIcon } from "./WeatherIcon";
import { Droplets, Wind, ChevronDown } from "lucide-react";

interface WeeklyForecastProps {
  weekly: DailyForecast[];
}

const conditionLabels: Record<string, string> = {
  clear: "céu limpo",
  "partly-cloudy": "parcialmente nublado",
  cloudy: "nublado",
  rainy: "chuvoso",
  stormy: "trovoada",
};

function getDayBadge(day: DailyForecast): { label: string; className: string } | null {
  // Alta prioridade
  if (day.condition === "stormy") {
    return { label: "⚠️ Trovoadas", className: "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/20" };
  }
  if (day.precipitation >= 70) {
    return { label: "🌧️ Chuva forte", className: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20" };
  }
  // Média prioridade
  if ((day.windGust && day.windGust >= 40) || day.wind >= 30) {
    return { label: "💨 Vento intenso", className: "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/20" };
  }
  if (day.precipitation >= 40) {
    return { label: "🌧️ Possível chuva", className: "bg-blue-400/15 text-blue-500 dark:text-blue-400 border-blue-400/20" };
  }
  // Baixa prioridade
  if (day.precipitation === 0 && day.condition === "clear") {
    return { label: "☀️ Dia ideal", className: "bg-amber-400/15 text-amber-600 dark:text-amber-400 border-amber-400/20" };
  }
  if (day.condition === "partly-cloudy") {
    return { label: "🌤️ Tempo estável", className: "bg-sky-400/15 text-sky-600 dark:text-sky-400 border-sky-400/20" };
  }
  return null;
}

const getDateLabel = (dayOffset: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  const day = date.getDate();
  const months = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  return `${day} de ${months[date.getMonth()]}`;
};

export const WeeklyForecast = ({ weekly }: WeeklyForecastProps) => {
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const maxTemp = Math.max(...weekly.map((d) => d.max));
  const minTemp = Math.min(...weekly.map((d) => d.min));
  const range = maxTemp - minTemp || 1;

  return (
    <section className="glass-card-strong p-4" aria-label="Previsão semanal">
      <h3 className="mb-3 text-sm font-semibold text-foreground">Previsão 7 dias</h3>
      <div className="flex flex-col gap-1" role="list">
        {weekly.map((day, i) => {
          const barLeft = ((day.min - minTemp) / range) * 100;
          const barWidth = ((day.max - day.min) / range) * 100;
          const dateLabel = getDateLabel(i);
          const isExpanded = expandedDay === i;
          const hasHourly = day.hourly && day.hourly.length > 0;
          const srText = `${day.day}, ${dateLabel}: mínima ${day.min} graus (sensação ${day.feelsLikeMin}°), máxima ${day.max} graus (sensação ${day.feelsLikeMax}°), ${conditionLabels[day.condition]}${day.precipitation > 0 ? `, ${day.precipitation}% probabilidade de chuva` : ""}, vento ${day.wind} km/h${day.windGust ? `, rajadas ${day.windGust} km/h` : ""}`;

          return (
            <div key={day.day}>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-colors ${
                  i === 0
                    ? "bg-primary/8 ring-1 ring-primary/20"
                    : isExpanded
                    ? "bg-muted/60"
                    : "hover:bg-muted/40"
                }`}
                role="listitem"
                aria-label={srText}
                onClick={() => setExpandedDay(isExpanded ? null : i)}
              >
                <div className="w-14 flex flex-col" aria-hidden="true">
                  <span className={`text-xs font-semibold ${i === 0 ? "text-primary" : "text-foreground"}`}>
                    {day.dayShort}
                  </span>
                  <span className={`text-xs leading-tight ${i === 0 ? "text-primary/70" : "text-muted-foreground"}`}>
                    {dateLabel}
                  </span>
                </div>
                {(() => {
                  const badge = getDayBadge(day);
                  return badge ? (
                    <span className={`hidden sm:inline-flex items-center rounded-full border px-1.5 py-0.5 text-[9px] font-medium leading-none whitespace-nowrap ${badge.className}`}>
                      {badge.label}
                    </span>
                  ) : null;
                })()}
                <span aria-hidden="true">
                  <WeatherIcon condition={day.condition} size={18} hour={12} />
                </span>

                {/* Precipitation */}
                <span className="flex w-12 items-center gap-0.5 text-sm text-weather-rain font-medium" aria-hidden="true">
                  {day.precipitation > 0 ? (
                    <>
                      <Droplets size={12} />
                      {day.precipitation}%
                    </>
                  ) : (
                    <span className="text-muted-foreground/50">—</span>
                  )}
                </span>

                {/* Wind */}
                <span className="flex w-16 items-center gap-0.5 text-sm text-muted-foreground font-medium" aria-hidden="true">
                  <Wind size={12} />
                  {day.wind}{day.windGust ? ` | ${day.windGust}` : ""}
                </span>

                <span className="w-8 text-right text-sm font-bold text-blue-500" aria-hidden="true">{day.min}°</span>
                <div className="relative flex-1 h-1.5 rounded-full bg-muted" aria-hidden="true">
                  <div
                    className="absolute h-full rounded-full bg-gradient-to-r from-weather-rain to-weather-sun"
                    style={{ left: `${barLeft}%`, width: `${Math.max(barWidth, 8)}%` }}
                  />
                </div>
                <span className="w-8 text-sm font-bold text-red-500" aria-hidden="true">{day.max}°</span>

                {/* Expand arrow */}
                {hasHourly && (
                  <motion.span
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="text-muted-foreground"
                    aria-hidden="true"
                  >
                    <ChevronDown size={14} />
                  </motion.span>
                )}
              </motion.div>
              {/* Mobile badge */}
              {(() => {
                const badge = getDayBadge(day);
                return badge ? (
                  <div className="sm:hidden pl-3 pb-1">
                    <span className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[9px] font-medium leading-none ${badge.className}`}>
                      {badge.label}
                    </span>
                  </div>
                ) : null;
              })()}

              {/* Expanded hourly detail */}
              <AnimatePresence>
                {isExpanded && hasHourly && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="flex gap-0 overflow-x-auto pb-2 pt-2 pl-3 scrollbar-hide">
                      {day.hourly!.map((h, hi) => (
                        <div key={h.hour} className="flex flex-shrink-0 items-stretch">
                          {hi > 0 && (
                            <div className="my-3 w-px bg-border/30" aria-hidden="true" />
                          )}
                          <div className="flex flex-col items-center gap-1 px-2.5 py-2 min-w-[56px]">
                            <span className="text-[10px] font-semibold text-muted-foreground">
                              {`${h.hour}h`}
                            </span>
                            <WeatherIcon condition={h.condition} size={16} hour={h.hour} />
                            <span className="text-xs font-bold text-foreground">{h.temp}°</span>
                            {h.precipitation > 0 && (
                              <span className="flex items-center gap-0.5 text-[9px] text-weather-rain">
                                <Droplets size={8} />
                                {h.precipitation}%
                              </span>
                            )}
                            <span className="flex items-center gap-0.5 text-[9px] text-muted-foreground">
                              <Wind size={8} />
                              {h.wind}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-[9px] text-muted-foreground pl-3 pb-1">
                      {i >= 4 ? "Intervalos de 3 em 3 horas" : "Previsão hora a hora"}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
};
