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

interface AdminMapPickerProps {
  destinations: Destination[];
  selectedId: string;
  selectedName: string;
  onPickLocation: (lat: number, lon: number) => void;
}

/**
 * Interactive zoomable MapLibre GL Ethiopia picker inside `/admin` Studio.
 * Zoom right into any town, crater, or mountain pass and tap/click to move the active pin.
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
      zoom: 4.35,
      minZoom: 3.5,
      maxZoom: 16,
      attributionControl: false,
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
    <div className="relative mt-2 aspect-[4/3] w-full cursor-crosshair overflow-hidden rounded-2xl border border-[#103B32]/15 bg-[#244739] shadow-sm sm:aspect-[16/10]">
      <div ref={containerRef} className="h-full w-full" />

      {/* Clean natural-theme projected pins */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {destinations.map((dest) => {
          const isCurrent = dest.id === selectedId;
          const cover =
            dest.photos.find((p) => p.id === dest.hoverPhotoId)?.url ?? dest.photos[0]?.url;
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
                opacity: ready ? 1 : 0,
              }}
              className={isCurrent ? 'z-30' : 'z-10'}
            >
              <div
                style={{ transform: 'translate(-50%, -100%)' }}
                className={`relative flex items-center justify-center rounded-full border-2 transition-all ${
                  isCurrent
                    ? 'h-9 w-9 border-[#FFBD54] bg-[#103B32] shadow-[0_6px_18px_rgba(6,24,19,0.5),0_0_0_4px_rgba(255,189,84,0.42)]'
                    : 'h-6 w-6 border-white/90 bg-[#103B32]/90 opacity-80 shadow-md'
                }`}
              >
                {cover ? (
                  <img
                    src={cover}
                    alt=""
                    className="h-full w-full rounded-full object-cover"
                    draggable={false}
                  />
                ) : (
                  <span className="font-mono text-[9px] font-bold text-white">{dest.order}</span>
                )}
                <span
                  className={`absolute -bottom-[5px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b-2 border-r-2 ${
                    isCurrent
                      ? 'border-[#FFBD54] bg-[#FFBD54]'
                      : 'border-white/90 bg-white/90'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Kept clear of the top-right zoom controls on narrow mobile screens */}
      <div className="pointer-events-none absolute left-2.5 top-2.5 right-12 z-30 w-fit max-w-[calc(100%-3.75rem)] truncate rounded-full border border-white/20 bg-[#0A241D]/78 px-3 py-1 text-[11px] font-medium text-[#F4F7F2] backdrop-blur-md">
        Tap map to move <span className="font-semibold text-[#FFBD54]">{selectedName}</span>
      </div>

      <div className="pointer-events-none absolute bottom-1.5 right-2 z-20 rounded-md bg-[#0A241D]/62 px-2 py-0.5 text-[9.5px] font-medium text-white/85 backdrop-blur-sm">
        NASA Blue Marble · OpenFreeMap · © OSM · AWS
      </div>
    </div>
  );
}
