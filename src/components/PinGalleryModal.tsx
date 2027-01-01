'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import type { Destination } from '../types/atlas';
import { parseVideoUrl } from '../lib/videoParser';
import { AtlasImage } from './AtlasImage';

interface GalleryShot {
  id: string;
  url: string;
  caption: string;
  kind: 'photo' | 'video';
  durationLabel?: string;
}

interface PinGalleryModalProps {
  destination: Destination;
  mode: 'popover' | 'sheet';
  highlightTours?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClose?: () => void;
  onOpenStory: () => void;
}

export function PinGalleryModal({
  destination,
  mode,
  highlightTours = false,
  onMouseEnter,
  onMouseLeave,
  onClose,
  onOpenStory,
}: PinGalleryModalProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const backdropPointerDownRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const shots = useMemo<GalleryShot[]>(() => {
    const items: GalleryShot[] = destination.photos
      .filter((p) => Boolean(p.url))
      .map((p) => ({
        id: p.id,
        url: p.url,
        caption: p.caption || destination.title,
        kind: 'photo',
      }));

    for (const vid of destination.videos) {
      const parsed = parseVideoUrl(vid.url, vid.platform);
      const thumb = parsed.thumbnailUrl;
      if (thumb) {
        items.push({
          id: vid.id,
          url: thumb,
          caption: vid.title || `${destination.shortName} field dispatch`,
          kind: 'video',
          durationLabel: vid.duration || parsed.platformLabel,
        });
      }
    }

    return items;
  }, [destination]);

  // Reset scroll to first shot whenever destination changes
  useEffect(() => {
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollLeft = 0;
    }
  }, [destination.id]);

  // Close mobile modal on Escape
  useEffect(() => {
    if (mode !== 'sheet' || !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, onClose]);

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || shots.length === 0) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 10 : el.clientWidth * 0.84;
    if (step <= 0) return;
    const nextIdx = Math.max(0, Math.min(shots.length - 1, Math.round(el.scrollLeft / step)));
    if (nextIdx !== activeIndex) {
      setActiveIndex(nextIdx);
    }
  };

  const scrollToShot = (idx: number) => {
    const el = trackRef.current;
    if (!el || shots.length === 0) return;
    const clamped = Math.max(0, Math.min(shots.length - 1, idx));
    const card = el.children[clamped] as HTMLElement | undefined;
    if (card) {
      el.scrollTo({
        left: Math.max(0, card.offsetLeft - 14),
        behavior: 'smooth',
      });
    }
    setActiveIndex(clamped);
  };

  // Allow desktop mouse wheel over the gallery strip to glide horizontally through shots
  const handleTrackWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      e.stopPropagation();
      el.scrollLeft += e.deltaY;
    }
  };

  const activeShot = shots[activeIndex] ?? shots[0];

  const cardContent = (
    <div
      className={`overflow-hidden rounded-2xl border border-[#103b32]/16 bg-[#f7faf5]/96 text-[#103b32] shadow-[0_22px_58px_rgba(6,24,18,0.34)] backdrop-blur-2xl ${
        mode === 'sheet' ? 'w-full max-w-[404px]' : 'w-[388px]'
      }`}
    >
      {/* Compact Editorial Header */}
      <div className="flex items-start justify-between gap-3 px-4 pb-2.5 pt-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#3b5d53]">
              {destination.region} · {destination.elevation}
            </span>
            {highlightTours && destination.featuredInTours && (
              <span className="rounded bg-[#103b32] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#f5f8f2]">
                Tour Stop
              </span>
            )}
          </div>
          <h3 className="mt-0.5 truncate font-display text-[19px] font-semibold leading-tight text-[#103b32]">
            {destination.title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
          {shots.length > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous shot"
                disabled={activeIndex === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  scrollToShot(activeIndex - 1);
                }}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#103b32]/15 bg-white/85 text-[#103b32] transition-colors hover:bg-[#103b32] hover:text-white disabled:cursor-default disabled:opacity-30"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Next shot"
                disabled={activeIndex >= shots.length - 1}
                onClick={(e) => {
                  e.stopPropagation();
                  scrollToShot(activeIndex + 1);
                }}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#103b32]/15 bg-white/85 text-[#103b32] transition-colors hover:bg-[#103b32] hover:text-white disabled:cursor-default disabled:opacity-30"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {mode === 'sheet' && onClose && (
            <button
              type="button"
              aria-label="Close gallery"
              onClick={onClose}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#103b32]/15 bg-white/85 text-[#103b32] transition-colors hover:bg-[#103b32] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Slick Horizontal Scroll Gallery Track (next frame peeks cleanly from right edge) */}
      <div
        ref={trackRef}
        onScroll={handleTrackScroll}
        onWheel={handleTrackWheel}
        role="region"
        aria-label={`${destination.shortName} photo gallery`}
        className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3.5 pb-2 scroll-smooth"
      >
        {shots.map((shot, idx) => (
          <figure
            key={shot.id}
            onClick={() => onOpenStory()}
            className={`group relative shrink-0 snap-start cursor-pointer ${
              shots.length > 1 ? 'w-[83%]' : 'w-full'
            }`}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#103b32]">
              <AtlasImage
                src={shot.url}
                alt={shot.caption}
                fallbackBg="#103b32"
                fallbackAccent="#e4b858"
                className="transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081d17]/45 via-transparent to-transparent" />

              <span className="pointer-events-none absolute left-2 top-2 rounded bg-[#0a231c]/70 px-1.5 py-0.5 font-mono text-[9.5px] font-medium tracking-[0.1em] text-white/95 backdrop-blur-sm">
                {String(idx + 1).padStart(2, '0')}
              </span>

              {shot.kind === 'video' && (
                <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#0a231c]/80 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white backdrop-blur-sm">
                  <Play className="h-2.5 w-2.5 fill-current" />
                  {shot.durationLabel || 'Dispatch'}
                </span>
              )}
            </div>

            <figcaption className="mt-1.5 line-clamp-1 px-0.5 text-[12px] leading-snug text-[#39554d]">
              {shot.caption}
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Subtle Footer: Frame Progress Dots + Small Learn More Wormhole Arrow Button */}
      <div className="flex items-center justify-between gap-3 border-t border-[#103b32]/10 bg-[#eef4eb]/75 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex items-center gap-1" role="tablist" aria-label="Gallery shots">
            {shots.map((shot, idx) => (
              <button
                key={shot.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`View shot ${idx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  scrollToShot(idx);
                }}
                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                  idx === activeIndex
                    ? 'w-4 bg-[#103b32]'
                    : 'w-1.5 bg-[#103b32]/25 hover:bg-[#103b32]/45'
                }`}
              />
            ))}
          </div>
          <span className="truncate font-mono text-[10px] text-[#4c6960]">
            {String(activeIndex + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}
            {activeShot?.kind === 'video' ? ' · Video' : ''}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenStory();
          }}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#103b32] px-3 py-1.5 text-[12px] font-semibold text-[#f5f8f2] transition-colors hover:bg-[#195346]"
        >
          <span>Learn more</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  if (mode === 'sheet') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onPointerDown={(e) => {
          backdropPointerDownRef.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          if (backdropPointerDownRef.current && e.target === e.currentTarget) {
            backdropPointerDownRef.current = false;
            onClose?.();
          }
        }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#061a14]/52 px-3 backdrop-blur-[5px]"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 14 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[404px]"
        >
          {cardContent}
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 8 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="pointer-events-auto"
    >
      {cardContent}
    </motion.div>
  );
}
