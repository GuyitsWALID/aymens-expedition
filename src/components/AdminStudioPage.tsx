'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Destination, OrganizedTrip } from '../types/atlas';
import { STARTER_DESTINATIONS } from '../data/starterDestinations';
import { STARTER_TRIPS } from '../data/starterTrips';
import {
  clearStoredDestinations,
  clearStoredTrips,
  loadDestinations,
  loadTrips,
  normalizeOrders,
  saveDestinations,
  saveTrips,
} from '../lib/storage';
import { StudioPanel } from './StudioPanel';

export function AdminStudioPage() {
  const router = useRouter();
  const [destinations, setDestinations] = useState<Destination[]>(() =>
    normalizeOrders(STARTER_DESTINATIONS)
  );
  const [trips, setTrips] = useState<OrganizedTrip[]>(() => STARTER_TRIPS);
  const [saveFailed, setSaveFailed] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([
      loadDestinations(STARTER_DESTINATIONS),
      loadTrips(STARTER_TRIPS),
    ]).then(([loadedDestinations, loadedTrips]) => {
      if (!active) return;
      setDestinations(loadedDestinations);
      setTrips(loadedTrips);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    let current = true;
    void Promise.all([saveDestinations(destinations), saveTrips(trips)]).then(
      () => {
        if (current) setSaveFailed(false);
      },
      () => {
        if (current) setSaveFailed(true);
      }
    );
    return () => {
      current = false;
    };
  }, [destinations, trips, hydrated]);

  const handleChangeDestinations = useCallback((next: React.SetStateAction<Destination[]>) => {
    setDestinations((current) =>
      normalizeOrders(typeof next === 'function' ? next(current) : next)
    );
  }, []);

  const handleResetToStarter = useCallback(() => {
    void clearStoredDestinations();
    void clearStoredTrips();
    setDestinations(normalizeOrders(STARTER_DESTINATIONS));
    setTrips(STARTER_TRIPS);
  }, []);

  return (
    <div className="min-h-[100dvh] w-full bg-[#F5F8F3] text-[#10261F]">
      <StudioPanel
        saveFailed={saveFailed}
        destinations={destinations}
        trips={trips}
        onChangeDestinations={handleChangeDestinations}
        onChangeTrips={setTrips}
        onResetToStarter={handleResetToStarter}
        onClose={() => router.push('/')}
        onPreviewDestination={(dest) => router.push(`/?place=${encodeURIComponent(dest.id)}`)}
      />
    </div>
  );
}
