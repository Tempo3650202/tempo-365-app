import { useState } from "react";
import { motion } from "framer-motion";
import { Map, Droplets, Wind, Thermometer } from "lucide-react";

interface WeatherRadarProps {
  district: string;
  lat: number;
  lon: number;
}

type MapLayer = "precipitation" | "wind" | "temp";

const LAYER_CONFIG: Record<MapLayer, { label: string; icon: React.ElementType; tileLayer: string; ariaLabel: string }> = {
  precipitation: {
    label: "Chuva",
    icon: Droplets,
    tileLayer: "precipitation_new",
    ariaLabel: "Radar de precipitação",
  },
  wind: {
    label: "Vento",
    icon: Wind,
    tileLayer: "wind_new",
    ariaLabel: "Mapa de vento",
  },
  temp: {
    label: "Temp.",
    icon: Thermometer,
    tileLayer: "temp_new",
    ariaLabel: "Mapa de temperatura",
  },
};

// Free OpenWeatherMap tile layer (no API key needed for basic tiles)
// Using RainViewer for free radar tiles
function getRadarUrl(lat: number, lon: number, layer: MapLayer): string {
  // Using Windy embed which is free and shows real-time radar
  const layerMap: Record<MapLayer, string> = {
    precipitation: "rain",
    wind: "wind",
    temp: "temp",
  };
  return `https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=°C&metricWind=km/h&zoom=7&overlay=${layerMap[layer]}&product=ecmwf&level=surface&lat=${lat}&lon=${lon}&message=true`;
}

export const WeatherRadar = ({ district, lat, lon }: WeatherRadarProps) => {
  const [activeLayer, setActiveLayer] = useState<MapLayer>("precipitation");

  return (
    <section className="glass-card-strong overflow-hidden" aria-label="Radar meteorológico">
      <div className="flex items-center justify-between p-4 pb-2">
        <div className="flex items-center gap-2">
          <Map size={16} className="text-foreground" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-foreground">Radar meteorológico</h3>
        </div>
      </div>

      {/* Layer tabs */}
      <div className="flex gap-1 px-4 pb-3" role="tablist" aria-label="Camadas do mapa">
        {(Object.keys(LAYER_CONFIG) as MapLayer[]).map((layer) => {
          const config = LAYER_CONFIG[layer];
          const Icon = config.icon;
          const isActive = activeLayer === layer;

          return (
            <button
              key={layer}
              role="tab"
              aria-selected={isActive}
              aria-label={config.ariaLabel}
              onClick={() => setActiveLayer(layer)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              <Icon size={12} aria-hidden="true" />
              {config.label}
            </button>
          );
        })}
      </div>

      {/* Map iframe */}
      <motion.div
        key={activeLayer}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="relative h-56 w-full bg-muted"
        role="tabpanel"
        aria-label={LAYER_CONFIG[activeLayer].ariaLabel}
      >
        <iframe
          src={getRadarUrl(lat, lon, activeLayer)}
          className="h-full w-full border-0"
          title={`${LAYER_CONFIG[activeLayer].ariaLabel} para ${district}`}
          loading="lazy"
          allowFullScreen={false}
          sandbox="allow-scripts allow-same-origin"
        />
      </motion.div>
    </section>
  );
};
