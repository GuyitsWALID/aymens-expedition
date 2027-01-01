'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Destination } from '../types/atlas';
import { STARTER_DESTINATIONS } from '../data/starterDestinations';
import {
  clearStoredDestinations,
  loadDestinations,
  normalizeOrders,
  saveDestinations,
} from '../lib/storage';
import { StudioPanel } from './StudioPanel';

export function AdminStudioPage() {
  const router = useRouter();
  const [destinations, setDestinations] = useState<Destination[]>(() =>
    normalizeOrders(STARTER_DESTINATIONS)
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    void loadDestinations(STARTER_DESTINATIONS).then((loaded) => {
      if (!active) return;
      setDestinations(loaded);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void saveDestinations(destinations);
  }, [destinations, hydrated]);

  const handleChangeDestinations = useCallback((next: Destination[]) => {
    setDestinations(normalizeOrders(next));
  }, []);

  const handleResetToStarter = useCallback(() => {
    void clearStoredDestinations();
    setDestinations(normalizeOrders(STARTER_DESTINATIONS));
  }, []);

  return (
    <div className="min-h-[100dvh] w-full bg-[#24180F]">
      <StudioPanel
        destinations={destinations}
        onChangeDestinations={handleChangeDestinations}
        onResetToStarter={handleResetToStarter}
        onClose={() => router.push('/')}
        onPreviewDestination={(dest) => router.push(`/?place=${encodeURIComponent(dest.id)}`)}
      />
    </div>
  );
}
