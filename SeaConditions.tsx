import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { fetchMarineData, degreesToDirection, type MarineData } from "@/services/marineApi";
import { Waves, Wind, Thermometer, ArrowUp, Clock, Droplets, Anchor } from "lucide-react";

interface SeaConditionsProps {
  district: string;
  lat: number;
  lon: number;
}

const FOUR_HOURS = 4 * 60 * 60 * 1000;

export const SeaConditions = ({ district, lat, lon }: SeaConditionsProps) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["marine", lat, lon],
    queryFn: () => fetchMarineData(lat, lon),
    staleTime: FOUR_HOURS,
    gcTime: FOUR_HOURS,
    retry: 2,
  });

  if (isLoading) {
    return (
      <section className="glass-card-strong p-4" aria-label="Estado do Mar">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Waves size={16} className="text-[hsl(var(--weather-rain))]" />
          Estado do Mar – Tempo 365
        </h3>
        <div className="flex items-center justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="glass-card-strong p-4" aria-label="Estado do Mar">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Waves size={16} className="text-[hsl(var(--weather-rain))]" />
          Estado do Mar – Tempo 365
        </h3>
        <p className="text-sm text-muted-foreground">Dados marítimos indisponíveis para esta localização.</p>
      </section>
    );
  }

  const waveDir = degreesToDirection(data.waveDirection);
  const windDir = degreesToDirection(data.windDirection);

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card-strong overflow-hidden"
      aria-label="Estado do Mar"
    >
      {/* Header with ocean gradient */}
      <div className="bg-gradient-to-r from-[hsl(200,70%,45%)] to-[hsl(210,65%,55%)] px-4 py-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-primary-foreground">
          <Waves size={16} />
          Estado do Mar – Tempo 365
        </h3>
        <p className="mt-0.5 text-xs text-primary-foreground/70">{district}</p>
      </div>

      <div className="p-4">
        {/* Main metrics grid */}
        <div className="grid grid-cols-3 gap-3">
          <MetricCard
            icon={<Waves size={16} />}
            label="Ondas"
            value={`${data.waveHeight.toFixed(1)}m`}
            sub={`${waveDir} · ${data.wavePeriod.toFixed(0)}s`}
          />
          <MetricCard
            icon={<Thermometer size={16} />}
            label="Temp. mar"
            value={`${data.seaTemperature}°C`}
            sub=""
          />
          <MetricCard
            icon={<Wind size={16} />}
            label="Vento"
            value={`${Math.round(data.windSpeed)} km/h`}
            sub={windDir}
          />
        </div>

        {/* Swell info */}
        {data.swellHeight > 0 && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-muted/50 px-3 py-2">
            <ArrowUp
              size={14}
              className="text-[hsl(var(--weather-rain))]"
              style={{ transform: `rotate(${data.swellDirection}deg)` }}
            />
            <span className="text-xs text-muted-foreground">
              Ondulação: <span className="font-semibold text-foreground">{data.swellHeight.toFixed(1)}m</span> de {degreesToDirection(data.swellDirection)}
            </span>
          </div>
        )}

        {/* Tides */}
        <div className="mt-4">
          <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Anchor size={12} className="text-[hsl(var(--weather-rain))]" />
            Marés (estimativa)
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {data.tides.map((tide, i) => (
              <div
                key={i}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 ${
                  tide.type === "alta"
                    ? "bg-[hsl(var(--weather-rain)/0.1)]"
                    : "bg-muted/40"
                }`}
              >
                <Clock size={12} className="text-muted-foreground" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase">
                    {tide.type === "alta" ? "Maré Alta" : "Maré Baixa"}
                  </span>
                  <span className="text-xs font-bold text-foreground">
                    {tide.time} · {tide.height}m
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-3 text-[9px] text-muted-foreground">
          Ondas via Open-Meteo Marine · Marés são estimativas astronómicas
        </p>
      </div>
    </motion.section>
  );
};

const MetricCard = ({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) => (
  <div className="flex flex-col items-center gap-1 rounded-xl bg-muted/40 px-2 py-3 text-center">
    <span className="text-[hsl(var(--weather-rain))]">{icon}</span>
    <span className="text-[10px] text-muted-foreground">{label}</span>
    <span className="text-sm font-bold text-foreground">{value}</span>
    {sub && <span className="text-[9px] text-muted-foreground">{sub}</span>}
  </div>
);
