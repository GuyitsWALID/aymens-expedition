'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import * as maplibregl from '../lib/maplibre';
import type { GeoJSONSource, Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl';
import type { Destination } from '../types/atlas';
import {
  buildExpeditionTrailGeoJson,
  buildStopLabelsGeoJson,
  ETHIOPIA_DEFAULT_CENTER,
  getDestinationLatLon,
} from '../data/ethiopiaGeo';
import { buildNaturalMapStyle } from '../data/naturalMapStyle';
import { Pushpin3D } from './Pushpin3D';

interface AdminMapPickerProps {
  destinations: Destination[];
  selectedId: string;
  selectedName: string;
  onPickLocation: (lat: number, lon: number) => void;
}

/**
 * Real interactive zoomable MapLibre GL Ethiopia picker inside private `/admin` Studio.
 * Zoom right into any town, valley, or mountain pass and click to drop a 3D pushpin at exact GPS.
 */
export function AdminMapPicker({
  destinations,
  selectedId,
  selectedName,
  onPickLocation,
}: AdminMapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const pinRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const destRef = useRef(destinations);
  destRef.current = destinations;
  const onPickRef = useRef(onPickLocation);
  onPickRef.current = onPickLocation;

  const [ready, setReady] = useState(false);

  const syncPins = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    for (const dest of destRef.current) {
      const el = pinRefs.current[dest.id];
      if (!el) continue;
      const { lat, lon } = getDestinationLatLon(dest);
      const pt = map.project([lon, lat]);
      el.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0)`;
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = new maplibregl.Map({
      container,
      style: buildNaturalMapStyle(destRef.current, -1),
      center: ETHIOPIA_DEFAULT_CENTER,
      zoom: 4.9,
      minZoom: 3.5,
      maxZoom: 16,
      attributionControl: { compact: true },
      canvasContextAttributes: {
        antialias: true,
        preserveDrawingBuffer: true,
      },
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    mapRef.current = map;
    syncPins();
    setReady(true);

    map.on('style.load', () => {
      setReady(true);
      syncPins();
    });
    map.on('load', () => {
      setReady(true);
      syncPins();
    });
    map.on('move', syncPins);
    map.on('zoom', syncPins);
    map.on('resize', syncPins);

    map.on('click', (e: MapMouseEvent) => {
      onPickRef.current(Number(e.lngLat.lat.toFixed(4)), Number(e.lngLat.lng.toFixed(4)));
    });

    return () => {
      map.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, [syncPins]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const src = map.getSource('expedition-trail') as GeoJSONSource | undefined;
    if (src) {
      src.setData(buildExpeditionTrailGeoJson(destinations, -1));
    }
    const stops = map.getSource('expedition-stops') as GeoJSONSource | undefined;
    stops?.setData(buildStopLabelsGeoJson(destinations));
    syncPins();
  }, [destinations, ready, syncPins]);

  return (
    <div className="relative mt-2 aspect-[16/10] w-full cursor-crosshair overflow-hidden rounded-xl border border-[#103b32]/25 bg-[#244739] shadow-inner">
      <div ref={containerRef} className="h-full w-full" />

      {/* Live projected 3D pushpins */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {destinations.map((dest) => {
          const isCurrent = dest.id === selectedId;
          return (
            <div
              key={dest.id}
              ref={(el) => {
                pinRefs.current[dest.id] = el;
              }}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                opacity: ready ? (isCurrent ? 1 : 0.72) : 0,
              }}
              className={isCurrent ? 'z-30' : 'z-10'}
            >
              <Pushpin3D
                tone={isCurrent ? 'brass' : 'crimson'}
                isElevated={isCurrent}
                showTourHalo={isCurrent}
                scale={isCurrent ? 0.76 : 0.58}
              />
            </div>
          );
        })}
      </div>

      <div className="pointer-events-none absolute left-2 top-2 z-30 w-fit rounded-md border border-white/20 bg-[#103B32]/85 px-2.5 py-1 font-mono text-[9.5px] text-[#F4F7F2] backdrop-blur-sm">
        Scroll to zoom · Click anywhere to pin &ldquo;{selectedName}&rdquo;
      </div>
    </div>
  );
}
