import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Droplets, Wind, Zap, Snowflake, Thermometer, CloudFog, Waves, Flame, RefreshCw } from "lucide-react";
import { fetchIpmaWarnings, IpmaWarning, IpmaAlertLevel } from "@/services/ipmaAlerts";

interface WeatherAlertsProps {
  district: string;
}

const ALERT_COLORS: Record<IpmaAlertLevel, { bg: string; border: string; text: string; badge: string; pulse: string }> = {
  green: {
    bg: "bg-green-50 dark:bg-green-950/30",
    border: "border-green-300 dark:border-green-700",
    text: "text-green-800 dark:text-green-200",
    badge: "bg-green-400 text-green-950",
    pulse: "",
  },
  yellow: {
    bg: "bg-yellow-50 dark:bg-yellow-950/30",
    border: "border-yellow-300 dark:border-yellow-700",
    text: "text-yellow-800 dark:text-yellow-200",
    badge: "bg-yellow-400 text-yellow-950",
    pulse: "shadow-[0_0_12px_hsl(48,100%,50%/0.4)]",
  },
  orange: {
    bg: "bg-orange-50 dark:bg-orange-950/30",
    border: "border-orange-300 dark:border-orange-700",
    text: "text-orange-800 dark:text-orange-200",
    badge: "bg-orange-500 text-white",
    pulse: "shadow-[0_0_16px_hsl(25,100%,50%/0.5)]",
  },
  red: {
    bg: "bg-red-50 dark:bg-red-950/30",
    border: "border-red-300 dark:border-red-700",
    text: "text-red-800 dark:text-red-200",
    badge: "bg-red-600 text-white",
    pulse: "shadow-[0_0_20px_hsl(0,84%,60%/0.6)]",
  },
};

const LEVEL_LABELS: Record<IpmaAlertLevel, string> = {
  green: "Verde",
  yellow: "Amarelo",
  orange: "Laranja",
  red: "Vermelho",
};

function getAlertIcon(type: string): React.ElementType {
  const lower = type.toLowerCase();
  if (lower.includes("precipit") || lower.includes("chuva")) return Droplets;
  if (lower.includes("vento")) return Wind;
  if (lower.includes("trovoa") || lower.includes("thunder")) return Zap;
  if (lower.includes("neve") || lower.includes("gelo") || lower.includes("snow")) return Snowflake;
  if (lower.includes("temperatura") || lower.includes("calor") || lower.includes("frio")) return Thermometer;
  if (lower.includes("nevoeiro") || lower.includes("fog")) return CloudFog;
  if (lower.includes("marítim") || lower.includes("coast") || lower.includes("inunda")) return Waves;
  if (lower.includes("incêndio") || lower.includes("fire")) return Flame;
  return AlertTriangle;
}

export const WeatherAlerts = ({ district }: WeatherAlertsProps) => {
  const [warnings, setWarnings] = useState<IpmaWarning[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const loadWarnings = async () => {
    setLoading(true);
    const data = await fetchIpmaWarnings(district);
    setWarnings(data);
    setLastUpdate(new Date());
    setLoading(false);
  };

  useEffect(() => {
    loadWarnings();
    // Auto-refresh every 15 minutes
    const interval = setInterval(loadWarnings, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, [district]);

  if (loading) {
    return (
      <section className="glass-card-strong p-4" aria-label="Avisos meteorológicos">
        <div className="flex items-center gap-2 mb-2">
          <RefreshCw size={16} className="text-muted-foreground animate-spin" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-foreground">A carregar avisos IPMA...</h3>
        </div>
      </section>
    );
  }

  if (warnings.length === 0) {
    return (
      <section
        className="glass-card-strong border border-emerald-200/60 p-4 shadow-sm dark:border-emerald-800/40"
        aria-label="Avisos meteorológicos"
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-base" aria-hidden="true">🟢</span>
          <h3 className="text-sm font-semibold text-foreground">Avisos meteorológicos</h3>
          <span className="ml-auto text-[9px] text-muted-foreground">IPMA</span>
        </div>
        <p className="text-xs font-normal text-muted-foreground">
          Sem avisos ativos para {district} — condições estáveis.
        </p>
        {lastUpdate && (
          <p className="mt-1 text-[9px] text-muted-foreground">
            Atualizado às {lastUpdate.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
          </p>
        )}
      </section>
    );
  }

  return (
    <section className="glass-card-strong p-4" aria-label={`${warnings.length} avisos meteorológicos para ${district}`}>
      <div className="flex items-center gap-2 mb-3">
        <motion.div
          animate={{ rotate: [0, -10, 10, -10, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 3 }}
        >
          <AlertTriangle size={16} className="text-foreground" aria-hidden="true" />
        </motion.div>
        <h3 className="text-sm font-semibold text-foreground">Avisos meteorológicos</h3>
        <span className="text-[9px] text-muted-foreground">IPMA</span>
        <motion.span
          className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-destructive-foreground"
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          {warnings.length}
        </motion.span>
      </div>

      <div className="flex flex-col gap-2" role="list" aria-label="Lista de avisos">
        {warnings.map((warning, i) => {
          const colors = ALERT_COLORS[warning.level];
          const Icon = getAlertIcon(warning.type);

          return (
            <motion.div
              key={`${warning.type}-${warning.level}-${warning.startTime}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`rounded-xl border p-3 ${colors.bg} ${colors.border} ${colors.pulse} transition-shadow`}
              role="listitem"
              aria-label={`Aviso ${LEVEL_LABELS[warning.level]}: ${warning.type}. ${warning.message}`}
            >
              <div className="flex items-start gap-2.5">
                <motion.div
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${colors.badge}`}
                  animate={warning.level === "red" ? { scale: [1, 1.2, 1] } : warning.level === "orange" ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Icon size={12} aria-hidden="true" />
                </motion.div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${colors.text}`}>{warning.type}</span>
                    <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${colors.badge}`}>
                      {LEVEL_LABELS[warning.level]}
                    </span>
                  </div>
                  <p className={`mt-0.5 text-[11px] leading-relaxed ${colors.text} opacity-80`}>
                    {warning.message}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {lastUpdate && (
        <p className="mt-2 text-[9px] text-muted-foreground text-right">
          Fonte: IPMA · Atualizado às {lastUpdate.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
        </p>
      )}
    </section>
  );
};
