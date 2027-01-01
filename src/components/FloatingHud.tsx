'use client';

import { motion } from 'framer-motion';
import type { ActiveView } from '../types/atlas';

interface FloatingHudProps {
  activeView: ActiveView;
  highlightTours: boolean;
  onSelectView: (view: ActiveView) => void;
}

const NAV_ITEMS: Array<{
  id: ActiveView;
  label: string;
}> = [
  { id: 'atlas', label: 'Atlas' },
  { id: 'stories', label: 'Journal' },
  { id: 'trips', label: 'Next Trips' },
  { id: 'about', label: 'Aymen' },
];

export function FloatingHud({
  activeView,
  highlightTours,
  onSelectView,
}: FloatingHudProps) {
  return (
    <header className="atlas-header pointer-events-none fixed inset-x-0 top-0 z-40">
      <div className="flex flex-col items-center justify-between sm:flex-row">
        <button
          type="button"
          onClick={() => onSelectView('atlas')}
          className="atlas-signature pointer-events-auto cursor-pointer"
        >
          <img src="/images/aymens-expedition.png" width="1024" height="201" alt="Aymen's Expedition" />
        </button>
        <nav aria-label="Primary atlas navigation" className="map-whisper-bar pointer-events-auto flex items-center rounded-[3px] px-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const isTripsLit = item.id === 'trips' && highlightTours && !isActive;

            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectView(item.id)}
                className={`relative min-h-10 cursor-pointer whitespace-nowrap px-3 text-[14px] font-bold transition-colors sm:px-3.5 md:min-h-12 md:text-[16px] ${
                  isActive
                    ? 'text-[#1E1007]'
                    : isTripsLit
                      ? 'text-[#794608] hover:text-[#663C05]'
                      : 'text-[#4B341E] hover:text-[#1E1007]'
                }`}
              >
                <span>{item.label}</span>

                {isActive && (
                  <motion.span
                    layoutId="hud-editorial-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-x-3 bottom-1 h-[3px] bg-[#9E2219]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
