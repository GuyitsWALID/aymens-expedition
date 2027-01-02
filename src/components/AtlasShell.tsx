'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import type { ActiveView, Destination, OrganizedTrip } from '../types/atlas';
import { STARTER_DESTINATIONS } from '../data/starterDestinations';
import { getTodayIsoLocal, splitTripsByDate, STARTER_TRIPS } from '../data/starterTrips';
import { loadDestinations, loadTrips, normalizeOrders } from '../lib/storage';
import { PinFlight, type PinOrigin } from './PinFlight';
import { FloatingHud } from './FloatingHud';
import { EthiopiaAtlasMap } from './EthiopiaAtlasMap';
import { DestinationStoryView } from './DestinationStoryView';
import { StoriesOverlay } from './StoriesOverlay';
import { TripsDrawer } from './TripsDrawer';
import { AboutDrawer } from './AboutDrawer';
import { NextTripModal } from './NextTripModal';

const VALID_PANELS: ActiveView[] = ['atlas', 'stories', 'trips', 'about'];

function syncUrlQuery(placeId: string | null, panel: ActiveView) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (placeId) {
    url.searchParams.set('place', placeId);
    url.searchParams.delete('panel');
  } else {
    url.searchParams.delete('place');
    if (panel !== 'atlas') {
      url.searchParams.set('panel', panel);
    } else {
      url.searchParams.delete('panel');
    }
  }
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
}

export function AtlasShell() {
  const [destinations, setDestinations] = useState<Destination[]>(() =>
    normalizeOrders(STARTER_DESTINATIONS)
  );
  const [trips, setTrips] = useState<OrganizedTrip[]>(() => STARTER_TRIPS);
  const [todayIso, setTodayIso] = useState<string>('2027-01-02');
  const [hydrated, setHydrated] = useState(false);

  const [activeView, setActiveView] = useState<ActiveView>('atlas');
  const [highlightTours, setHighlightTours] = useState(false);
  const [nextTripModalTab, setNextTripModalTab] = useState<'next' | 'previous' | null>(null);

  const [origin, setOrigin] = useState<PinOrigin | null>(null);
  const [openDestination, setOpenDestination] = useState<Destination | null>(null);

  useEffect(() => {
    let active = true;
    setTodayIso(getTodayIsoLocal());

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const panelParam = (params.get('panel') || params.get('view')) as ActiveView | null;
      if (panelParam && VALID_PANELS.includes(panelParam)) {
        setActiveView(panelParam);
        if (panelParam === 'trips') {
          setHighlightTours(true);
        }
      }
    }

    void Promise.all([
      loadDestinations(STARTER_DESTINATIONS),
      loadTrips(STARTER_TRIPS),
    ]).then(([loaded, loadedTrips]) => {
      if (!active) return;
      setDestinations(loaded);
      setTrips(loadedTrips);
      setHydrated(true);

      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const placeParam = params.get('place') || params.get('destination');

        if (placeParam) {
          const match = loaded.find(
            (d) =>
              d.id === placeParam ||
              d.shortName.toLowerCase() === placeParam.toLowerCase() ||
              d.id.includes(placeParam.toLowerCase())
          );
          if (match) {
            setOpenDestination(match);
          }
        }
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    syncUrlQuery(openDestination?.id ?? null, activeView);
  }, [hydrated, openDestination, activeView]);

  const handleSelectView = useCallback((view: ActiveView) => {
    if (view === 'trips') {
      setHighlightTours(true);
      setActiveView((prev) => (prev === 'trips' ? 'atlas' : 'trips'));
      return;
    }
    if (view === 'atlas') {
      setActiveView('atlas');
      return;
    }
    setActiveView((prev) => (prev === view ? 'atlas' : view));
  }, []);

  const handleSelectDestination = useCallback((dest: Destination, pin?: PinOrigin) => {
    setActiveView('atlas');
    setOrigin(pin ?? null);
    setOpenDestination(dest);
  }, []);

  const handleCloseDestination = useCallback(() => {
    setOpenDestination(null);
    setOrigin(null);
  }, []);

  const { upcoming } = splitTripsByDate(trips, todayIso);
  const hasUpcomingTrip = upcoming.length > 0;
  const isOverlayOpen =
    activeView !== 'atlas' || Boolean(openDestination) || nextTripModalTab !== null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#244739]">
        {!openDestination && (
          <FloatingHud
            activeView={activeView}
            highlightTours={highlightTours}
            onSelectView={(view) => {
              setNextTripModalTab(null);
              handleSelectView(view);
            }}
          />
        )}

        <div inert={Boolean(openDestination) || nextTripModalTab !== null}>
          <EthiopiaAtlasMap
            destinations={destinations}
            zoomingDestination={openDestination}
            highlightTours={highlightTours}
            hasUpcomingTrip={hasUpcomingTrip}
            onOpenNextTripModal={() => {
              setActiveView('atlas');
              setNextTripModalTab('next');
            }}
            onToggleHighlightTours={() => setHighlightTours((prev) => !prev)}
            onSelectDestination={handleSelectDestination}
            onOpenTrips={() => {
              setActiveView('atlas');
              setNextTripModalTab('next');
            }}
            isOverlayOpen={isOverlayOpen}
          />
        </div>

        <AnimatePresence>
          {nextTripModalTab !== null && !openDestination && (
            <NextTripModal
              key="next-trip-modal"
              trips={trips}
              destinations={destinations}
              todayIso={todayIso}
              initialTab={nextTripModalTab}
              onClose={() => setNextTripModalTab(null)}
              onSelectDestination={(dest) => {
                setNextTripModalTab(null);
                handleSelectDestination(dest);
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {activeView === 'stories' && !openDestination && (
            <StoriesOverlay
              key="stories-overlay"
              destinations={destinations}
              onClose={() => setActiveView('atlas')}
              onSelectDestination={(dest) => handleSelectDestination(dest)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {activeView === 'trips' && !openDestination && (
            <TripsDrawer
              key="trips-drawer"
              destinations={destinations}
              trips={trips}
              todayIso={todayIso}
              highlightTours={highlightTours}
              onToggleHighlightTours={() => setHighlightTours((prev) => !prev)}
              onOpenNextTripModal={(tab) => {
                setActiveView('atlas');
                setNextTripModalTab(tab);
              }}
              onClose={() => setActiveView('atlas')}
              onSelectDestination={(dest) => handleSelectDestination(dest)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {activeView === 'about' && !openDestination && (
            <AboutDrawer
              key="about-drawer"
              onClose={() => setActiveView('atlas')}
              onOpenTrips={() => {
                setHighlightTours(true);
                setActiveView('trips');
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {openDestination && (
            <motion.div key="story" className="fixed inset-0 z-50" exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <PinFlight origin={origin}>
                <DestinationStoryView
                  destination={openDestination}
                  allDestinations={destinations}
                  onClose={handleCloseDestination}
                  onNavigateDestination={setOpenDestination}
                />
              </PinFlight>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
