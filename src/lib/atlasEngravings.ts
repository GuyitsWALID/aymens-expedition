import type { Map as AtlasMap } from 'maplibre-gl';

// Small ink plates drawn in a shared 120 × 72 frame. The hatching and
// translucent washes let relief and paper show through at overview scale.
const plates = {
  ridge: `
    <path fill="#e6c894" d="M2 57l17-12 10-15 7 5L54 9l11 15 4 1 9 11 7-13 11 16 7 4 14 14-27-5-15 5-30-5-25 6z"/>
    <path fill="#957047" opacity=".68" d="M54 9l-1 20-9 7-6 13-22 9 15-12 6-13zM85 24l2 14-5 6-5 10-9 3 9-20zM29 30l-3 13-22 13z"/>
    <path d="M7 62l19-5 9-7 13-4 6-11 8 8 5 1 10 10m-36-8 6-10 6-6 2-14 6 12 11 9m-7-11 5 7 5 2m-42 8 6-9 6-3 4-7m-30 25 8-9 3-6 2 5m57-5 4 8 10 5m-23-4 6-7 2-7m-19 23 11-5m-27 5 12 4 12 6m-30-1 12-2m28-8 6-4 7 5 7 2M5 66l25-5"/>
    <path stroke-width="1.1" d="M53 15l-9 14m9-7-16 20m15-14L38 46m10-10-8 11m-8-8-9 12m14-10-10 11m23-10-9 10m12-8-8 8m39-19-9 13m9-9-9 14m11-11-6 10m-10 8 9 3m-37-6-10 4"/>`,
  dunes: `
    <path fill="#eaca91" d="M3 50q19-4 33-17 7-7 19 0l10 4q9 4 19 0l8-4q11 6 23 10l-16 3-32 4-26 3z"/>
    <path fill="#b18450" d="M9 49q20-5 31-17l6-2q-6 4-5 8l10 6-18-2zm54-5q13 0 29-11l-6 8 5 2Z"/>
    <path d="M11 56q20-4 28-2t28-1l19-5q13-4 28-2m-58 14 28-3m-9-32a12 12 0 00-24-2M63 5v-4m-13 9-4-5m-1 15-7-1m40-7 4-5m0 14 7-1"/>
    <path stroke-width="1.2" d="M53 23h19m-17-4h17m-14-4h11M42 33 28 44m13-7-7 6m10-4-5 4m5 7 16-1m38 2h8M21 59h13"/>`,
  acacia: `
    <path fill="#684526" d="M44 60q12-5 9-22l-19-9-11-7 15 6 12 3-7-10 13 11 5 4 17-10-2-7 4 6 19-7-21 12-15 9-5 13 12 9-15-2z"/>
    <path fill="#b19157" d="M6 24q1-8 10-8 0-4 9-4 5-7 16-5 11-5 23 0 7-3 14 1 12-1 14 4 14-2 15 4 7 1 8 6l-26 1-12-3-14 2-11-4-8 4-9-2-12 5z"/>
    <path d="m3 61 20-2 10 2 20-2m6 2 18-1 9-3 28 3M20 66l32-2m19 1 31-2M21 58l-4-7 7 5 5-10 1 11m49 1 2-7 2 5 7-6"/>
    <path stroke-width="1.4" d="m12 22 8-5-2 6 10-8-3 7 11-9-2 5 10-6-4 7 12-9-4 7 11-7-5 7 13-6-9 8 15-6-6 6 12-6-4 5 8-4 6 4 7-2-3 5 9-4-2 4 6-3"/>`,
  dhow: `
    <path d="M7 63q14-4 22-1t23 0 23 0 31 0m-93 5 20-1m15 3 23-2m14-2 19 1M56 55 49 5m24 49 2-34M26 4l50 36M67 12l31 28"/>
    <path fill="#f8e3b3" d="M26 5Q48 29 33 44L77 39ZM68 13Q86 32 78 43l22-1ZM24 18 7 50l25-7q2-10-8-25Z"/>
    <path fill="#815332" d="M10 49q32 10 91-3l10-5-18 17q-28 6-62 2Z"/>
    <path stroke="#f4d49e" d="M25 54q28 6 68-2"/>
    <path stroke-width="1.2" d="M36 15q11 17 2 27m4-23q12 16 5 22m4-15 5 14m-33-9-9 15m12-11-6 10m56-22q9 8 7 18m4-10 4 10m-31 5 13 1M2 59l13-1m80 1 23-3"/>`,
  castle: `
    <path fill="#d8b682" d="M7 61V33h4v-5h4v5h7v-6h5v6h5V18h7V9h5v5h6V9h5v6h6V9h6v7h6v21h32v25Z"/>
    <path fill="#ab7a47" d="M54 17h19v44H54zM8 36h22v24H8z"/>
    <path fill="#f1d49c" d="M23 61V29q9-17 18 0v32ZM71 61V24q10-17 19 0v37ZM93 61V37q9-15 17 0v24Z"/>
    <path d="M3 62h112M20 32h23m25-5h24m-1 14h21M29 38v6m6-6v6m41-11v6m8-6v6m16 4v5M44 19h23m-20 6v6m6-6v6m9-6v6M14 44v4m5-4v4"/>
    <path fill="#5b381e" d="M47 61V49q7-13 14 0v12ZM77 61V49q4-6 7 0v12Zm-47 0V51q3-5 5 0v10z"/>
    <path stroke-width="1" d="M9 40h12M9 52h12m15 1 4-4m-4 8 4-4m-4 8 4-4m24-6 6-7m-6 12 6-8m-6 12 6-7m15 0 4-6m-4 11 4-6m13 5 7-8m-7 11 7-7M12 66h71"/>`,
  church: `
    <path fill="#ce9969" d="M15 25l30-5V11l29-4 18 7-1 9 15 6v26l-39 9-51-11Z"/>
    <path fill="#a4673c" d="M67 38l39-9v26l-39 9Z"/>
    <path fill="#f3d197" d="M15 25l29-5-13-5 30-6 14 5 13-2 15 6-15 4 18 7-39 9-17-7-17 2Z"/>
    <path d="M22 30v22m12-18v22m15-24v27m8-24v25m18-23v23m21-28v24M37 24l20-4-9-4 10-2 10 4 16-3 6 3-16 4 12 5-14 3-10-5-16 3ZM5 56l60 11 48-10"/>
    <path fill="#58351d" d="M38 55V42l7 1v14Zm43 4V46l9-2v13Z"/>
    <path stroke-width="3.5" d="M28 38v4m14-6v3m20 3v5m9-6v4m14-8v4m16-6v4"/>`,
  gate: `
    <path fill="#e3bc84" d="M4 60V34l23-6V17h7v5h7v-5h8v5h6v-5h9v5h7v-5h7v5h7v-5h6v12l25 5v26Z"/>
    <path fill="#80522f" d="M42 60V45q0-10 17-17 17 7 17 17v15Z"/>
    <path fill="#f6deaa" d="M19 60V25l9-14 9 14v35zm64 0V25l9-14 9 14v35Z"/>
    <path d="M1 61h117M17 28h22m41 0h24M28 35v12m64-12v12M4 39l14-4m84 0 14 4M6 54h10m89 0h9M36 60V45q0-11 23-21 22 10 22 21v15M20 65h77"/>
    <path stroke-width="1" d="M31 39l5-6m-5 12 5-7m-5 12 5-7m-5 12 5-7m-5 11 5-6m59-13 5-6m-5 12 5-7m-5 12 5-7m-5 12 5-7m-5 11 5-6"/>`,
};

