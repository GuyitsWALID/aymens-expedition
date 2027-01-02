'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import * as maplibregl from '../lib/maplibre';
import type { GeoJSONSource, Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Minus,
  Mountain,
  Pause,
  Play,
  Plus,
  RotateCcw,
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
import { buildNaturalMapStyle } from '../data/naturalMapStyle';
import type { PinOrigin } from './PinFlight';
import { AtlasImage } from './AtlasImage';
import { MadeByBadge } from './MadeByBadge';
import { PinGalleryModal } from './PinGalleryModal';
import { VintageCompassRose } from './VintageCompassRose';

interface EthiopiaAtlasMapProps {
  destinations: Destination[];
  zoomingDestination: Destination | null;
  highlightTours: boolean;
  hasUpcomingTrip: boolean;
  onOpenNextTripModal: () => void;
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

// Frame all 13 stops cleanly from Dallol (14.24°N) down to Borana (4.89°N) on both desktop and phone.
function overview(container: HTMLElement, desktop: boolean) {
  const height = container.clientHeight;
  const centerLat = desktop ? 9.55 : 9.65;
  const topPad = desktop ? 115 : 138;
  const bottomPad = desktop ? 115 : 108;
  const usableHalf = Math.max(90, Math.min(height / 2 - topPad, height / 2 - bottomPad));
  const halfLatSpan = Math.max(14.3 - centerLat, centerLat - 4.85);
  const fitHeight = Math.log2(usableHalf / (halfLatSpan * 1.44));
  const fitWidth = Math.log2(container.clientWidth / (desktop ? 13.8 : 11.8));
  const targetZoom = desktop ? ETHIOPIA_DEFAULT_ZOOM_DESKTOP : ETHIOPIA_DEFAULT_ZOOM_MOBILE;
  return {
    center: [ETHIOPIA_DEFAULT_CENTER[0], centerLat] as [number, number],
    zoom: Math.max(4.1, Math.min(targetZoom, fitHeight, fitWidth)),
  };
}

function getHoverPhoto(dest: Destination) {
  return dest.photos.find((p) => p.id === dest.hoverPhotoId) ?? dest.photos[0];
}

export function EthiopiaAtlasMap({
  destinations,
  zoomingDestination,
  highlightTours,
  hasUpcomingTrip,
  onOpenNextTripModal,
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
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileGalleryDest, setMobileGalleryDest] = useState<Destination | null>(null);
  const [pressingPinId, setPressingPinId] = useState<string | null>(null);
  const [activeCardPos, setActiveCardPos] = useState<ProjectedPin | null>(null);
  const [viewportSize, setViewportSize] = useState({ w: 1280, h: 800 });

  const mobileStripRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hoverCloseTimerRef = useRef<number | null>(null);
  const activePreviewIdRef = useRef<string | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressStartRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef(false);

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
    }, 300);
  };

  const clearLongPress = useCallback(() => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    longPressStartRef.current = null;
    setPressingPinId(null);
  }, []);

  const handlePinPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    dest: Destination
  ) => {
    // Long-press gallery modal is for phone / touch viewports
    if (isDesktop && e.pointerType === 'mouse') return;
    clearLongPress();
    longPressTriggeredRef.current = false;
    longPressStartRef.current = { x: e.clientX, y: e.clientY };
    setPressingPinId(dest.id);

    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      longPressTimerRef.current = null;
      longPressStartRef.current = null;
      setPressingPinId(null);
      setIsAutoTouring(false);
      setMobileDrawerOpen(false);
      setMobileActiveId(dest.id);
      setMobileGalleryDest(dest);
    }, 360);
  };

  const handlePinPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const start = longPressStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (dx * dx + dy * dy > 100) {
      clearLongPress();
    }
  };

  useEffect(() => {
    return () => {
      if (hoverCloseTimerRef.current) window.clearTimeout(hoverCloseTimerRef.current);
      if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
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
      setMobileGalleryDest(null);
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

  // Project the pin tip directly onto the same GPS coordinates as the route.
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
        const pos = clampDesktopPopover(pt.x, pt.y, cw, ch);
        hoverCardElemRef.current.style.left = `${pos.left.toFixed(1)}px`;
        hoverCardElemRef.current.style.top = `${pos.top.toFixed(1)}px`;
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
      style: buildNaturalMapStyle(orderedRef.current, -1),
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

    // Project pins immediately once the style initializes — don't block pins on distant corner tiles
    syncProjectedPins();
    setMapReady(true);

    map.on('style.load', () => {
      setMapReady(true);
      syncProjectedPins();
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
    clearLongPress();
    map.stop();
    setIsAutoTouring(false);
    setHoveredId(null);
    setMobileGalleryDest(null);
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

  const desktopPopoverPos = useMemo(() => {
    if (!activeCardPos) return null;
    return clampDesktopPopover(activeCardPos.x, activeCardPos.y, viewportSize.w, viewportSize.h);
  }, [activeCardPos, viewportSize]);

  return (
    <main className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#244739] select-none">
      {/* LIVE 60FPS INTERACTIVE WEBGL ETHIOPIA MAP STAGE */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* MapLibre GL WebGL Canvas */}
        <div ref={mapContainerRef} className="h-full w-full" />

        <div aria-hidden="true" className="map-shade pointer-events-none absolute inset-0 z-10" />

        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {ordered.map((dest) => {
            const photo = getHoverPhoto(dest);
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
                <button
                  type="button"
                  onMouseEnter={() => isDesktop && openHoverCard(dest.id)}
                  onMouseLeave={() => isDesktop && scheduleCloseHoverCard(dest.id)}
                  onFocus={() => isDesktop && openHoverCard(dest.id)}
                  onBlur={() => isDesktop && scheduleCloseHoverCard(dest.id)}
                  onPointerDown={(e) => handlePinPointerDown(e, dest)}
                  onPointerMove={handlePinPointerMove}
                  onPointerUp={clearLongPress}
                  onPointerCancel={clearLongPress}
                  onContextMenu={(e) => {
                    if (!isDesktop) e.preventDefault();
                  }}
                  onClick={() => {
                    if (isDesktop) {
                      openHoverCard(dest.id);
                      return;
                    }
                    if (longPressTriggeredRef.current) {
                      longPressTriggeredRef.current = false;
                      return;
                    }
                    handlePinClick(dest);
                  }}
                  aria-label={
                    isDesktop
                      ? `Preview ${dest.title} photo gallery`
                      : `Explore ${dest.title} — ${dest.hoverHook}`
                  }
                  className="photo-pin"
                  data-elevated={isElevated}
                  data-highlighted={isTourLit || isTourFocus}
                  data-pressing={pressingPinId === dest.id}
                >
                  <span className="photo-pin-image">
                    {photo?.url ? <img src={photo.url} alt="" draggable={false} /> : dest.order}
                  </span>
                </button>
              </div>
            );
          })}

          {/* Desktop hover gallery popover (horizontal scroll of shots + Learn more wormhole arrow) */}
          <AnimatePresence>
            {isDesktop && activePreviewDest && desktopPopoverPos && !zoomingDestination && (
              <div
                ref={hoverCardElemRef}
                style={{
                  position: 'absolute',
                  left: `${desktopPopoverPos.left}px`,
                  top: `${desktopPopoverPos.top}px`,
                }}
                className="pointer-events-none z-50"
              >
                <div className="pointer-events-auto -m-4 p-4">
                  <PinGalleryModal
                    key={activePreviewDest.id}
                    destination={activePreviewDest}
                    mode="popover"
                    onClose={() => { setHoveredId(null); setIsAutoTouring(false); }}
                    onMouseEnter={() => openHoverCard(activePreviewDest.id)}
                    onMouseLeave={() => scheduleCloseHoverCard(activePreviewDest.id)}
                    onOpenStory={() => handlePinClick(activePreviewDest)}
                  />
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Reset bearing and pitch */}
        <div className="pointer-events-none absolute right-8 top-[94px] z-30 hidden md:block">
          <VintageCompassRose
            bearing={bearing}
            onResetNorth={() => {
              setIs3DMode(false);
              mapRef.current?.easeTo({ bearing: 0, pitch: 0, duration: 700 });
            }}
          />
        </div>

        <div className="map-tools absolute inset-x-0 bottom-7 z-30 mx-auto hidden w-fit items-center md:flex">
          <button type="button" className="start-route" aria-pressed={isAutoTouring} onClick={handleToggleAutoTour}>
            {isAutoTouring ? <Pause /> : <Play className="fill-current" />}
            {isAutoTouring ? 'Pause Trail' : 'Follow Trail'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAutoTouring(false);
              setHoveredId(null);
              onOpenNextTripModal();
            }}
          >
            <Compass />
            Next Trip
            {hasUpcomingTrip && (
              <span
                aria-hidden="true"
                className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[#ffbd54] shadow-[0_0_8px_#ffbd54]"
              />
            )}
          </button>
          <button type="button" aria-pressed={is3DMode} onClick={() => setIs3DMode((value) => !value)}>
            <Mountain /> 3D Relief
          </button>
          <div className="tool-divider flex items-center">
            <button type="button" aria-label="Zoom out map" onClick={() => mapRef.current?.zoomOut({ duration: 350 })}><Minus /></button>
            <span className="min-w-9 text-center font-mono text-xs">{zoomLevel.toFixed(1)}×</span>
            <button type="button" aria-label="Zoom in map" onClick={() => mapRef.current?.zoomIn({ duration: 350 })}><Plus /></button>
            <button type="button" aria-label="Reset map to Ethiopia" title="Reset map" onClick={handleResetView}><RotateCcw /></button>
          </div>
          <div className="tool-divider hidden min-w-[174px] items-center gap-2 px-4 font-mono text-xs lg:flex">
            <Compass size={15} /> {cursorCoords}
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-3 left-4 z-30 hidden md:block">
          <MadeByBadge variant="map" />
        </div>

        <div className="pointer-events-auto absolute bottom-1 right-2 z-20 hidden rounded-md bg-[#0b2720]/55 px-2 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur-sm md:block">
          <a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/"
            target="_blank" rel="noopener noreferrer" className="hover:underline">NASA Blue Marble</a> ·{' '}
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
          · Mapzen / AWS
        </div>

        {/* MOBILE COLLAPSIBLE DROP-UP / DROP-DOWN BOTTOM DRAWER (COLLAPSED BY DEFAULT FOR FULL MAP SPACE) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 md:hidden">
          <AnimatePresence mode="wait" initial={false}>
            {!mobileDrawerOpen ? (
              <motion.div
                key="mobile-drawer-collapsed"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 18 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center gap-1.5 px-3 pb-[max(12px,env(safe-area-inset-bottom))]"
              >
                <div className="pointer-events-auto flex w-full max-w-[380px] items-center justify-between gap-2 rounded-full border border-white/25 bg-[#0a241d]/52 py-1.5 pl-2 pr-2.5 text-white shadow-[0_10px_28px_rgba(4,20,15,0.34)] backdrop-blur-xl">
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(true)}
                    aria-expanded="false"
                    aria-label="Open expedition stops and map controls"
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                  >
                    <span className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-white/35 bg-[#103b32]">
                      <AtlasImage
                        src={getHoverPhoto(ordered.find((d) => d.id === mobileActiveId) ?? ordered[0])?.url}
                        alt="Active stop"
                        fallbackBg="#103b32"
                        fallbackAccent="#ffbd54"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold leading-tight text-white">
                        {(ordered.find((d) => d.id === mobileActiveId) ?? ordered[0])?.shortName ?? 'Explore Stops'}
                      </p>
                      <p className="truncate text-[10.5px] text-white/75">
                        {ordered.length} stops · Hold pin for gallery
                      </p>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setIs3DMode((value) => !value)}
                      aria-pressed={is3DMode}
                      aria-label="Toggle 3D terrain"
                      className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11.5px] font-semibold transition-colors ${
                        is3DMode
                          ? 'bg-[#f9fbf5] text-[#103b32]'
                          : 'bg-white/12 text-white hover:bg-white/20'
                      }`}
                    >
                      <Mountain className="h-3.5 w-3.5" />
                      3D
                    </button>

                    <button
                      type="button"
                      onClick={() => setMobileDrawerOpen(true)}
                      aria-label="Expand bottom panel"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/16 text-white transition-colors hover:bg-white/25"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <MadeByBadge variant="map" className="py-1 text-[10.5px]" />
              </motion.div>
            ) : (
              <motion.section
                key="mobile-drawer-expanded"
                aria-label="Swipe through Ethiopia stops"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="pointer-events-auto rounded-t-3xl border-t border-[#103b32]/14 bg-[#f5f8f2]/94 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-16px_42px_rgba(6,28,21,0.3)] backdrop-blur-xl"
              >
                {/* Drop-down collapse header */}
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3b574f]">
                    Ethiopia Trail · {ordered.length} Stops
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-expanded="true"
                    aria-label="Collapse bottom panel"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#103b32]/10 px-2.5 py-1 text-[11.5px] font-semibold text-[#103b32] transition-colors hover:bg-[#103b32]/18"
                  >
                    Hide
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Controls row */}
                <div className="map-tools mb-2.5 flex justify-between">
                  <button
                    type="button"
                    className="start-route"
                    aria-pressed={isAutoTouring}
                    onClick={handleToggleAutoTour}
                  >
                    {isAutoTouring ? <Pause /> : <Play className="fill-current" />}
                    {isAutoTouring ? 'Pause' : 'Follow Trail'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={is3DMode}
                    onClick={() => setIs3DMode((value) => !value)}
                  >
                    <Mountain /> 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      onOpenTrips();
                    }}
                  >
                    <Compass /> Next Trip
                    {hasUpcomingTrip && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[#ffbd54]"
                      />
                    )}
                  </button>
                </div>

                {/* Horizontal swipeable stop cards */}
                <div
                  ref={mobileStripRef}
                  onScroll={handleMobileStripScroll}
                  className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1"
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
                        className={`w-[86vw] max-w-[380px] shrink-0 snap-center cursor-pointer rounded-2xl border p-2 text-left transition-all ${
                          isSelected
                            ? 'border-[#103b32]/30 bg-white shadow-sm'
                            : 'border-[#103b32]/12 bg-white/75'
                        }`}
                      >
                        <div className="flex gap-3">
                          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#103b32]">
                            <AtlasImage
                              src={cover?.url}
                              alt={dest.title}
                              fallbackBg="#103b32"
                              fallbackAccent="#ffbd54"
                            />
                            <span className="absolute left-1.5 top-1.5 rounded bg-[#103b32]/85 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                              {String(dest.order).padStart(2, '0')}
                            </span>
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                            <div>
                              <p className="truncate font-mono text-[10.5px] text-[#3b574f]">
                                {dest.coordinatesLabel} · {dest.elevation}
                              </p>
                              <h3 className="mt-0.5 truncate font-display text-[17px] font-bold text-[#103b32]">
                                {dest.shortName}
                              </h3>
                              <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-[#3b574f]">
                                {dest.hoverHook}
                              </p>
                            </div>

                            <div className="mt-1 flex items-center justify-between">
                              <span className="font-mono text-[10.5px] text-[#526e65]">
                                {new Set([...dest.photos, ...(dest.galleryPhotos ?? [])].map((p) => p.url)).size} frames
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#103b32]">
                                Read story
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile press-and-hold pin gallery modal */}
        <AnimatePresence>
          {!isDesktop && mobileGalleryDest && !zoomingDestination && (
            <PinGalleryModal
              key={mobileGalleryDest.id}
              destination={mobileGalleryDest}
              mode="sheet"
              onClose={() => setMobileGalleryDest(null)}
              onOpenStory={() => handlePinClick(mobileGalleryDest)}
            />
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function clampDesktopPopover(pinX: number, pinY: number, vw: number, vh: number) {
  const popoverW = Math.min(720, vw * 0.56);
  const cardSize = Math.min(popoverW * 0.38, vh * 0.4);
  const popoverH = Math.min(Math.max(280, vh - 104), 275 + cardSize * 1.38);
  const gap = 30;
  const edge = 20;

  // Prefer right of pin; flip left when too close to right edge
  let left = pinX + gap;
  if (left + popoverW > vw - edge) {
    left = pinX - gap - popoverW;
  }
  left = Math.max(edge, Math.min(vw - popoverW - edge, left));

  // Center vertically relative to pin, clamped below FloatingHud and above .map-tools
  const inset = Math.min(82, (vh - popoverH) / 2);
  const top = Math.max(inset, Math.min(vh - popoverH - inset, pinY - popoverH * 0.46));

  return { left, top };
}
