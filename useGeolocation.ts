export const DISTRICT_COORDS: Record<string, { lat: number; lon: number }> = {
  "Aveiro":           { lat: 40.6405, lon: -8.6538 },
  "Beja":             { lat: 38.0154, lon: -7.8631 },
  "Braga":            { lat: 41.5503, lon: -8.4200 },
  "Bragança":         { lat: 41.8057, lon: -6.7589 },
  "Castelo Branco":   { lat: 39.8223, lon: -7.4931 },
  "Coimbra":          { lat: 40.2033, lon: -8.4103 },
  "Évora":            { lat: 38.5667, lon: -7.9000 },
  "Faro":             { lat: 37.0194, lon: -7.9322 },
  "Guarda":           { lat: 40.5373, lon: -7.2676 },
  "Leiria":           { lat: 39.7437, lon: -8.8070 },
  "Lisboa":           { lat: 38.7223, lon: -9.1393 },
  "Portalegre":       { lat: 39.2968, lon: -7.4284 },
  "Porto":            { lat: 41.1579, lon: -8.6291 },
  "Santarém":         { lat: 39.2369, lon: -8.6850 },
  "Setúbal":          { lat: 38.5244, lon: -8.8882 },
  "Viana do Castelo": { lat: 41.6937, lon: -8.8327 },
  "Vila Real":        { lat: 41.2959, lon: -7.7464 },
  "Viseu":            { lat: 40.6610, lon: -7.9097 },
};

const STORAGE_KEY = "tempo365-district";

function findNearestDistrict(lat: number, lon: number): string {
  let nearest = "Lisboa";
  let minDist = Infinity;
  for (const [name, coords] of Object.entries(DISTRICT_COORDS)) {
    const d = (coords.lat - lat) ** 2 + (coords.lon - lon) ** 2;
    if (d < minDist) {
      minDist = d;
      nearest = name;
    }
  }
  return nearest;
}

export function getSavedDistrict(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveDistrict(district: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, district);
  } catch {
    // ignore
  }
}

/** Detect district via device GPS with high accuracy */
export function detectUserDistrict(): Promise<string> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(getSavedDistrict() ?? "Lisboa");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const district = findNearestDistrict(pos.coords.latitude, pos.coords.longitude);
        saveDistrict(district);
        resolve(district);
      },
      () => resolve(getSavedDistrict() ?? "Lisboa"),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  });
}

/** Request GPS location on demand (e.g. button press) */
export function requestGPSLocation(): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocalização não suportada"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const district = findNearestDistrict(pos.coords.latitude, pos.coords.longitude);
        saveDistrict(district);
        resolve(district);
      },
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  });
}
