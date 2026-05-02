import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CloudLightning,
  Wind,
  Droplets,
  Navigation,
  Shield,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Gauge,
  Waves,
  MapPin,
  Info,
  RefreshCw,
} from "lucide-react";
import { useStormData } from "@/hooks/useStormData";
import {
  type StormSystem,
  type RiskLevel,
  getStormTypeLabel,
  getRiskLabel,
  getRiskColor,
  getRiskBgColor,
} from "@/services/stormApi";

/* ───────── Risk Badge ───────── */
const RiskBadge = ({ level }: { level: RiskLevel }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${getRiskBgColor(level)} ${getRiskColor(level)}`}
  >
    <AlertTriangle size={10} />
    {getRiskLabel(level)}
  </span>
);

/* ───────── Timeline Bar ───────── */
const TimelineBar = ({ timeline }: { timeline: NonNullable<StormSystem["timeline"]> }) => (
  <div className="mt-3 rounded-xl bg-muted/60 p-3">
    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
      <Clock size={12} />
      Linha temporal do evento
    </div>
    <div className="relative flex items-center justify-between">
      {/* connecting line */}
      <div className="absolute left-4 right-4 top-1/2 h-0.5 -translate-y-1/2 bg-border" />
      {[
        { label: "Aproximação", date: timeline.approaching, color: "bg-primary" },
        { label: "Pico", date: timeline.peakIntensity, color: "bg-destructive" },
        { label: "Dissipação", date: timeline.dissipation, color: "bg-muted-foreground" },
      ].map((step, i) => (
        <div key={i} className="relative z-10 flex flex-col items-center gap-1">
          <div className={`h-3 w-3 rounded-full ${step.color} ring-2 ring-card`} />
          <span className="text-[9px] font-semibold text-foreground">{step.label}</span>
          <span className="text-[9px] text-muted-foreground">{step.date}</span>
        </div>
      ))}
    </div>
  </div>
);

/* ───────── Storm Card ───────── */
const StormCard = ({ storm }: { storm: StormSystem }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card-strong overflow-hidden"
    >
      {/* header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between p-4 text-left"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
            <CloudLightning size={20} className="text-destructive" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">{storm.name}</h4>
            <p className="text-[11px] text-muted-foreground">{getStormTypeLabel(storm.type)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <RiskBadge level={storm.riskLevel} />
          {expanded ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
        </div>
      </button>

      {/* quick stats */}
      <div className="grid grid-cols-3 gap-2 px-4 pb-3">
        <Stat icon={Wind} label="Vento máx." value={`${storm.maxWind} km/h`} />
        <Stat icon={Gauge} label="Pressão" value={`${storm.centralPressure} hPa`} />
        <Stat icon={Navigation} label="Velocidade" value={`${storm.movementSpeed} km/h`} />
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="border-t border-border px-4 pb-4 pt-3">
              {/* details grid */}
              <div className="grid grid-cols-2 gap-2">
                <DetailRow icon={MapPin} label="Posição" value={`${storm.position.lat.toFixed(1)}°N, ${Math.abs(storm.position.lon).toFixed(1)}°W`} />
                <DetailRow icon={Navigation} label="Direção" value={storm.direction} />
                <DetailRow icon={Droplets} label="Precipitação" value={storm.expectedPrecipitation} />
                <DetailRow icon={Waves} label="Mar" value={storm.seaState} />
              </div>

              {/* impact period */}
              {storm.impactPeriod && (
                <div className="mt-3 rounded-lg bg-destructive/5 p-2.5">
                  <p className="text-[11px] font-semibold text-destructive">
                    ⏱ Impacto previsto: {new Date(storm.impactPeriod.start).toLocaleDateString("pt-PT")} — {new Date(storm.impactPeriod.end).toLocaleDateString("pt-PT")}
                  </p>
                </div>
              )}

              {/* timeline */}
              {storm.timeline && <TimelineBar timeline={storm.timeline} />}

              {/* trajectory map */}
              <div className="mt-3">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                  <Navigation size={12} />
                  Mapa de trajetória
                </div>
                <div className="h-44 overflow-hidden rounded-xl bg-muted">
                  <iframe
                    src={`https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=°C&metricWind=km/h&zoom=4&overlay=wind&product=ecmwf&level=surface&lat=${storm.position.lat}&lon=${storm.position.lon}&message=true`}
                    className="h-full w-full border-0"
                    title={`Trajetória de ${storm.name}`}
                    loading="lazy"
                    sandbox="allow-scripts allow-same-origin"
                  />
                </div>
              </div>

              {/* safety recommendations */}
              <div className="mt-3">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                  <Shield size={12} />
                  Recomendações de segurança
                </div>
                <ul className="space-y-1.5">
                  {storm.safetyRecommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-[11px] text-muted-foreground">
                      <span className="mt-0.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ───────── Small helpers ───────── */
const Stat = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) => (
  <div className="flex flex-col items-center rounded-lg bg-muted/50 p-2">
    <Icon size={12} className="mb-0.5 text-muted-foreground" />
    <span className="text-[9px] text-muted-foreground">{label}</span>
    <span className="text-[11px] font-bold text-foreground">{value}</span>
  </div>
);

const DetailRow = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) => (
  <div className="flex items-start gap-1.5 rounded-lg bg-muted/30 p-2">
    <Icon size={11} className="mt-0.5 flex-shrink-0 text-muted-foreground" />
    <div>
      <span className="block text-[9px] text-muted-foreground">{label}</span>
      <span className="text-[11px] font-semibold text-foreground">{value}</span>
    </div>
  </div>
);

/* ───────── Main Section ───────── */
export const StormMonitoring = () => {
  const { data, isLoading, isFetching, dataUpdatedAt, refetch } = useStormData();

  return (
    <section className="flex flex-col gap-3" aria-label="Monitorização de tempestades">
      {/* Section header */}
      <div className="glass-card-strong p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CloudLightning size={16} className="text-foreground" />
            <h3 className="text-sm font-semibold text-foreground">Monitorização de Tempestades</h3>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
            aria-label="Atualizar dados de tempestades"
          >
            <RefreshCw size={10} className={isFetching ? "animate-spin" : ""} />
          </button>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Sistemas meteorológicos com potencial impacto em Portugal
        </p>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="glass-card-strong flex items-center justify-center p-8">
          <RefreshCw size={16} className="animate-spin text-muted-foreground" />
        </div>
      )}

      {/* No storms */}
      {!isLoading && !data.hasActiveStorms && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card-strong flex flex-col items-center gap-3 p-6 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Info size={20} className="text-primary" />
          </div>
          <p className="text-sm font-medium text-foreground">Sem tempestades ativas</p>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            De momento não existem tempestades ou depressões com impacto previsto em Portugal.
          </p>
          {dataUpdatedAt > 0 && (
            <p className="text-[9px] text-muted-foreground">
              Verificado às {new Date(dataUpdatedAt).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
            </p>
          )}
        </motion.div>
      )}

      {/* Storm cards */}
      {!isLoading && data.hasActiveStorms && (
        <>
          {/* Atlantic overview map */}
          <div className="glass-card-strong overflow-hidden">
            <div className="flex items-center gap-2 p-4 pb-2">
              <Navigation size={14} className="text-foreground" />
              <span className="text-[11px] font-semibold text-foreground">Mapa do Atlântico</span>
            </div>
            <div className="h-48 bg-muted">
              <iframe
                src="https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=°C&metricWind=km/h&zoom=3&overlay=wind&product=ecmwf&level=surface&lat=35&lon=-25&message=true"
                className="h-full w-full border-0"
                title="Mapa do Atlântico — trajetória de tempestades"
                loading="lazy"
                sandbox="allow-scripts allow-same-origin"
              />
            </div>
          </div>

          {data.systems.map((storm) => (
            <StormCard key={storm.id} storm={storm} />
          ))}
        </>
      )}
    </section>
  );
};
