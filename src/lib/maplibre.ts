import { setWorkerUrl } from 'maplibre-gl';

// Give Next.js a static asset reference so it bundles the matching worker
// alongside the client code. MapLibre's runtime URL lookup can't see it there.
if (typeof window !== 'undefined') {
  setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).href);
}

export { Map, NavigationControl } from 'maplibre-gl';
