import type { Feature, FeatureCollection, LineString, Point, Polygon } from 'geojson';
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

/**
 * Approximate WGS84 GeoJSON polygon of Ethiopia's national territory
 * (clockwise from NW Humera/Tekeze corner) used to give Ethiopia its warm
 * golden-ochre highlight wash in MapLibre GL.
 */
export const ETHIOPIA_TERRITORY_GEOJSON: Feature<Polygon> = {
  type: 'Feature',
  properties: { name: 'Ethiopia' },
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [36.56, 14.25],
        [36.96, 14.38],
        [37.45, 14.62],
        [37.92, 14.89],
        [38.58, 14.68],
        [39.04, 14.54],
        [39.46, 14.56],
        [39.88, 14.45],
        [40.38, 14.34],
        [40.82, 13.94],
        [41.24, 13.48],
        [41.72, 12.96],
        [42.35, 12.46],
        [42.06, 12.18],
        [41.76, 11.78],
        [41.88, 11.34],
        [42.36, 11.01],
        [42.96, 10.98],
        [43.18, 10.45],
        [43.42, 9.72],
        [44.0, 9.0],
        [45.35, 8.66],
        [46.65, 8.33],
        [47.99, 8.0],
        [47.18, 7.24],
        [46.32, 6.48],
        [45.62, 5.72],
        [44.96, 5.02],
        [43.82, 4.58],
        [42.94, 4.35],
        [42.08, 4.18],
        [41.86, 3.92],
        [41.35, 3.98],
        [40.76, 4.12],
        [39.92, 3.78],
        [39.06, 3.52],
        [38.28, 3.72],
        [37.55, 4.04],
        [36.85, 4.38],
        [36.12, 4.46],
        [35.88, 4.68],
        [35.42, 5.35],
        [35.02, 6.02],
        [34.48, 6.68],
        [34.18, 7.32],
        [33.48, 7.82],
        [33.0, 7.96],
        [33.24, 8.38],
        [33.85, 8.55],
        [34.08, 9.18],
        [34.14, 9.82],
        [34.34, 10.58],
        [34.98, 11.24],
        [35.46, 11.88],
        [35.92, 12.64],
        [36.28, 13.45],
        [36.56, 14.25],
      ],
    ],
  },
};

/**
 * Vintage 1936-inspired regional expedition callouts anchored to real Ethiopian GPS locations
 * and rendered natively inside WebGL MapLibre GL so they never clip or blur at any zoom level.
 */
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

/**
 * Generates delicate 2-degree antique cartographic survey graticule lines across East Africa
 * so panning & zooming always feels like an authentic 1936 topographic expedition chart.
 */
export function buildGraticuleGeoJson(): FeatureCollection<LineString> {
  const features: Array<Feature<LineString>> = [];
  for (let lon = 24; lon <= 56; lon += 2) {
    features.push({
      type: 'Feature',
      properties: { kind: 'lon', value: lon },
      geometry: {
        type: 'LineString',
        coordinates: [
          [lon, -4],
          [lon, 24],
        ],
      },
    });
  }
  for (let lat = -4; lat <= 24; lat += 2) {
    features.push({
      type: 'Feature',
      properties: { kind: 'lat', value: lat },
      geometry: {
        type: 'LineString',
        coordinates: [
          [24, lat],
          [56, lat],
        ],
      },
    });
  }
  return { type: 'FeatureCollection', features };
}

/**
 * Generates WebGL native cartographic labels for Aymen's pinned destinations
 * so stop names render crisp in sepia ink right beneath each 3D pushpin without overlapping.
 */
export function buildStopLabelsGeoJson(destinations: Destination[]): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: destinations.map((dest) => {
      const { lat, lon } = getDestinationLatLon(dest);
      return {
        type: 'Feature',
        properties: {
          id: dest.id,
          name: dest.shortName.toUpperCase(),
          plate: dest.pinIcon === 'castle' ? 'castle' : dest.pinIcon === 'landmark' ? 'church'
            : dest.id === 'harar-jugol-night' ? 'gate' : dest.pinIcon === 'waves' ? 'lake' : '',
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

