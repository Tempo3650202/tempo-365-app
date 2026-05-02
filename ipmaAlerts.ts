// IPMA (Instituto Português do Mar e da Atmosfera) Weather Warnings API
// Public API: https://api.ipma.pt/open-data/forecast/warnings/warnings_www.json

export type IpmaAlertLevel = "green" | "yellow" | "orange" | "red";

export interface IpmaWarning {
  type: string;
  level: IpmaAlertLevel;
  message: string;
  startTime: string;
  endTime: string;
  area: string;
}

// Map district names to IPMA area codes
const DISTRICT_TO_AREA: Record<string, string> = {
  "Aveiro": "AVR",
  "Beja": "BJA",
  "Braga": "BRG",
  "Bragança": "BGC",
  "Castelo Branco": "CTB",
  "Coimbra": "CBR",
  "Évora": "EVR",
  "Faro": "FAR",
  "Guarda": "GRD",
  "Leiria": "LRA",
  "Lisboa": "LSB",
  "Portalegre": "PTG",
  "Porto": "PRT",
  "Santarém": "STR",
  "Setúbal": "STB",
  "Viana do Castelo": "VCT",
  "Vila Real": "VRL",
  "Viseu": "VSE",
};

// Map IPMA awarenessLevelID to our levels
function mapLevel(awarenessLevelID: string): IpmaAlertLevel {
  switch (awarenessLevelID) {
    case "yellow": return "yellow";
    case "orange": return "orange";
    case "red": return "red";
    default: return "green";
  }
}

// Map IPMA awareness type names to Portuguese
const AWARENESS_TYPE_PT: Record<string, string> = {
  "Precipitation": "Precipitação",
  "Wind": "Vento",
  "Thunderstorms": "Trovoada",
  "Fog": "Nevoeiro",
  "Extreme high temperature": "Temperatura máxima extrema",
  "Extreme low temperature": "Temperatura mínima extrema",
  "Coastal Event": "Agitação marítima",
  "Snow/Ice": "Neve/Gelo",
  "Forest Fire": "Incêndio florestal",
  "Avalanches": "Avalanche",
  "Flooding": "Inundação",
};

function formatDateTime(isoStr: string): string {
  try {
    const d = new Date(isoStr);
    return d.toLocaleString("pt-PT", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return isoStr;
  }
}

function generateMessage(typePt: string, level: IpmaAlertLevel, start: string, end: string): string {
  const startFmt = formatDateTime(start);
  const endFmt = formatDateTime(end);
  const period = `De ${startFmt} a ${endFmt}`;
  
  const levelMessages: Record<IpmaAlertLevel, string> = {
    green: "",
    yellow: "Situação meteorológica de risco. Mantenha-se atento.",
    orange: "Situação meteorológica de risco moderado a elevado. Tenha precaução.",
    red: "Situação meteorológica extrema. Siga as indicações das autoridades.",
  };

  return `${typePt}. ${levelMessages[level]} ${period}.`;
}

export async function fetchIpmaWarnings(district: string): Promise<IpmaWarning[]> {
  const areaCode = DISTRICT_TO_AREA[district];
  if (!areaCode) return [];

  try {
    const res = await fetch("https://api.ipma.pt/open-data/forecast/warnings/warnings_www.json");
    if (!res.ok) return [];

    const data = await res.json();

    const now = new Date();
    const warnings: IpmaWarning[] = [];

    // The API returns an array of warning objects
    // Each object has fields like: idAreaAviso, awarenessTypeName, awarenessLevelID, startTime, endTime
    if (Array.isArray(data)) {
      for (const entry of data) {
        // Filter by area
        if (entry.idAreaAviso !== areaCode) continue;

        // Parse level
        const level = mapLevel(entry.awarenessLevelID);
        if (level === "green") continue;

        // Check if warning is still active
        const endTime = new Date(entry.endTime);
        if (endTime < now) continue;

        const typeName = entry.awarenessTypeName || "Aviso meteorológico";
        const typePt = AWARENESS_TYPE_PT[typeName] || typeName;

        warnings.push({
          type: typePt,
          level,
          message: generateMessage(typePt, level, entry.startTime, entry.endTime),
          startTime: entry.startTime,
          endTime: entry.endTime,
          area: areaCode,
        });
      }
    }

    // Sort by severity: red > orange > yellow
    const levelOrder: Record<IpmaAlertLevel, number> = { red: 0, orange: 1, yellow: 2, green: 3 };
    warnings.sort((a, b) => levelOrder[a.level] - levelOrder[b.level]);

    return warnings;
  } catch (err) {
    console.error("Erro ao buscar avisos IPMA:", err);
    return [];
  }
}
