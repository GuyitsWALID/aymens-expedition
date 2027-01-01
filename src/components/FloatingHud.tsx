'use client';

import { motion } from 'framer-motion';
import type { ActiveView } from '../types/atlas';
import styles from './FloatingHud.module.css';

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
  { id: 'about', label: 'About Me' },
];

export function FloatingHud({
  activeView,
  highlightTours,
  onSelectView,
}: FloatingHudProps) {
  return (
    <header className={styles.header}>
      <button type="button" onClick={() => onSelectView('atlas')} className={styles.brand}>
        <svg aria-hidden="true" viewBox="0 0 56 46" fill="none">
          <circle cx="35" cy="12" r="9" fill="#ffbd54" />
          <path fill="#103b32" d="M1 32 14 16l5-1 5-8 13 16 6-6 12 15-26 13Z" />
          <path fill="currentColor" d="M1 32 14 15l5-1 5-8 13 16 6-6 12 16-12-11-7 7-12-15-5 9-3-3Z" />
          <path fill="#91d9b0" d="M5 33q10-11 24-4-11-1-16 8Zm47 0q-7-6-16-3 6 0 10 6Z" />
          <path fill="currentColor" d="M25 25c22 7-19 6 6 19l9-4c-28-7 10-9-15-15Z" />
        </svg>
        <span>Aymen’s <em>Expedition</em></span>
      </button>
      <nav aria-label="Primary atlas navigation" className={styles.navigation}>
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          const isTripsLit = item.id === 'trips' && highlightTours && !isActive;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectView(item.id)}
              className={styles.item}
            >
              {isActive && (
                <motion.span
                  aria-hidden="true"
                  layoutId="atlas-active-section"
                  className={styles.selection}
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                />
              )}
              {item.label}
              {isTripsLit && <span className={styles.highlight} aria-hidden="true" />}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
