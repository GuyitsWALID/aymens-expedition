import type { Feature, FeatureCollection, LineString, Point } from 'geojson';
import type { Destination } from '../types/atlas';

/** Default Ethiopia center & bounding viewport for MapLibre GL */
export const ETHIOPIA_DEFAULT_CENTER: [number, number] = [39.9, 9.15];
export const ETHIOPIA_DEFAULT_ZOOM_DESKTOP = 5.45;
export const ETHIOPIA_DEFAULT_ZOOM_MOBILE = 4.85;

/** Verified real-world WGS84 GPS coordinates for Ethiopian landmarks */
export const ETHIOPIA_GPS_LANDMARKS = {
  addisAbaba: { lat: 9.032, lon: 38.747 },
  bahirDar: { lat: 11.593, lon: 37.391 },
  gondar: { lat: 12.608, lon: 37.469 },
  lalibela: { lat: 12.032, lon: 39.041 },
  dallol: { lat: 14.242, lon: 40.3 },
  harar: { lat: 9.313, lon: 42.138 },
  simien: { lat: 13.23, lon: 38.07 },
  axum: { lat: 14.131, lon: 38.72 },
  bale: { lat: 6.84, lon: 39.77 },
  omoValley: { lat: 5.55, lon: 36.55 },
} as const;

export function formatLatLon(lat: number, lon: number): string {
  return `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
}

export function parseCoordinatesLabel(label?: string): { lat: number; lon: number } | null {
  if (!label) return null;
  const match = label.match(/(\d+(?:\.\d+)?)\s*°?\s*([NS])[,\s]+(\d+(?:\.\d+)?)\s*°?\s*([EW])/i);
  if (!match) return null;
  const lat = Number(match[1]) * (match[2].toUpperCase() === 'S' ? -1 : 1);
  const lon = Number(match[3]) * (match[4].toUpperCase() === 'W' ? -1 : 1);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return { lat, lon };
}

export function getDestinationLatLon(dest: Partial<Destination>): { lat: number; lon: number } {
  if (typeof dest.lat === 'number' && typeof dest.lon === 'number' && Number.isFinite(dest.lat) && Number.isFinite(dest.lon)) {
    return { lat: dest.lat, lon: dest.lon };
  }
  const parsed = parseCoordinatesLabel(dest.coordinatesLabel);
  if (parsed) return parsed;
  return ETHIOPIA_GPS_LANDMARKS.addisAbaba;
}

export const EXPEDITION_REGION_LABELS_GEOJSON: FeatureCollection<Point> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { title: 'SIMIEN MOUNTAINS', subtitle: 'ROOF OF AFRICA · 4,550M', kind: 'range' },
      geometry: { type: 'Point', coordinates: [38.08, 13.26] },
    },
    {
      type: 'Feature',
      properties: {
        title: 'DANAKIL DEPRESSION',
        subtitle: 'VOLCANIC SULPHUR DESERT & ERTA ALE',
        kind: 'basin',
      },
      geometry: { type: 'Point', coordinates: [40.55, 13.78] },
    },
    {
      type: 'Feature',
      properties: { title: 'AXUM', subtitle: 'ANCIENT KINGDOM OF AXUM', kind: 'heritage' },
      geometry: { type: 'Point', coordinates: [38.72, 14.15] },
    },
    {
      type: 'Feature',
      properties: { title: 'BLUE NILE FALLS', subtitle: 'TIS ABAY', kind: 'water' },
      geometry: { type: 'Point', coordinates: [37.59, 11.49] },
    },
    {
      type: 'Feature',
      properties: { title: 'BALE MOUNTAINS', subtitle: 'AFRO-ALPINE PLATEAU · 4,377M', kind: 'range' },
      geometry: { type: 'Point', coordinates: [39.77, 6.82] },
    },
    {
      type: 'Feature',
      properties: { title: 'RIFT VALLEY LAKES', subtitle: 'GREAT EAST AFRICAN RIFT', kind: 'water' },
      geometry: { type: 'Point', coordinates: [38.45, 7.18] },
    },
    {
      type: 'Feature',
      properties: { title: 'OGADEN PLATEAU', subtitle: 'EASTERN SAVANNA', kind: 'basin' },
      geometry: { type: 'Point', coordinates: [44.2, 7.35] },
    },
    {
      type: 'Feature',
      properties: { title: 'OMO VALLEY', subtitle: 'SOUTHERN FRONTIER', kind: 'heritage' },
      geometry: { type: 'Point', coordinates: [36.35, 5.45] },
    },
  ],
};

/**
 * Generates smooth curved GeoJSON expedition trail segments connecting Aymen's
 * stops in true WGS84 geographic coordinates (renders cleanly inside WebGL MapLibre).
 */
export function buildExpeditionTrailGeoJson(
  destinations: Destination[],
  activeOrderIndex = -1
): FeatureCollection<LineString> {
  const ordered = [...destinations].sort((a, b) => a.order - b.order);
  const features: Array<Feature<LineString>> = [];

  for (let i = 0; i < ordered.length - 1; i++) {
    const a = getDestinationLatLon(ordered[i]);
    const b = getDestinationLatLon(ordered[i + 1]);

    const dx = b.lon - a.lon;
    const dy = b.lat - a.lat;
    const dist = Math.hypot(dx, dy) || 0.1;
    const curveSign = i % 2 === 0 ? -1 : 1;
    const offset = Math.min(0.65, dist * 0.18) * curveSign;
    const nx = -dy / dist;
    const ny = dx / dist;

    const ctrlLon = (a.lon + b.lon) / 2 + nx * offset;
    const ctrlLat = (a.lat + b.lat) / 2 + ny * offset;

    // Sample 24 smooth quadratic Bezier points in geographic coordinates
    const coords: Array<[number, number]> = [];
    const steps = 24;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const omt = 1 - t;
      const lon = omt * omt * a.lon + 2 * omt * t * ctrlLon + t * t * b.lon;
      const lat = omt * omt * a.lat + 2 * omt * t * ctrlLat + t * t * b.lat;
      coords.push([Number(lon.toFixed(4)), Number(lat.toFixed(4))]);
    }

    features.push({
      type: 'Feature',
      properties: {
        fromId: ordered[i].id,
        toId: ordered[i + 1].id,
        orderIndex: i + 1,
        lit: activeOrderIndex >= i + 1 ? 1 : 0,
      },
      geometry: {
        type: 'LineString',
        coordinates: coords,
      },
    });
  }

  return {
    type: 'FeatureCollection',
    features,
  };
}

// Offset nearby stops to keep names clear of adjacent markers.
export function buildStopLabelsGeoJson(destinations: Destination[]): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: destinations.map((dest) => {
      const { lat, lon } = getDestinationLatLon(dest);
      return {
        type: 'Feature',
        properties: {
          id: dest.id,
          name: dest.shortName,
          position: dest.id === 'gondar-fasil-ghebbi' ? 'west'
            : dest.id === 'bahir-dar-lake-tana' ? 'southwest'
            : dest.id === 'lalibela-rock-churches' ? 'southeast' : 'south',
          elevation: dest.elevation,
          order: dest.order,
        },
        geometry: {
          type: 'Point',
          coordinates: [lon, lat],
        },
      };
    }),
  };
}

