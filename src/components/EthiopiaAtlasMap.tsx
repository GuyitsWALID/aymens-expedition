'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import * as maplibregl from '../lib/maplibre';
import type { GeoJSONSource, Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl';
import {
  ArrowUpRight,
  Compass,
  Minus,
  Mountain,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { Destination } from '../types/atlas';
import {
  buildExpeditionTrailGeoJson,
  buildStopLabelsGeoJson,
  ETHIOPIA_DEFAULT_CENTER,
  ETHIOPIA_DEFAULT_ZOOM_DESKTOP,
  ETHIOPIA_DEFAULT_ZOOM_MOBILE,
  formatLatLon,
  getDestinationLatLon,
} from '../data/ethiopiaGeo';
import { buildVintageExpeditionMapStyle } from '../data/vintageMapStyle';
import { addEngravings } from '../lib/atlasEngravings';
import type { PinOrigin } from './PinFlight';
import { AtlasImage } from './AtlasImage';
import { Pushpin3D } from './Pushpin3D';
import { VintageCompassRose } from './VintageCompassRose';

interface EthiopiaAtlasMapProps {
  destinations: Destination[];
  zoomingDestination: Destination | null;
  highlightTours: boolean;
  onToggleHighlightTours: () => void;
  onSelectDestination: (destination: Destination, pin: PinOrigin) => void;
  onOpenTrips: () => void;
  isOverlayOpen: boolean;
}

interface ProjectedPin {
  x: number;
  y: number;
  visible: boolean;
}

// Reserve space above the northernmost pin for the two-row phone header.
function overview(container: HTMLElement, desktop: boolean) {
  const height = container.clientHeight;
  const north = desktop ? 9.85 : height < 540 ? 11.4 : 10.65;
  const available = Math.max(65, height / 2 - (desktop ? 82 : 154));
  const fitHeight = Math.log2(available / ((14.25 - north) * 1.46));
  const fitWidth = Math.log2(container.clientWidth / 14.4);
  const targetZoom = desktop ? ETHIOPIA_DEFAULT_ZOOM_DESKTOP : ETHIOPIA_DEFAULT_ZOOM_MOBILE;
  return {
    center: [ETHIOPIA_DEFAULT_CENTER[0], north] as [number, number],
    zoom: Math.min(targetZoom, fitHeight, fitWidth),
  };
}

function getHoverPhoto(dest: Destination) {
  return dest.photos.find((p) => p.id === dest.hoverPhotoId) ?? dest.photos[0];
}

export function EthiopiaAtlasMap({
  destinations,
  zoomingDestination,
  highlightTours,
  onToggleHighlightTours,
  onSelectDestination,
  onOpenTrips,
  isOverlayOpen,
}: EthiopiaAtlasMapProps) {
  const ordered = useMemo(
    () => [...destinations].sort((a, b) => a.order - b.order),
    [destinations]
  );

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const pinElemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const hoverCardElemRef = useRef<HTMLDivElement | null>(null);
  const orderedRef = useRef<Destination[]>(ordered);
  orderedRef.current = ordered;

  const [mapReady, setMapReady] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileActiveId, setMobileActiveId] = useState<string>(ordered[0]?.id ?? '');
  const lastMobileId = useRef(mobileActiveId);
  const [isAutoTouring, setIsAutoTouring] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [is3DMode, setIs3DMode] = useState(false);
  const [bearing, setBearing] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(ETHIOPIA_DEFAULT_ZOOM_DESKTOP);
  const [cursorCoords, setCursorCoords] = useState<string>('9.03°N, 38.75°E');
  const [isDesktop, setIsDesktop] = useState(true);
  const [activeCardPos, setActiveCardPos] = useState<ProjectedPin | null>(null);
  const [viewportSize, setViewportSize] = useState({ w: 1280, h: 800 });

  const mobileStripRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hoverCloseTimerRef = useRef<number | null>(null);
  const activePreviewIdRef = useRef<string | null>(null);

  const openHoverCard = (id: string) => {
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setIsAutoTouring(false);
    setHoveredId(id);
  };

  const scheduleCloseHoverCard = (id: string) => {
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
    }
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setHoveredId((prev) => (prev === id ? null : prev));
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (hoverCloseTimerRef.current) window.clearTimeout(hoverCloseTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      setIsDesktop(window.innerWidth >= 768);
      setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (ordered.length > 0 && !ordered.some((d) => d.id === mobileActiveId)) {
      setMobileActiveId(ordered[0].id);
    }
  }, [ordered, mobileActiveId]);

  useEffect(() => {
    if (isOverlayOpen || zoomingDestination) {
      setIsAutoTouring(false);
    }
  }, [isOverlayOpen, zoomingDestination]);

  const tourDest = isAutoTouring ? ordered[tourIndex % Math.max(ordered.length, 1)] : null;
  const activePreviewDest = useMemo(() => {
    if (zoomingDestination) return null;
    if (isDesktop) {
      if (hoveredId) return ordered.find((d) => d.id === hoveredId) ?? null;
      if (tourDest) return tourDest;
      return null;
    }
    return ordered.find((d) => d.id === mobileActiveId) ?? ordered[0] ?? null;
  }, [zoomingDestination, isDesktop, hoveredId, tourDest, ordered, mobileActiveId]);

  activePreviewIdRef.current = activePreviewDest?.id ?? null;

  const activeOrderIndex = useMemo(() => {
    const focus = zoomingDestination ?? activePreviewDest;
    if (!focus) return -1;
    return ordered.findIndex((d) => d.id === focus.id);
  }, [zoomingDestination, activePreviewDest, ordered]);

  // Direct 60fps DOM projection sync — keeps every 3D pushpin welded to its real GPS coordinates
  const syncProjectedPins = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const container = map.getContainer();
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const list = orderedRef.current;

    for (const dest of list) {
      const el = pinElemRefs.current[dest.id];
      if (!el) continue;
      const { lat, lon } = getDestinationLatLon(dest);
      const pt = map.project([lon, lat]);
      const inBounds = pt.x > -80 && pt.x < cw + 80 && pt.y > -80 && pt.y < ch + 80;
      el.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0)`;
      el.style.opacity = inBounds ? '1' : '0';
      el.style.pointerEvents = inBounds ? 'auto' : 'none';

      if (activePreviewIdRef.current === dest.id && hoverCardElemRef.current) {
        hoverCardElemRef.current.style.left = `${pt.x.toFixed(1)}px`;
        hoverCardElemRef.current.style.top = `${pt.y.toFixed(1)}px`;
      }
    }
  }, []);

  // Initialize real WebGL MapLibre GL Ethiopia Expedition Atlas
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const desktopNow = window.innerWidth >= 768;

    const map = new maplibregl.Map({
      container,
      style: buildVintageExpeditionMapStyle(orderedRef.current, -1),
      ...overview(container, desktopNow),
      minZoom: 3.4,
      maxZoom: 16.5,
      pitch: 0,
      bearing: 0,
      maxPitch: 60,
      attributionControl: false,
      dragRotate: true,
      pitchWithRotate: true,
      canvasContextAttributes: {
        antialias: true,
        preserveDrawingBuffer: true,
      },
    });

    mapRef.current = map;

    const handleFrame = () => {
      syncProjectedPins();
      setBearing(map.getBearing());
      setZoomLevel(map.getZoom());
    };

    let removeEngravings: (() => void) | undefined;
    map.once('style.load', () => {
      removeEngravings = addEngravings(map);
    });
    map.on('load', () => {
      setMapReady(true);
      syncProjectedPins();
    });
    map.on('move', handleFrame);
    map.on('zoom', handleFrame);
    map.on('rotate', handleFrame);
    map.on('pitch', handleFrame);
    map.on('resize', () => {
      if (map.getZoom() < 6 && !map.getPitch() && Math.abs(map.getCenter().lng - ETHIOPIA_DEFAULT_CENTER[0]) < 0.01) {
        map.jumpTo(overview(container, window.innerWidth >= 768));
      }
      handleFrame();
    });

    map.on('mousemove', (e: MapMouseEvent) => {
      setCursorCoords(formatLatLon(e.lngLat.lat, e.lngLat.lng));
    });

    return () => {
      removeEngravings?.();
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [syncProjectedPins]);

  // Update active card screen coordinate when hovered/tour destination changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activePreviewDest) {
      setActiveCardPos(null);
      return;
    }
    const { lat, lon } = getDestinationLatLon(activePreviewDest);
    const pt = map.project([lon, lat]);
    setActiveCardPos({ x: pt.x, y: pt.y, visible: true });
    syncProjectedPins();
  }, [activePreviewDest, syncProjectedPins, mapReady]);

  // Sync live crimson GeoJSON expedition trail & stop labels whenever stops change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const trailSrc = map.getSource('expedition-trail') as GeoJSONSource | undefined;
    if (trailSrc) {
      trailSrc.setData(buildExpeditionTrailGeoJson(ordered, activeOrderIndex));
    }
    const stopsSrc = map.getSource('expedition-stops') as GeoJSONSource | undefined;
    if (stopsSrc) {
      stopsSrc.setData(buildStopLabelsGeoJson(ordered));
    }
    syncProjectedPins();
  }, [ordered, activeOrderIndex, mapReady, syncProjectedPins]);

  // Keep the underlying map in the visitor's chosen view during a story.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (!is3DMode && !map.getTerrain()) return;
    if (is3DMode && !map.getSource('terrain-mesh')) {
      // The mesh and hillshade need independent tile caches at different pitches.
      const dem = map.getStyle().sources['terrarium-dem'];
      map.addSource('terrain-mesh', dem);
    }
    map.setTerrain(is3DMode ? { source: 'terrain-mesh', exaggeration: 1.55 } : null);
    map.easeTo({
      pitch: is3DMode ? (isDesktop ? 48 : 38) : 0,
      bearing: is3DMode ? -7 : 0,
      duration: 800,
    });
  }, [is3DMode, mapReady, isDesktop]);

  // Live "Follow Trail" cinematic camera flight from stop to stop across Ethiopia
  useEffect(() => {
    if (!isAutoTouring || ordered.length === 0) return;
    const active = ordered[tourIndex % ordered.length];
    if (active) {
      setMobileActiveId(active.id);
      const map = mapRef.current;
      if (map && mapReady) {
        const { lat, lon } = getDestinationLatLon(active);
        map.flyTo({
          center: [lon, lat],
          zoom: isDesktop ? 6.9 : 6.1,
          pitch: is3DMode ? 45 : 22,
          bearing: tourIndex % 2 === 0 ? -8 : 8,
          duration: 1450,
        });
      }
      if (!isDesktop && cardRefs.current[active.id]) {
        cardRefs.current[active.id]?.scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }
    }

    const timer = window.setInterval(() => {
      setTourIndex((prev) => (prev + 1) % ordered.length);
    }, 3900);
    return () => window.clearInterval(timer);
  }, [isAutoTouring, tourIndex, ordered, isDesktop, mapReady, is3DMode]);

  // Mobile swipe focuses map gently onto the swiped destination
  useEffect(() => {
    // Keep the Ethiopia overview on initial load until a different stop is selected.
    if (!mapReady || lastMobileId.current === mobileActiveId) return;
    lastMobileId.current = mobileActiveId;
    if (isDesktop || zoomingDestination || isAutoTouring) return;
    const map = mapRef.current;
    const dest = ordered.find((d) => d.id === mobileActiveId);
    if (!map || !dest) return;
    const { lat, lon } = getDestinationLatLon(dest);
    map.easeTo({
      center: [lon, lat],
      zoom: Math.max(map.getZoom(), 5.35),
      duration: 650,
    });
  }, [mobileActiveId, isDesktop, mapReady, zoomingDestination, isAutoTouring, ordered]);

  const handleToggleAutoTour = () => {
    if (isAutoTouring) {
      setIsAutoTouring(false);
    } else {
      setHoveredId(null);
      setTourIndex(0);
      setIsAutoTouring(true);
    }
  };

  const handleResetView = () => {
    setIsAutoTouring(false);
    setIs3DMode(false);
    mapRef.current?.flyTo({
      ...overview(mapRef.current.getContainer(), isDesktop),
      pitch: 0,
      bearing: 0,
      duration: 850,
    });
  };

  const handlePinClick = (dest: Destination) => {
    const map = mapRef.current;
    if (!map) return;
    map.stop();
    setIsAutoTouring(false);
    setHoveredId(null);
    const { lat, lon } = getDestinationLatLon(dest);
    const pt = map.project([lon, lat]);
    const bounds = map.getContainer().getBoundingClientRect();
    const inView = pt.x >= 0 && pt.x <= bounds.width && pt.y >= 0 && pt.y <= bounds.height;
    onSelectDestination(dest, {
      x: bounds.left + (inView ? pt.x : bounds.width / 2),
      y: bounds.top + (inView ? pt.y : bounds.height / 2),
    });
  };

  const handleMobileStripScroll = () => {
    const strip = mobileStripRef.current;
    if (!strip || isDesktop) return;
    const stripCenter = strip.scrollLeft + strip.clientWidth / 2;
    let closestId = mobileActiveId;
    let closestDist = Infinity;
    for (const dest of ordered) {
      const el = cardRefs.current[dest.id];
      if (!el) continue;
      const elCenter = el.offsetLeft + el.clientWidth / 2;
      const dist = Math.abs(elCenter - stripCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestId = dest.id;
      }
    }
    if (closestId !== mobileActiveId) {
      setMobileActiveId(closestId);
    }
  };

  const cardPlacement = useMemo(() => {
    if (!activeCardPos) return { flipLeft: false, flipUp: false, tilt: -2 };
    const flipLeft = activeCardPos.x > viewportSize.w * 0.56;
    const flipUp = activeCardPos.y > viewportSize.h * 0.58;
    return { flipLeft, flipUp, tilt: flipLeft ? 1.8 : -2.1 };
  }, [activeCardPos, viewportSize]);

  return (
    <main className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#EAE0C8] select-none">
      {/* LIVE 60FPS INTERACTIVE WEBGL ETHIOPIA MAP STAGE */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* MapLibre GL WebGL Canvas */}
        <div ref={mapContainerRef} className="h-full w-full" />

        <div aria-hidden="true" className="atlas-paper pointer-events-none absolute inset-0 z-10" />
        <div aria-hidden="true" className="atlas-crease pointer-events-none absolute inset-0 z-10" />

        {/* LIVE PROJECTED 3D OLD-SCHOOL MAP PUSHPINS (WELDED TO TRUE GPS COORDINATES AT 60FPS) */}
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {ordered.map((dest) => {
            const isHovered = isDesktop && hoveredId === dest.id;
            const isTourFocus = isAutoTouring && tourDest?.id === dest.id;
            const isMobileFocus = !isDesktop && mobileActiveId === dest.id;
            const isZooming = zoomingDestination?.id === dest.id;
            const isElevated = isHovered || isTourFocus || isMobileFocus || isZooming;
            const isTourLit = highlightTours && dest.featuredInTours;

            return (
              <div
                key={dest.id}
                ref={(el) => {
                  pinElemRefs.current[dest.id] = el;
                }}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  opacity: mapReady ? 1 : 0,
                  willChange: 'transform',
                }}
                className={isElevated ? 'z-40' : 'z-20'}
              >
                <motion.button
                  type="button"
                  onMouseEnter={() => isDesktop && openHoverCard(dest.id)}
                  onMouseLeave={() => isDesktop && scheduleCloseHoverCard(dest.id)}
                  onFocus={() => isDesktop && openHoverCard(dest.id)}
                  onBlur={() => isDesktop && scheduleCloseHoverCard(dest.id)}
                  onClick={() => handlePinClick(dest)}
                  whileTap={{ scale: 0.94, y: 2 }}
                  aria-label={`Explore ${dest.title} — ${dest.hoverHook}`}
                  className="absolute -left-3 -top-10 h-11 w-11 cursor-pointer rounded-full md:-top-14 md:h-[60px] md:w-14"
                >
                  <div className="pointer-events-none absolute bottom-1 left-3">
                    <Pushpin3D
                      tone={isTourLit ? 'brass' : 'crimson'}
                      isElevated={isElevated}
                      showTourHalo={isTourLit || isTourFocus}
                      scale={isDesktop ? 0.95 : 0.70}
                      ariaLabel={dest.title}
                    />
                  </div>
                </motion.button>
              </div>
            );
          })}

          {/* DESKTOP FLOATING VINTAGE EXPEDITION PHOTO PLATE ON HOVER / FOLLOW TRAIL */}
          <AnimatePresence>
            {isDesktop && activePreviewDest && activeCardPos && !zoomingDestination && (
              <div
                ref={hoverCardElemRef}
                style={{
                  position: 'absolute',
                  left: `${activeCardPos.x}px`,
                  top: `${activeCardPos.y}px`,
                }}
                className="pointer-events-none z-50"
              >
                <VintageFieldPlate
                  key={activePreviewDest.id}
                  destination={activePreviewDest}
                  placement={cardPlacement}
                  highlightTours={highlightTours}
                  onMouseEnter={() => openHoverCard(activePreviewDest.id)}
                  onMouseLeave={() => scheduleCloseHoverCard(activePreviewDest.id)}
                  onOpen={() => handlePinClick(activePreviewDest)}
                />
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* LIVE ROTATING ANTIQUE COMPASS ROSE (TOP-RIGHT BELOW NAV ON DESKTOP) */}
        <div className="pointer-events-none absolute right-6 top-[98px] z-30 hidden md:block">
          <VintageCompassRose
            bearing={bearing}
            onResetNorth={() => {
              setIs3DMode(false);
              mapRef.current?.easeTo({ bearing: 0, pitch: 0, duration: 700 });
            }}
          />
        </div>

        {/* DESKTOP BOTTOM MINIMAL EDITORIAL CARTOGRAPHER TOOLBAR */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 hidden items-center justify-center px-4 md:flex">
          <div className="map-whisper-bar pointer-events-auto flex items-stretch divide-x divide-[#5A3E24]/20 rounded-[3px]">
            <button
              type="button"
              aria-pressed={isAutoTouring}
              onClick={handleToggleAutoTour}
              className={`flex cursor-pointer items-center gap-2 px-4 py-1.5 font-carto text-[15px] font-semibold tracking-[0.02em] transition-colors ${
                isAutoTouring
                  ? 'bg-[#9E2219] text-[#FAF1DF]'
                  : 'text-[#28180C] hover:bg-[#2A1C12]/[0.06]'
              }`}
            >
              {isAutoTouring ? (
                <Pause className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current text-[#9E2219]" />
              )}
              <span>{isAutoTouring ? 'Pause Trail' : 'Follow Trail'}</span>
            </button>

            <button
              type="button"
              aria-pressed={highlightTours}
              onClick={() => {
                onToggleHighlightTours();
                if (!highlightTours) setIsAutoTouring(false);
              }}
              className={`flex cursor-pointer items-center gap-1.5 px-4 py-1.5 font-carto text-[15px] font-semibold tracking-[0.02em] transition-colors ${
                highlightTours
                  ? 'bg-[#8D5B11] text-[#FFF7E2]'
                  : 'text-[#4A331C] hover:bg-[#2A1C12]/[0.06]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{highlightTours ? 'Next Trips On' : 'Next Trips'}</span>
            </button>

            <button
              type="button"
              aria-pressed={is3DMode}
              onClick={() => setIs3DMode((prev) => !prev)}
              className={`flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 font-carto text-[15px] font-semibold tracking-[0.02em] transition-colors ${
                is3DMode
                  ? 'bg-[#2C1D11] text-[#F2CA79]'
                  : 'text-[#4A331C] hover:bg-[#2A1C12]/[0.06]'
              }`}
            >
              <Mountain className="h-3.5 w-3.5" />
              <span>{is3DMode ? '3D Relief On' : '3D Relief'}</span>
            </button>

            <div className="flex items-center gap-1 px-2.5 py-1">
              <button
                type="button"
                onClick={() => mapRef.current?.zoomOut({ duration: 350 })}
                aria-label="Zoom out map"
                className="flex h-6 w-6 cursor-pointer items-center justify-center text-[#3C2816] transition-colors hover:bg-[#2A1C12]/10"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[38px] text-center font-mono text-[12px] font-medium text-[#4A331D]">
                z{zoomLevel.toFixed(1)}
              </span>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomIn({ duration: 350 })}
                aria-label="Zoom in map"
                className="flex h-6 w-6 cursor-pointer items-center justify-center text-[#3C2816] transition-colors hover:bg-[#2A1C12]/10"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                title="Reset to Ethiopia"
                aria-label="Reset map to Ethiopia"
                className="ml-0.5 flex h-6 w-6 cursor-pointer items-center justify-center text-[#9E2219] hover:bg-[#9E2219]/10"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>

            <div className="hidden items-center gap-2 px-3.5 font-mono text-[12px] text-[#5B4229] lg:flex">
              <Compass className="h-3 w-3 text-[#9E2219]" />
              <span>{cursorCoords}</span>
            </div>
          </div>
        </div>

        {/* DISCREET MICRO ATTRIBUTION CREDIT */}
        <div className="pointer-events-auto absolute bottom-0 right-1 z-20 bg-[#fff0cd]/90 px-1 text-[10px] font-medium text-[#453017] md:text-[11px]">
          <a
            href="https://openfreemap.org"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            OpenFreeMap
          </a>{' '}
          ·{' '}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            © OSM
          </a>{' '}
          · AWS Terrain
        </div>
      </div>

      {/* MOBILE BOTTOM SYNCED ARCHIVAL FIELD DECK (< 768px) */}
      <section
        aria-label="Swipe through Ethiopia stops"
        className="archival-sheet relative z-30 shrink-0 border-t border-[#5A3E24]/35 pb-[max(8px,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-12px_34px_rgba(38,22,8,0.18)] md:hidden"
      >
        <div className="mb-2 flex items-center justify-between gap-1 px-2 sm:px-4">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-pressed={isAutoTouring}
              onClick={handleToggleAutoTour}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 border px-2 py-1 font-carto text-[14px] font-semibold ${
                isAutoTouring
                  ? 'border-[#9E2219] bg-[#9E2219] text-[#FAF2E1]'
                  : 'border-[#5A3E24]/35 bg-[#F6E9CE] text-[#2B1B0F]'
              }`}
            >
              {isAutoTouring ? (
                <Pause className="h-3 w-3 fill-current" />
              ) : (
                <Play className="h-3 w-3 fill-current text-[#9E2219]" />
              )}
              {isAutoTouring ? 'Pause' : 'Follow Trail'}
            </button>

            <button
              type="button"
              aria-pressed={is3DMode}
              onClick={() => setIs3DMode((prev) => !prev)}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1 border px-2 py-1 font-carto text-[14px] font-semibold ${
                is3DMode
                  ? 'border-[#2C1D11] bg-[#2C1D11] text-[#F2CA79]'
                  : 'border-[#5A3E24]/35 bg-[#F6E9CE] text-[#2B1B0F]'
              }`}
            >
              <Mountain className="h-3 w-3" />
              3D
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenTrips}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1 border border-[#8D5B11]/60 bg-[#F6E9CE] px-2 py-1 font-carto text-[14px] font-semibold text-[#583109]"
          >
            <Sparkles className="h-3 w-3 text-[#B57614]" />
            Next Trips
          </button>
        </div>

        <div
          ref={mobileStripRef}
          onScroll={handleMobileStripScroll}
          className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1"
        >
          {ordered.map((dest) => {
            const cover = getHoverPhoto(dest);
            const isSelected = mobileActiveId === dest.id;
            return (
              <button
                type="button"
                aria-label={`Open ${dest.title}`}
                key={dest.id}
                ref={(el) => {
                  cardRefs.current[dest.id] = el;
                }}
                onClick={() => handlePinClick(dest)}
                className={`w-[90vw] max-w-[420px] shrink-0 snap-center cursor-pointer border p-2 text-left transition-all ${
                  isSelected
                    ? 'border-[#9E2219]/65 bg-[#FAF2E1] shadow-[0_12px_28px_rgba(40,22,8,0.2)]'
                    : 'border-[#5A3E24]/25 bg-[#F2E3C6]/85 opacity-85'
                }`}
              >
                <div className="flex gap-3">
                  <div className="relative h-28 w-[29%] shrink-0 overflow-hidden border border-[#5A3E24]/25 bg-[#241A12]">
                    <AtlasImage
                      src={cover?.url}
                      alt={dest.title}
                      fallbackBg="#241A12"
                      fallbackAccent="#D98A2B"
                    />
                    <span className="absolute left-1 top-1 bg-[#22150B]/85 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#F6E9CE]">
                      0{dest.order}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                    <div>
                      <p className="truncate font-mono text-[11px] tracking-normal text-[#8E261A]">
                        {dest.coordinatesLabel} · {dest.elevation}
                      </p>
                      <h3 className="mt-0.5 truncate font-display text-[18px] font-bold text-[#22150B]">
                        {dest.shortName}
                      </h3>
                      <p className="mt-0.5 line-clamp-2 text-[14px] leading-snug text-[#402812]">
                        {dest.hoverHook}
                      </p>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#7A5B3C]">
                        {dest.photos.length} frames
                      </span>
                      <span className="inline-flex items-center gap-0.5 font-carto text-[14px] font-bold text-[#9E2219]">
                        Open Log
                        <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}

/**
 * Vintage archival field photograph card unfolding beside a hovered 3D pushpin.
 */
function VintageFieldPlate({
  destination,
  placement,
  highlightTours,
  onMouseEnter,
  onMouseLeave,
  onOpen,
}: {
  destination: Destination;
  placement: { flipLeft: boolean; flipUp: boolean; tilt: number };
  highlightTours: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onOpen: () => void;
}) {
  const photo = getHoverPhoto(destination);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 12, rotate: placement.tilt * 1.4 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: placement.tilt }}
      exit={{ opacity: 0, scale: 0.92, y: 8 }}
      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onOpen}
      className={`pointer-events-auto relative w-[286px] cursor-pointer ${
        placement.flipLeft ? '-translate-x-[calc(100%+36px)]' : 'translate-x-[38px]'
      } ${placement.flipUp ? '-translate-y-[82%]' : '-translate-y-[36%]'}`}
    >
      {/* Translucent archival kraft tape strip */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 z-20 h-5 w-16 -translate-x-1/2 -rotate-2 border border-[#B59A6C]/40 bg-[#E6D3AA]/75 shadow-sm backdrop-blur-[1px]"
      />

      <div className="relative border border-[#5A3E24]/50 bg-[#F7EEDB] p-2.5 shadow-[0_24px_52px_rgba(32,16,4,0.44),0_4px_12px_rgba(32,16,4,0.22)]">
        <div className="pointer-events-none absolute inset-[5px] border border-[#5A3E24]/18" />

        {/* Single Signature Photograph */}
        <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#4A311B]/30 bg-[#1D150E]">
          <AtlasImage
            src={photo?.url}
            alt={photo?.caption || destination.title}
            fallbackBg="#1D150E"
            fallbackAccent="#D98A2B"
            className="transition-transform duration-700 hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A0F07]/75 via-transparent to-[#1A0F07]/20" />

          <div className="absolute left-2 top-2 border border-[#F3E4C6]/45 bg-[#1E130B]/78 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF0DC] backdrop-blur-[2px]">
            {destination.stamp}
          </div>

          {highlightTours && destination.featuredInTours && (
            <div className="absolute right-2 top-2 border border-[#FFE194]/60 bg-[#8C570E]/90 px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-[#FFF7DE]">
              Next Trip
            </div>
          )}

          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#F5E8CE]/95">
            <span>{destination.coordinatesLabel}</span>
            <span>{destination.elevation}</span>
          </div>
        </div>

        {/* Archival Caption Margin */}
        <div className="relative px-1 pb-0.5 pt-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-[19px] font-bold leading-snug text-[#22150B]">
              {destination.title}
            </h3>
            <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.12em] text-[#8E261A]">
              No. 0{destination.order}
            </span>
          </div>

          <p className="mt-1 line-clamp-2 font-editorial text-[14px] italic leading-snug text-[#533B24]">
            &ldquo;{destination.hoverHook}&rdquo;
          </p>

          <div className="mt-2.5 flex items-center justify-between border-t border-[#5A3E24]/20 pt-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#785A3B]">
              {destination.photos.length} photos · {destination.videos.length} video
              {destination.videos.length === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1 font-carto text-[14px] font-bold text-[#9E2219]">
              Open Log
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
