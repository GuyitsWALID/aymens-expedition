import type { StyleSpecification } from 'maplibre-gl';
import type { Destination } from '../types/atlas';
import {
  buildExpeditionTrailGeoJson,
  buildStopLabelsGeoJson,
  EXPEDITION_REGION_LABELS_GEOJSON,
} from './ethiopiaGeo';

// Shared by the interactive atlas and the Studio location picker.
export function buildNaturalMapStyle(
  destinations: Destination[],
  activeOrderIndex = -1
): StyleSpecification {
  const trailGeoJson = buildExpeditionTrailGeoJson(destinations, activeOrderIndex);
  const stopLabelsGeoJson = buildStopLabelsGeoJson(destinations);

  return {
    version: 8,
    name: "Aymen's Expedition — Ethiopia in natural color",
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
      'blue-marble': {
        type: 'raster',
        tiles: ['https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_NextGeneration/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'],
        tileSize: 512,
        maxzoom: 8,
        attribution: 'NASA Earth Observatory / Blue Marble',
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
      // Use natural surface color at country scale. Transition to vector
      // land cover and streets as we pass the resolution of the satellite mosaic.
      { id: 'land', type: 'background', paint: { 'background-color': '#d5d9b8' } },
      {
        id: 'vegetation',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        paint: {
          'fill-color': ['match', ['get', 'class'],
            ['wood', 'forest'], '#629566',
            ['grass', 'farmland', 'shrub'], '#a8c88c',
            ['sand', 'desert'], '#e6c799',
            'rock', '#b5ad99',
            '#b6cb9c'],
          'fill-opacity': 0.8,
        },
      },
      {
        id: 'satellite',
        type: 'raster',
        source: 'blue-marble',
        maxzoom: 12,
        paint: {
          'raster-saturation': 0.09,
          'raster-brightness-min': 0.08,
          'raster-opacity': ['interpolate', ['linear'], ['zoom'], 7, 0.96, 9, 0.77, 12, 0],
          'raster-fade-duration': 180,
        },
      },
      {
        id: 'terrain-shading',
        type: 'hillshade',
        source: 'terrarium-dem',
        paint: {
          'hillshade-illumination-direction': 315,
          'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], 4, 0.63, 8, 0.74, 12, 0.48],
          'hillshade-shadow-color': '#0b2825',
          'hillshade-highlight-color': '#fffde7',
          'hillshade-accent-color': '#465039',
        },
      },
      {
        id: 'water',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'fill-color': ['match', ['get', 'class'], 'ocean', '#176587', '#3188a1'],
          'fill-opacity': 0.8,
        },
      },
      {
        id: 'shoreline',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'line-color': '#80e2dd',
          'line-blur': 3,
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 2, 8, 5],
          'line-opacity': 0.65,
        },
      },

      {
        id: 'waterway-major',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'waterway',
        filter: ['in', 'class', 'river', 'canal'],
        paint: {
          'line-color': '#62b7d1',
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
          'line-color': '#3384a5',
          'line-width': 0.75,
          'line-opacity': 0.55,
        },
      },

      {
        id: 'roads-minor-tracks',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 9.5,
        filter: ['in', 'class', 'minor', 'service', 'track', 'path'],
        paint: {
          'line-color': '#887860',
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
          'line-color': '#eeeecc',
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
          'line-color': '#ffefc7',
          'line-width': ['interpolate', ['linear'], ['zoom'], 6.2, 0.9, 10, 1.9, 14, 3.2],
          'line-opacity': 0.7,
        },
      },

      {
        id: 'urban-buildings',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 13,
        paint: {
          'fill-color': '#efebe1',
          'fill-outline-color': '#8e9784',
          'fill-opacity': 0.52,
        },
      },

      {
        id: 'boundary-admin-sub',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'boundary',
        minzoom: 6,
        filter: ['all', ['==', 'admin_level', 4], ['!=', 'maritime', 1]],
        paint: {
          'line-color': '#fdfff0',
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
          'line-color': '#15342b',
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
          'line-color': '#faffec',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1.15, 8, 1.8],
          'line-opacity': 0.86,
        },
      },

      {
        id: 'expedition-trail-shadow',
        type: 'line',
        source: 'expedition-trail',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#0a1c19',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 5.1, 9, 6.5],
          'line-opacity': 0.48,
          'line-blur': 2,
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
          'line-color': '#ffce63',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 2.6, 8, 3.6],
          'line-dasharray': [2.5, 1.7],
          'line-opacity': 1,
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
          'line-color': '#fffbe6',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 3.15, 8, 4.1],
          'line-opacity': 0.98,
        },
      },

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
          'text-color': '#ffffff',
          'text-halo-color': 'rgba(9, 33, 30, 0.88)',
          'text-halo-width': 1.65,
        },
      },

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
          'text-color': '#ffffff',
          'text-halo-color': 'rgba(9, 33, 30, 0.88)',
          'text-halo-width': 1.65,
          'text-opacity': ['interpolate', ['linear'], ['zoom'], 4.5, 0.85, 8.2, 0.92, 9.2, 0.2],
        },
      },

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
          'text-size': 12,
          'text-letter-spacing': 0.04,
          'text-max-width': 9,
        },
        paint: {
          'text-color': '#ffffff',
          'text-halo-color': 'rgba(9, 33, 30, 0.88)',
          'text-halo-width': 1.65,
        },
      },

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
          'text-color': '#ffffff',
          'text-halo-color': 'rgba(9, 33, 30, 0.88)',
          'text-halo-width': 1.65,
          'text-opacity': 0.78,
        },
      },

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
          'text-color': '#ffffff',
          'text-halo-color': 'rgba(9, 33, 30, 0.88)',
          'text-halo-width': 1.65,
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
          'text-color': '#ffffff',
          'text-halo-color': 'rgba(9, 33, 30, 0.88)',
          'text-halo-width': 1.65,
        },
      },
      {
        id: 'expedition-stop-labels',
        type: 'symbol',
        source: 'expedition-stops',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 4.3, 12.2, 5.4, 14.5, 11, 17],
          'text-letter-spacing': 0.015,
          'text-offset': ['match', ['get', 'position'],
            'north', ['literal', [0, -3.75]],
            'northwest', ['literal', [-1.55, -1.65]],
            'west', ['literal', [-1.85, -0.95]],
            'east', ['literal', [1.85, -1.15]],
            'southwest', ['literal', [-1.2, 0.55]],
            'southeast', ['literal', [0.2, 0.72]],
            ['literal', [0, 0.72]]],
          'text-anchor': ['match', ['get', 'position'],
            'north', 'bottom',
            'northwest', 'bottom-right',
            'west', 'right',
            'east', 'left',
            'southeast', 'top-left',
            'top'],
          'text-padding': 8,
          'text-allow-overlap': true,
        },
        paint: {
          'text-color': '#ffffff',
          'text-halo-color': 'rgba(9, 33, 30, 0.9)',
          'text-halo-width': 2.2,
        },
      },
    ],
  };
}