// These are decorative illustrations. Waypoints and their labels are a separate GPS layer.
const locations: [keyof typeof plates, number, number, number][] = [
  ['dhow', 47.6, 12.25, 1.05], ['dhow', 50.8, 5.4, .86],
  ['ridge', 39.77, 7.45, 1.18], ['ridge', 35.35, 8.9, .82],
  ['acacia', 36.33, 6.05, .86], ['acacia', 42.6, 5.75, .96],
  ['dunes', 44.2, 7.97, .9], ['ridge', 38.4, 13.88, .84],
  ['dunes', 32.24, 13.25, 1.06], ['ridge', 45.7, 9.99, 1.04],
];

export function addEngravings(map: AtlasMap) {
  let disposed = false;
  for (const [name, paths] of Object.entries(plates)) {
    const image = new Image();
    image.onload = () => {
      if (!disposed) map.addImage(name, image, { pixelRatio: 3 });
    };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="144" viewBox="0 0 120 72">
      <g stroke="#543017" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round" fill="none">${paths}</g>
    </svg>`;
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  map.addSource('atlas-illustrations', {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: locations.map(([plate, lon, lat, size]) => ({
        type: 'Feature', properties: { plate, size },
        geometry: { type: 'Point', coordinates: [lon, lat] },
      })),
    },
  });
  map.addLayer({
    id: 'ink-illustrations', type: 'symbol', source: 'atlas-illustrations',
    maxzoom: 7.5,
    layout: {
      'icon-image': ['get', 'plate'],
      'icon-size': ['interpolate', ['linear'], ['zoom'], 4, ['*', 0.52, ['get', 'size']], 6, ['get', 'size']],
      'icon-padding': 1,
    },
    paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], 4, 0.68, 6, 0.76, 7.5, 0] },
  }, 'expedition-region-labels');
  map.addLayer({
    id: 'ink-landmarks', type: 'symbol', source: 'expedition-stops',
    filter: ['in', 'plate', 'castle', 'gate', 'church'],
    maxzoom: 8,
    layout: {
      'icon-image': ['get', 'plate'],
      'icon-anchor': 'bottom',
      'icon-offset': ['match', ['get', 'plate'], 'castle', ['literal', [-84, -10]], ['literal', [82, -5]]],
      'icon-size': ['interpolate', ['linear'], ['zoom'], 4, 0.38, 5.45, 0.66, 7, 0.85],
      'icon-allow-overlap': true,
    },
    paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], 4, 0.9, 7, 0.95, 8, 0] },
  }, 'expedition-stop-labels');
  return () => { disposed = true; };
}
