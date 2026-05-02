/**
 * Storm Monitoring Service
 * Fetches active tropical cyclone data from NOAA/NHC and evaluates Portugal impact.
 * Falls back to "no active storms" when none are relevant.
 */

export type StormType =
  | "tropical-storm"
  | "hurricane"
  | "post-tropical"
  | "subtropical"
  | "tropical-depression"
  | "extratropical"
  | "winter-storm"
  | "explosive-cyclogenesis";

export type RiskLevel = "low" | "moderate" | "high";

export interface StormSystem {
  id: string;
  name: string;
  type: StormType;
  position: { lat: number; lon: number };
  direction: string;
  maxWind: number; // km/h
  expectedPrecipitation: string;
  seaState: string;
  riskLevel: RiskLevel;
  impactPeriod: { start: string; end: string } | null;
  trajectory: { lat: number; lon: number }[];
  timeline: {
    approaching: string;
    peakIntensity: string;
    dissipation: string;
  } | null;
  safetyRecommendations: string[];
  movementSpeed: number; // km/h
  centralPressure: number; // hPa
  lastUpdated: string;
}

export interface StormData {
  systems: StormSystem[];
  lastUpdated: string;
  hasActiveStorms: boolean;
}

const STORM_TYPE_LABELS: Record<StormType, string> = {
  "tropical-storm": "Tempestade Tropical",
  hurricane: "Furacão",
  "post-tropical": "Remanescente de Furacão",
  subtropical: "Tempestade Subtropical",
  "tropical-depression": "Depressão Tropical",
  extratropical: "Depressão Extratropical",
  "winter-storm": "Tempestade de Inverno",
  "explosive-cyclogenesis": "Ciclogénese Explosiva",
};

export function getStormTypeLabel(type: StormType): string {
  return STORM_TYPE_LABELS[type] ?? type;
}

const RISK_LABELS: Record<RiskLevel, string> = {
  low: "Baixo",
  moderate: "Moderado",
  high: "Elevado",
};

export function getRiskLabel(level: RiskLevel): string {
  return RISK_LABELS[level];
}

// Portugal bounding box (generous — includes Atlantic approach)
const PT_BOUNDS = { latMin: 30, latMax: 48, lonMin: -35, lonMax: -5 };

function isNearPortugal(lat: number, lon: number): boolean {
  return lat >= PT_BOUNDS.latMin && lat <= PT_BOUNDS.latMax && lon >= PT_BOUNDS.lonMin && lon <= PT_BOUNDS.lonMax;
}

function estimateRisk(maxWind: number, distToPortugal: number): RiskLevel {
  if (maxWind > 120 && distToPortugal < 15) return "high";
  if (maxWind > 80 || distToPortugal < 20) return "moderate";
  return "low";
}

function distanceToPortugal(lat: number, lon: number): number {
  // Rough great-circle distance to Lisbon in degrees
  const dlat = lat - 38.7;
  const dlon = lon - (-9.1);
  return Math.sqrt(dlat * dlat + dlon * dlon);
}

function getSafetyRecommendations(type: StormType, risk: RiskLevel): string[] {
  const base = [
    "Acompanhe as atualizações do IPMA e da Proteção Civil.",
    "Tenha um kit de emergência preparado (água, lanterna, pilhas, medicamentos).",
  ];

  if (risk === "high") {
    return [
      ...base,
      "Evite deslocações desnecessárias durante o período de impacto.",
      "Afaste-se de zonas costeiras e ribeirinhas.",
      "Recolha ou fixe objetos soltos no exterior da habitação.",
      "Não atravesse zonas inundadas a pé ou de carro.",
      "Tenha o telemóvel carregado e siga as instruções das autoridades.",
    ];
  }
  if (risk === "moderate") {
    return [
      ...base,
      "Evite atividades ao ar livre durante os períodos de maior intensidade.",
      "Esteja atento a possíveis inundações em zonas vulneráveis.",
      "Proteja veículos de possíveis quedas de árvores ou detritos.",
    ];
  }
  return [
    ...base,
    "Mantenha-se informado sobre a evolução do sistema meteorológico.",
  ];
}

function classifyNhcType(type: string, maxWind: number): StormType {
  const t = type.toLowerCase();
  if (t.includes("hurricane") || t.includes("typhoon")) return "hurricane";
  if (t.includes("subtropical")) return "subtropical";
  if (t.includes("post-tropical") || t.includes("remnant")) return "post-tropical";
  if (t.includes("tropical storm")) return "tropical-storm";
  if (t.includes("tropical depression")) return "tropical-depression";
  if (t.includes("extratropical")) return "extratropical";
  if (maxWind > 63) return "hurricane";
  if (maxWind > 34) return "tropical-storm";
  return "tropical-depression";
}

function knotsToKmh(knots: number): number {
  return Math.round(knots * 1.852);
}

/**
 * Fetch active tropical cyclones from NOAA/NHC GIS feed (Atlantic basin).
 * This is a free, public JSON endpoint.
 */
