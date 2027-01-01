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
  const [saveFailed, setSaveFailed] = useState(false);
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
    let current = true;
    void saveDestinations(destinations).then(
      () => { if (current) setSaveFailed(false); },
      () => { if (current) setSaveFailed(true); }
    );
    return () => { current = false; };
  }, [destinations, hydrated]);

  const handleChangeDestinations = useCallback((next: React.SetStateAction<Destination[]>) => {
    setDestinations((current) =>
      normalizeOrders(typeof next === 'function' ? next(current) : next)
    );
  }, []);

  const handleResetToStarter = useCallback(() => {
    void clearStoredDestinations();
    setDestinations(normalizeOrders(STARTER_DESTINATIONS));
  }, []);

  return (
    <div className="min-h-[100dvh] w-full bg-[#F5F8F3] text-[#10261F]">
      <StudioPanel
        saveFailed={saveFailed}
        destinations={destinations}
        onChangeDestinations={handleChangeDestinations}
        onResetToStarter={handleResetToStarter}
        onClose={() => router.push('/')}
        onPreviewDestination={(dest) => router.push(`/?place=${encodeURIComponent(dest.id)}`)}
      />
    </div>
  );
}
