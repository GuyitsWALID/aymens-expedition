import type { StyleSpecification } from 'maplibre-gl';
import type { Destination } from '../types/atlas';
import {
  buildExpeditionTrailGeoJson,
  buildGraticuleGeoJson,
  buildStopLabelsGeoJson,
  ETHIOPIA_TERRITORY_GEOJSON,
  EXPEDITION_REGION_LABELS_GEOJSON,
} from './ethiopiaGeo';

/**
 * Handcrafted 1936 Indiana Jones Vintage Parchment Expedition MapLibre GL Style.
 *
 * Built 100% in code using:
 * - OpenFreeMap planetary OpenMapTiles vector tiles (free, keyless, CORS *)
 * - AWS Terrarium real-world 3D Digital Elevation Model (DEM) for sepia mountain hillshading & 3D terrain
 * - Bundled Ethiopia territory wash, vintage expedition region callouts,
 *   and live animated crimson dashed expedition trails.
 */
export function buildVintageExpeditionMapStyle(
  destinations: Destination[],
  activeOrderIndex = -1
): StyleSpecification {
  const trailGeoJson = buildExpeditionTrailGeoJson(destinations, activeOrderIndex);
  const graticuleGeoJson = buildGraticuleGeoJson();
  const stopLabelsGeoJson = buildStopLabelsGeoJson(destinations);

  return {
    version: 8,
    name: "Aymen's Expedition — 1936 Vintage Ethiopia Atlas",
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      openmaptiles: {
        type: 'vector',
        url: 'https://tiles.openfreemap.org/planet',
      },
      'terrarium-dem': {
        type: 'raster-dem',
        tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
        tileSize: 256,
        encoding: 'terrarium',
        maxzoom: 12,
        attribution: 'Elevation © Mapzen / AWS Open Data',
      },
      'ethiopia-territory': {
        type: 'geojson',
        data: ETHIOPIA_TERRITORY_GEOJSON,
      },
      'expedition-graticule': {
        type: 'geojson',
        data: graticuleGeoJson,
      },
      'expedition-regions': {
        type: 'geojson',
        data: EXPEDITION_REGION_LABELS_GEOJSON,
      },
      'expedition-trail': {
        type: 'geojson',
        data: trailGeoJson,
      },
      'expedition-stops': {
        type: 'geojson',
        data: stopLabelsGeoJson,
      },
    },
    layers: [
      // 1. BASE ANTIQUE PARCHMENT LANDMASS (COVERS ENTIRE WORLD SEAMLESSLY)
      {
        id: 'parchment-background',
        type: 'background',
        paint: {
          'background-color': '#FFF0CC',
        },
      },

      // 2. NATURAL BIOME WATERCOLOR WASHES (WOODS, GRASSLANDS, DESERT SAND, ROCK)
      {
        id: 'landcover-sand',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['in', 'class', 'sand', 'desert'],
        paint: {
          'fill-color': '#E3C892',
          'fill-opacity': 0.44,
        },
      },
      {
        id: 'landcover-grass',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['in', 'class', 'grass', 'farmland', 'shrub'],
        paint: {
          'fill-color': '#DFCB9C',
          'fill-opacity': 0.34,
        },
      },
      {
        id: 'landcover-wood',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['in', 'class', 'wood', 'forest'],
        paint: {
          'fill-color': '#C5BE8B',
          'fill-opacity': 0.34,
        },
      },
      {
        id: 'landcover-rock',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['==', 'class', 'rock'],
        paint: {
          'fill-color': '#CFAF7D',
          'fill-opacity': 0.36,
        },
      },
      {
        id: 'national-parks-wash',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'park',
        paint: {
          'fill-color': '#B9BA84',
          'fill-opacity': 0.25,
        },
      },
      {
        id: 'national-parks-outline',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'park',
        minzoom: 6.5,
        paint: {
          'line-color': '#7A6741',
          'line-width': 0.9,
          'line-dasharray': [3, 3],
          'line-opacity': 0.45,
        },
      },

      // 3. ETHIOPIA GOLDEN-OCHRE EXPEDITION TERRITORY HIGHLIGHT (MATCHING 1936 REFERENCE)
      {
        id: 'ethiopia-territory-fill',
        type: 'fill',
        source: 'ethiopia-territory',
        paint: {
          'fill-color': '#DC9B43',
          'fill-opacity': ['interpolate', ['linear'], ['zoom'], 4, 0.39, 7.5, 0.27, 11, 0.1],
        },
      },

      // 3B. DELICATE ANTIQUE 2-DEGREE CARTOGRAPHIC GRATICULE GRID
      {
        id: 'graticule-lines',
        type: 'line',
        source: 'expedition-graticule',
        maxzoom: 8.5,
        paint: {
          'line-color': '#6E4F2C',
          'line-width': 0.65,
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 4, 0.06, 7.5, 0.05, 8.5, 0],
        },
      },

      // 4. REAL-WORLD 3D ELEVATION MOUNTAIN RELIEF HILLSHADING (SIMIEN, BALE, RIFT VALLEY, DANAKIL)
      {
        id: 'vintage-hillshade',
        type: 'hillshade',
        source: 'terrarium-dem',
        paint: {
          'hillshade-method': 'standard',
          'hillshade-illumination-direction': 315,
          'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], 4, 0.62, 8, 0.76, 12, 0.52],
          'hillshade-shadow-color': '#603815',
          'hillshade-highlight-color': '#FFF6DF',
          'hillshade-accent-color': '#A47135',
        },
      },

      // 5. WATER BODIES — VINTAGE PALE SLATE-TEAL WATERCOLOR OCEANS, RED SEA, LAKE TANA & RIFT LAKES
      {
        id: 'water-fill',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'fill-color': '#B9D6D4',
        },
      },
      {
        id: 'water-shoreline-glow',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'line-color': '#8DA4A0',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 2.6, 9, 4.2],
          'line-opacity': 0.35,
          'line-blur': 2,
        },
      },
      {
        id: 'water-shoreline-ink',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'line-color': '#3D4D48',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1.25, 8, 1.65],
          'line-opacity': 0.78,
        },
      },

      // 6. RIVERS & STREAMS (BLUE NILE / ABAY, WHITE NILE, AWASH, OMO, TEKEZE)
      {
        id: 'waterway-major',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'waterway',
        filter: ['in', 'class', 'river', 'canal'],
        paint: {
          'line-color': '#5C797E',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 0.85, 7, 1.45, 11, 2.4],
          'line-opacity': 0.82,
        },
      },
      {
        id: 'waterway-streams',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'waterway',
        minzoom: 9,
        filter: ['in', 'class', 'stream', 'drain'],
        paint: {
          'line-color': '#6F8A8E',
          'line-width': 0.75,
          'line-opacity': 0.55,
        },
      },

      // 7. PROGRESSIVE VINTAGE ROADS, MOUNTAIN PASSES & TRAILS ON ZOOM (GOOGLE-MAPS-LIKE EXPLORATION)
      {
        id: 'roads-minor-tracks',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 9.5,
        filter: ['in', 'class', 'minor', 'service', 'track', 'path'],
        paint: {
          'line-color': '#9E8058',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9.5, 0.6, 14, 1.8],
          'line-dasharray': [2, 1.5],
          'line-opacity': 0.55,
        },
      },
      {
        id: 'roads-secondary',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 7.5,
        filter: ['in', 'class', 'secondary', 'tertiary'],
        paint: {
          'line-color': '#8D6940',
          'line-width': ['interpolate', ['linear'], ['zoom'], 7.5, 0.7, 12, 2.2],
          'line-opacity': 0.62,
        },
      },
      {
        id: 'roads-primary-trunk',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 6.2,
        filter: ['in', 'class', 'motorway', 'trunk', 'primary'],
        paint: {
          'line-color': '#7A542F',
          'line-width': ['interpolate', ['linear'], ['zoom'], 6.2, 0.9, 10, 1.9, 14, 3.2],
          'line-opacity': 0.7,
        },
      },

      // 8. HISTORIC URBAN BUILDING FOOTPRINTS AT STREET-LEVEL ZOOM
      {
        id: 'urban-buildings',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 13,
        paint: {
          'fill-color': '#C5A576',
          'fill-outline-color': '#8E6B40',
          'fill-opacity': 0.52,
        },
      },

      // 9. NATIONAL & REGIONAL CARTOGRAPHIC INK BORDERS
      {
        id: 'boundary-admin-sub',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'boundary',
        minzoom: 6,
        filter: ['all', ['==', 'admin_level', 4], ['!=', 'maritime', 1]],
        paint: {
          'line-color': '#7D603C',
          'line-width': 0.85,
          'line-dasharray': [4, 3],
          'line-opacity': 0.42,
        },
      },
      {
        id: 'boundary-country-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'boundary',
        filter: ['all', ['==', 'admin_level', 2], ['!=', 'maritime', 1]],
        paint: {
          'line-color': '#A58352',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 4.5, 8, 6.5],
          'line-opacity': 0.28,
        },
      },
      {
        id: 'boundary-country-ink',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'boundary',
        filter: ['all', ['==', 'admin_level', 2], ['!=', 'maritime', 1]],
        paint: {
          'line-color': '#49311A',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1.7, 8, 2.3],
          'line-opacity': 0.86,
        },
      },

      // 10. LIVE INDIANA JONES CRIMSON DASHED EXPEDITION TRAIL (DYNAMIC GEOJSON)
      {
        id: 'expedition-trail-shadow',
        type: 'line',
        source: 'expedition-trail',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#4E120B',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 3.8, 9, 5.5],
          'line-opacity': 0.16,
          'line-blur': 2,
          'line-translate': [1.5, 2],
        },
      },
      {
        id: 'expedition-trail-base',
        type: 'line',
        source: 'expedition-trail',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#9E2219',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 2.6, 8, 3.6],
          'line-dasharray': [2.2, 1.85],
          'line-opacity': 0.85,
        },
      },
      {
        id: 'expedition-trail-lit',
        type: 'line',
        source: 'expedition-trail',
        filter: ['==', ['get', 'lit'], 1],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#C92C1E',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 3.15, 8, 4.1],
          'line-dasharray': [1.65, 1.7],
          'line-opacity': 0.98,
        },
      },

      // 11. VINTAGE CARTOGRAPHIC WATER & OCEAN LABELS
      {
        id: 'water-name-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'water_name',
        layout: {
          'text-field': ['upcase', ['coalesce', ['get', 'name:en'], ['get', 'name']]],
          'text-font': ['Noto Sans Italic'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 4, 10.5, 8, 13.5],
          'text-letter-spacing': 0.15,
          'text-max-width': 8,
        },
        paint: {
          'text-color': '#3C5350',
          'text-halo-color': 'rgba(202, 217, 213, 0.82)',
          'text-halo-width': 1.4,
        },
      },

      // 12. VINTAGE EXPEDITION REGION CALLOUTS (SIMIEN, DANAKIL, BALE, RIFT VALLEY, AXUM, OGADEN)
      {
        id: 'expedition-region-labels',
        type: 'symbol',
        source: 'expedition-regions',
        minzoom: 4.3,
        maxzoom: 9.2,
        layout: {
          'text-font': ['Noto Sans Bold'],
          'text-field': ['get', 'title'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 4.5, 11.5, 7.5, 14],
          'text-letter-spacing': 0.065,
          'text-line-height': 1.25,
          'text-anchor': ['match', ['get', 'title'], 'SIMIEN MOUNTAINS', 'left', 'center'],
          'text-offset': ['match', ['get', 'title'], 'SIMIEN MOUNTAINS', ['literal', [0.65, 0]], ['literal', [0, 0]]],
          'text-allow-overlap': false,
          'text-padding': 6,
        },
        paint: {
          'text-color': '#3F2712',
          'text-halo-color': 'rgba(241, 224, 190, 0.9)',
          'text-halo-width': 1.6,
          'text-opacity': ['interpolate', ['linear'], ['zoom'], 4.5, 0.85, 8.2, 0.92, 9.2, 0.2],
        },
      },

      // 13. REAL MOUNTAIN PEAK LABELS WITH ELEVATION ON ZOOM
      {
        id: 'mountain-peaks',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'mountain_peak',
        minzoom: 7.5,
        layout: {
          'text-field': [
            'concat',
            '▲ ',
            ['coalesce', ['get', 'name:en'], ['get', 'name']],
            ['case', ['has', 'ele'], ['concat', ' · ', ['to-string', ['get', 'ele']], 'm'], ''],
          ],
          'text-font': ['Noto Sans Italic'],
          'text-size': 10,
          'text-letter-spacing': 0.04,
          'text-max-width': 9,
        },
        paint: {
          'text-color': '#523419',
          'text-halo-color': 'rgba(244, 232, 206, 0.88)',
          'text-halo-width': 1.3,
        },
      },

      // 14. COUNTRY LABELS (SUDAN, ERITREA, DJIBOUTI, SOMALIA, KENYA, SOUTH SUDAN, YEMEN)
      {
        id: 'place-country',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        filter: ['all', ['==', 'class', 'country'], ['!=', 'iso_a2', 'ET']],
        maxzoom: 8.5,
        layout: {
          'text-field': ['upcase', ['coalesce', ['get', 'name:en'], ['get', 'name']]],
          'text-font': ['Noto Sans Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 4, 14.5, 7, 20],
          'text-letter-spacing': 0.24,
          'text-max-width': 8,
        },
        paint: {
          'text-color': '#4B3620',
          'text-halo-color': 'rgba(238, 224, 195, 0.88)',
          'text-halo-width': 1.8,
          'text-opacity': 0.78,
        },
      },

      // 15. PROGRESSIVE ETHIOPIAN CITIES, TOWNS & VILLAGES (EMERGING NATURALLY AS YOU ZOOM IN)
      {
        id: 'place-cities',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        minzoom: 6.05,
        filter: ['==', 'class', 'city'],
        layout: {
          'text-field': ['upcase', ['coalesce', ['get', 'name:en'], ['get', 'name']]],
          'text-font': ['Noto Sans Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 5, 12, 8, 14, 12, 16],
          'text-letter-spacing': 0.14,
          'text-offset': [0, 0.95],
          'text-anchor': 'top',
          'text-padding': 8,
        },
        paint: {
          'text-color': '#2B190B',
          'text-halo-color': 'rgba(244, 231, 204, 0.92)',
          'text-halo-width': 1.8,
        },
      },
      {
        id: 'place-towns-villages',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        minzoom: 7.8,
        filter: ['in', 'class', 'town', 'village', 'suburb', 'neighbourhood'],
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 7.8, 12, 12, 14],
          'text-letter-spacing': 0.04,
          'text-padding': 6,
        },
        paint: {
          'text-color': '#3E2915',
          'text-halo-color': 'rgba(245, 234, 210, 0.9)',
          'text-halo-width': 1.4,
        },
      },
      // 16. AYMEN'S PINNED EXPEDITION STOP LABELS (ALWAYS CRISP IN VINTAGE INK RIGHT UNDER EACH 3D PIN)
      {
        id: 'expedition-stop-labels',
        type: 'symbol',
        source: 'expedition-stops',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 4.5, 13, 5.5, 15.5, 11, 17],
          'text-letter-spacing': 0.045,
          'text-offset': ['match', ['get', 'plate'],
            'castle', ['literal', [-0.95, 0.18]],
            'lake', ['literal', [-1.9, 0.58]],
            'church', ['literal', [1.12, 0.68]],
            ['literal', [0, 0.68]]],
          'text-anchor': ['match', ['get', 'plate'], 'castle', 'right', 'top'],
          'text-padding': 12,
          'text-allow-overlap': true,
        },
        paint: {
          'text-color': '#231308',
          'text-halo-color': '#FFF0CE',
          'text-halo-width': 2.5,
        },
      },
    ],
  };
}