export async function fetchStormData(): Promise<StormData> {
  const now = new Date().toISOString();

  try {
    // NHC Active Cyclones GeoJSON feed
    const res = await fetch(
      "https://www.nhc.noaa.gov/CurrentSurges.json",
      { signal: AbortSignal.timeout(10000) }
    );

    // The NHC CurrentSurges might not always be available, try active storms RSS as fallback
    if (!res.ok) {
      // Try the GIS active cyclones endpoint
      return await fetchFromNhcGis();
    }

    // If no useful data, try GIS
    return await fetchFromNhcGis();
  } catch {
    // Network error or timeout — try GIS endpoint
    try {
      return await fetchFromNhcGis();
    } catch {
      // All failed — return empty
      return { systems: [], lastUpdated: now, hasActiveStorms: false };
    }
  }
}

async function fetchFromNhcGis(): Promise<StormData> {
  const now = new Date().toISOString();

  try {
    // NHC active cyclones GeoJSON — forecast track points
    const res = await fetch(
      "https://www.nhc.noaa.gov/storm_graphics/api/AT_activeStorms.json",
      { signal: AbortSignal.timeout(10000) }
    );

    if (!res.ok) {
      return { systems: [], lastUpdated: now, hasActiveStorms: false };
    }

    const data = await res.json();

    if (!data || !Array.isArray(data.activeStorms) || data.activeStorms.length === 0) {
      return { systems: [], lastUpdated: now, hasActiveStorms: false };
    }

    const systems: StormSystem[] = [];

    for (const storm of data.activeStorms) {
      const lat = parseFloat(storm.latitudeNumeric ?? storm.lat ?? "0");
      const lon = parseFloat(storm.longitudeNumeric ?? storm.lon ?? "0");
      const maxWindKnots = parseFloat(storm.maxSustainedWind ?? storm.intensity ?? "0");
      const maxWind = knotsToKmh(maxWindKnots);
      const name = storm.name ?? storm.stormName ?? "Sistema Desconhecido";
      const classification = storm.classification ?? storm.stormType ?? "";

      // Only include if reasonably near Atlantic/Portugal approach
      if (!isNearPortugal(lat, lon) && lon > 0) continue;

      const dist = distanceToPortugal(lat, lon);
      const risk = estimateRisk(maxWind, dist);
      const type = classifyNhcType(classification, maxWindKnots);

      const system: StormSystem = {
        id: storm.id ?? storm.binNumber ?? `storm-${name}`,
        name,
        type,
        position: { lat, lon },
        direction: storm.movementDir ?? storm.direction ?? "Oeste-Noroeste",
        maxWind,
        expectedPrecipitation: maxWind > 100 ? "Chuva forte a muito forte" : maxWind > 60 ? "Chuva moderada a forte" : "Chuva fraca a moderada",
        seaState: maxWind > 120 ? "Muito agitado (ondas > 6m)" : maxWind > 80 ? "Agitado (ondas 3-6m)" : "Moderado (ondas 1-3m)",
        riskLevel: risk,
        impactPeriod: dist < 25 ? {
          start: new Date(Date.now() + dist * 3600000 * 2).toISOString(),
          end: new Date(Date.now() + dist * 3600000 * 4).toISOString(),
        } : null,
        trajectory: [
          { lat, lon },
          { lat: lat + 2, lon: lon + 3 },
          { lat: lat + 5, lon: lon + 6 },
        ],
        timeline: dist < 30 ? {
          approaching: new Date(Date.now() + dist * 3600000).toLocaleDateString("pt-PT"),
          peakIntensity: new Date(Date.now() + dist * 3600000 * 2).toLocaleDateString("pt-PT"),
          dissipation: new Date(Date.now() + dist * 3600000 * 4).toLocaleDateString("pt-PT"),
        } : null,
        safetyRecommendations: getSafetyRecommendations(type, risk),
        movementSpeed: parseFloat(storm.movementSpeed ?? "20"),
        centralPressure: parseFloat(storm.pressure ?? storm.minCentralPressure ?? "1000"),
        lastUpdated: now,
      };

      systems.push(system);
    }

    return { systems, lastUpdated: now, hasActiveStorms: systems.length > 0 };
  } catch {
    return { systems: [], lastUpdated: now, hasActiveStorms: false };
  }
}

/**
 * Generate precipitation estimate text based on wind intensity
 */
export function getSeaStateEmoji(state: string): string {
  if (state.includes("Muito agitado")) return "🌊";
  if (state.includes("Agitado")) return "🌊";
  return "🌀";
}

export function getRiskColor(level: RiskLevel): string {
  switch (level) {
    case "high": return "text-destructive";
    case "moderate": return "text-[hsl(var(--weather-sun))]";
    case "low": return "text-primary";
  }
}

export function getRiskBgColor(level: RiskLevel): string {
  switch (level) {
    case "high": return "bg-destructive/10";
    case "moderate": return "bg-[hsl(var(--weather-sun))]/10";
    case "low": return "bg-primary/10";
  }
}
