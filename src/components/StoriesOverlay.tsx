'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Compass, Mountain, Video, X } from 'lucide-react';
import type { Destination, StoryPillar } from '../types/atlas';
import { MOOD_THEMES } from '../data/moodThemes';
import { AtlasImage } from './AtlasImage';
import { PinIcon } from './PinIcon';

interface StoriesOverlayProps {
  destinations: Destination[];
  onClose: () => void;
  onSelectDestination: (dest: Destination) => void;
}

const PILLAR_FILTERS: Array<'All' | StoryPillar> = [
  'All',
  'Wild Terrain',
  'Visit Ethiopia',
  'Culture & Faith',
  'Crew Stories',
  "Guide's Playbook",
];

export function StoriesOverlay({
  destinations,
  onClose,
  onSelectDestination,
}: StoriesOverlayProps) {
  const [selectedPillar, setSelectedPillar] = useState<'All' | StoryPillar>('All');

  const ordered = useMemo(
    () => [...destinations].sort((a, b) => a.order - b.order),
    [destinations]
  );

  const filtered = useMemo(() => {
    if (selectedPillar === 'All') return ordered;
    return ordered.filter((d) => d.pillar === selectedPillar);
  }, [ordered, selectedPillar]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="archival-sheet fixed inset-0 z-40 flex flex-col overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 bg-[#EFE1C6]/35" />

      <div className="editorial-scroll relative z-10 flex-1 overflow-y-auto px-5 pt-24 pb-20 md:px-10 md:pt-28">
        <div className="mx-auto max-w-6xl">
          {/* Editorial Header */}
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#5E4934]/16 pb-8">
            <div>
              <span className="font-carto text-[11px] font-bold uppercase tracking-[0.22em] text-[#9E2219]">
                Field Journal Archive · Ethiopia
              </span>
              <h1 className="mt-2 font-carto text-3xl font-bold tracking-[0.04em] text-[#22150B] md:text-5xl">
                Every Road Leaves a Dispatch
              </h1>
              <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-[#5C4A3A]">
                Unboxed field notes, photographs, and video dispatches from Aymen&apos;s trail across
                Ethiopia. Select any chapter to step into its full atmospheric story.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="map-whisper-bar inline-flex cursor-pointer items-center gap-2 rounded-[3px] px-4 py-2 font-carto text-[15px] font-semibold text-[#22150B] transition-colors hover:bg-[#22150B] hover:text-[#F6E9CE]"
            >
              <X className="h-4 w-4" />
              Back to Map
            </button>
          </div>

          {/* Pillar Filter Strip */}
          <div className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-2">
            {PILLAR_FILTERS.map((pillar) => {
              const count =
                pillar === 'All'
                  ? ordered.length
                  : ordered.filter((d) => d.pillar === pillar).length;
              const isSelected = selectedPillar === pillar;
              return (
                <button
                  key={pillar}
                  type="button"
                  onClick={() => setSelectedPillar(pillar)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-all ${
                    isSelected
                      ? 'border-[#241C16] bg-[#241C16] text-[#FAF5EC]'
                      : 'border-[#5E4934]/18 bg-[#FAF5EC]/75 text-[#5D4937] hover:border-[#B84524]/45'
                  }`}
                >
                  <span>{pillar}</span>
                  <span className={isSelected ? 'text-[#E5A03B]' : 'text-[#967C62]'}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Unboxed Alternating Editorial Story Timeline */}
          {filtered.length === 0 ? (
            <div className="my-16 rounded-3xl border border-dashed border-[#5E4934]/25 bg-[#FAF5EC]/60 p-12 text-center">
              <p className="font-editorial text-2xl text-[#2C2017]">
                No stories filed under &ldquo;{selectedPillar}&rdquo; yet.
              </p>
              <p className="mt-2 text-[14px] text-[#6B5642]">
                Open <strong>Studio</strong> to drop a new Ethiopian pin and publish a story in this pillar.
              </p>
            </div>
          ) : (
            <div className="mt-10 space-y-14 md:space-y-20">
              {filtered.map((dest, idx) => {
                const theme = MOOD_THEMES[dest.mood];
                const cover =
                  dest.photos.find((p) => p.id === dest.hoverPhotoId) ?? dest.photos[0];
                const reversed = idx % 2 === 1;

                return (
                  <motion.article
                    key={dest.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: idx * 0.06 }}
                    onClick={() => onSelectDestination(dest)}
                    className="group grid cursor-pointer grid-cols-1 items-center gap-7 border-b border-[#5E4934]/14 pb-14 last:border-b-0 md:grid-cols-12 md:gap-10 md:pb-16"
                  >
                    {/* Wide Atmospheric Visual Frame */}
                    <div
                      className={`relative aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-[#221A14] shadow-[0_20px_50px_rgba(38,26,15,0.14)] md:col-span-7 ${
                        reversed ? 'md:order-2' : ''
                      }`}
                    >
                      <AtlasImage
                        src={cover?.url}
                        alt={dest.title}
                        fallbackBg={theme.bg}
                        fallbackAccent={theme.accent}
                        className="transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15" />

                      <div className="absolute left-4 top-4 flex items-center gap-2">
                        <span className="rounded-full bg-black/55 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF3E8] backdrop-blur-md">
                          {dest.stamp}
                        </span>
                      </div>

                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[10.5px] text-[#FAF3E8]/90">
                        <span className="inline-flex items-center gap-1.5">
                          <Compass className="h-3.5 w-3.5 text-[#E5A03B]" />
                          {dest.coordinatesLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Mountain className="h-3.5 w-3.5 text-[#E5A03B]" />
                          {dest.elevation}
                        </span>
                      </div>
                    </div>

                    {/* Editorial Narrative Column */}
                    <div className={`md:col-span-5 ${reversed ? 'md:order-1' : ''}`}>
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full text-white"
                          style={{ backgroundColor: theme.pinBg }}
                        >
                          <PinIcon icon={dest.pinIcon} className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8E6947]">
                          Stop {String(dest.order).padStart(2, '0')} · {dest.pillar}
                        </span>
                      </div>

                      <h2 className="mt-3.5 font-editorial text-3xl font-medium leading-[1.12] text-[#1E1610] transition-colors group-hover:text-[#B84524] md:text-4xl">
                        {dest.storyTitle}
                      </h2>

                      <p className="mt-3 text-[15px] leading-relaxed text-[#574536]">
                        {dest.storySubtitle}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-3 font-mono text-[10.5px] text-[#7A624B]">
                        <span>{dest.seasonLabel}</span>
                        <span>·</span>
                        <span>{dest.photos.length} photos</span>
                        {dest.videos.length > 0 && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 text-[#B84524]">
                              <Video className="h-3 w-3" />
                              {dest.videos.length} video{dest.videos.length > 1 ? 's' : ''}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E1610] transition-colors group-hover:text-[#B84524]">
                        <span>Enter {theme.name} Story</span>
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:translate-x-1"
                          style={{ backgroundColor: theme.accent }}
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
