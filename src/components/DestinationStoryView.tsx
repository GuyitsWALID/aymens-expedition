'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  Maximize2,
  MessageCircle,
  Mountain,
  Play,
  Send,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import type { Destination, VideoLink } from '../types/atlas';
import { MOOD_THEMES } from '../data/moodThemes';
import { AYMEN_PROFILE, buildWhatsAppLink } from '../data/starterDestinations';
import { parseVideoUrl } from '../lib/videoParser';
import { AtlasImage } from './AtlasImage';
import { PinIcon } from './PinIcon';

interface DestinationStoryViewProps {
  destination: Destination;
  allDestinations: Destination[];
  onClose: () => void;
  onNavigateDestination: (next: Destination) => void;
}

function VideoDispatchCard({
  video,
  posterUrl,
  accent,
  surface,
  border,
  text,
  muted,
}: {
  video: VideoLink;
  posterUrl?: string;
  accent: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
}) {
  const parsed = useMemo(() => parseVideoUrl(video.url, video.platform), [video.url, video.platform]);
  const [playingEmbed, setPlayingEmbed] = useState(false);

  const canInlineEmbed = Boolean(parsed.embedUrl && (parsed.platform === 'youtube' || parsed.platform === 'tiktok'));

  return (
    <div
      className="group relative flex flex-col overflow-hidden rounded-3xl border transition-transform duration-300 hover:-translate-y-1"
      style={{ backgroundColor: surface, borderColor: border }}
    >
      {/* 9:16 Vertical Media Stage (or 16:9 for direct videos) */}
      <div
        className={`relative w-full overflow-hidden bg-black/50 ${
          parsed.isVertical ? 'aspect-[9/14] max-h-[460px]' : 'aspect-video'
        }`}
      >
        {parsed.isDirectVideo ? (
          <video
            src={parsed.originalUrl}
            poster={posterUrl}
            controls
            playsInline
            className="h-full w-full object-cover"
          />
        ) : playingEmbed && parsed.embedUrl ? (
          <iframe
            src={parsed.embedUrl}
            title={video.title}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <>
            <AtlasImage
              src={parsed.thumbnailUrl || posterUrl}
              alt={video.title}
              fallbackBg="#14110E"
              fallbackAccent={accent}
              className="transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/35" />

            {/* Top platform badge */}
            <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 font-mono text-[12px] uppercase tracking-[0.14em] text-[#F9F1E4] backdrop-blur-md">
                <Video className="h-3 w-3" style={{ color: accent }} />
                {parsed.platformLabel}
              </span>
              {video.duration && (
                <span className="rounded-full bg-black/55 px-2.5 py-1 font-mono text-[12px] text-[#F9F1E4]/90 backdrop-blur-md">
                  {video.duration}
                </span>
              )}
            </div>

            {/* Center Play or Open Trigger */}
            <div className="absolute inset-0 flex items-center justify-center">
              {canInlineEmbed ? (
                <button
                  type="button"
                  onClick={() => setPlayingEmbed(true)}
                  aria-label={`Play ${video.title}`}
                  className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/50 text-white shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-md transition-transform duration-300 hover:scale-110"
                >
                  <Play className="ml-1 h-7 w-7 fill-current" style={{ color: accent }} />
                </button>
              ) : (
                <a
                  href={parsed.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Watch ${video.title} on ${parsed.platformLabel}`}
                  className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-md transition-transform duration-300 hover:scale-110"
                >
                  <ExternalLink className="h-6 w-6" style={{ color: accent }} />
                </a>
              )}
            </div>

            {/* Bottom Handle Overlay */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5">
              {parsed.handleLabel && (
                <p className="font-mono text-[12px] uppercase tracking-[0.16em]" style={{ color: accent }}>
                  {parsed.handleLabel}
                </p>
              )}
              <h4 className="mt-1 font-editorial text-[19px] font-medium leading-snug text-[#FAF4EA]">
                {video.title}
              </h4>
            </div>
          </>
        )}
      </div>

      {/* Dispatch Metadata Footer */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          {video.viewsNote && (
            <p className="font-mono text-[12px] uppercase tracking-[0.12em]" style={{ color: accent }}>
              {video.viewsNote}
            </p>
          )}
          {video.note && (
            <p className="mt-1 text-[13px] leading-relaxed" style={{ color: muted }}>
              {video.note}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          {canInlineEmbed && !playingEmbed ? (
            <button
              type="button"
              onClick={() => setPlayingEmbed(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-80"
              style={{ color: text }}
            >
              <Play className="h-3.5 w-3.5 fill-current" style={{ color: accent }} />
              Play Inline
            </button>
          ) : playingEmbed ? (
            <button
              type="button"
              onClick={() => setPlayingEmbed(false)}
              className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[12px] uppercase tracking-[0.12em]"
              style={{ color: muted }}
            >
              Close Player
            </button>
          ) : (
            <span className="font-mono text-[12px] uppercase tracking-[0.12em]" style={{ color: muted }}>
              External Reel
            </span>
          )}

          <a
            href={parsed.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-[12px] uppercase tracking-[0.12em] transition-colors hover:bg-white/10"
            style={{ borderColor: border, color: text }}
          >
            Open Source
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function DestinationStoryView({
  destination,
  allDestinations,
  onClose,
  onNavigateDestination,
}: DestinationStoryViewProps) {
  const theme = MOOD_THEMES[destination.mood];
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Ordered trail for Next/Previous Stop navigation
  const ordered = useMemo(
    () => [...allDestinations].sort((a, b) => a.order - b.order),
    [allDestinations]
  );
  const currentIdx = ordered.findIndex((d) => d.id === destination.id);
  const nextDest = ordered.length > 1 ? ordered[(currentIdx + 1) % ordered.length] : null;
  const prevDest =
    ordered.length > 1 ? ordered[(currentIdx - 1 + ordered.length) % ordered.length] : null;

  // Photo Journey Viewer state
  const photos = destination.photos;
  const [photoIndex, setPhotoIndex] = useState(0);
  const [photoDirection, setPhotoDirection] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Reset scroll & gallery index whenever destination changes
  useEffect(() => {
    setPhotoIndex(0);
    setPhotoDirection(1);
    setLightboxOpen(false);
    setScrollProgress(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [destination.id]);

  const stepPhoto = useCallback(
    (delta: number) => {
      if (photos.length <= 1) return;
      setPhotoDirection(delta >= 0 ? 1 : -1);
      setPhotoIndex((prev) => (prev + delta + photos.length) % photos.length);
    },
    [photos.length]
  );

  // Keyboard navigation for Escape + Lightbox arrows
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
        } else {
          onClose();
        }
      } else if (lightboxOpen && e.key === 'ArrowRight') {
        stepPhoto(1);
      } else if (lightboxOpen && e.key === 'ArrowLeft') {
        stepPhoto(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, onClose, stepPhoto]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    setScrollProgress(maxScroll > 0 ? Math.min(1, el.scrollTop / maxScroll) : 0);
  };

  const heroPhoto =
    destination.photos.find((p) => p.id === destination.hoverPhotoId) ?? destination.photos[0];
  const activePhoto = photos[photoIndex] ?? heroPhoto;

  const whatsappTripHref = buildWhatsAppLink(
    `Selam Aymen! I just explored your ${destination.title} field story on your Ethiopia Atlas. I'd love to plan a trip (Private / Group / Custom / Company) that includes ${destination.shortName} with Ethiopian Adventure Tour.`
  );

  return (
    <motion.div
      key={`story-overlay-${destination.id}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
      }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
    >
      {/* Subtle Film Grain Overlay */}
      <div className="dark-film-grain pointer-events-none absolute inset-0 z-0" />

      {/* Sticky Minimal Top Navigation Bar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl transition-colors"
        style={{
          backgroundColor: `${theme.bgDeep}CC`,
          borderColor: theme.border,
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-1 px-2 py-3 sm:px-4 md:px-8">
          <button
            type="button"
            onClick={onClose}
            className="group inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-[14px] font-medium transition-colors hover:bg-white/10"
            style={{ borderColor: theme.border, color: theme.text }}
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to atlas</span>
          </button>

          {/* Center Stop Counter */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full"
              style={{ backgroundColor: `${theme.accent}24`, color: theme.accent }}
            >
              <PinIcon icon={destination.pinIcon} className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-[12px] uppercase tracking-[0.18em]" style={{ color: theme.muted }}>
              Stop {String(destination.order).padStart(2, '0')} / {String(ordered.length).padStart(2, '0')} ·{' '}
              <strong style={{ color: theme.text }}>{destination.shortName}</strong>
            </span>
            <span
              className="rounded-full px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em]"
              style={{ backgroundColor: `${theme.accent}20`, color: theme.accent }}
            >
              {theme.name}
            </span>
          </div>

          {/* Right Next Stop Button */}
          <div className="flex items-center gap-2">
            {prevDest && (
              <button
                type="button"
                onClick={() => onNavigateDestination(prevDest)}
                aria-label={`Previous stop: ${prevDest.title}`}
                className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors hover:bg-white/10 sm:inline-flex"
                style={{ borderColor: theme.border, color: theme.muted }}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            {nextDest && (
              <button
                type="button"
                onClick={() => onNavigateDestination(nextDest)}
                className="group inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-[14px] font-semibold transition-transform hover:scale-[1.02]"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <span className="hidden sm:inline">Next: {nextDest.shortName}</span>
                <span className="sm:hidden">Next Stop</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            )}
          </div>
        </div>

        {/* Hairline Reading Progress Bar */}
        <div className="h-[2px] w-full bg-white/5">
          <div
            className="h-full transition-[width] duration-150"
            style={{ width: `${scrollProgress * 100}%`, backgroundColor: theme.accent }}
          />
        </div>
      </header>

      {/* Main Scrollable Unboxed Editorial Canvas */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="editorial-scroll relative z-10 flex-1 overflow-y-auto"
      >
        {/* 1. CINEMATIC FULL-BLEED HERO */}
        <section className="relative flex min-h-[82dvh] w-full items-end overflow-hidden md:min-h-[88dvh]">
          {/* Ken Burns Hero Background */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="ken-burns-slow h-full w-full">
              <AtlasImage
                src={heroPhoto?.url}
                alt={destination.title}
                fallbackBg={theme.bgDeep}
                fallbackAccent={theme.accent}
              />
            </div>
            {/* Atmospheric Mood Gradient Dissolve */}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(180deg, ${theme.bgDeep}66 0%, ${theme.bg}33 38%, ${theme.bg}D8 78%, ${theme.bg} 100%)`,
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at 18% 22%, ${theme.accent}24 0%, transparent 52%)`,
              }}
            />
          </div>

          {/* Hero Typography & Metadata */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-28 pb-12 md:px-10 md:pb-16"
          >
            {/* Aymen's Signature Video-Style Stamp + Pillar */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[12px] font-semibold uppercase tracking-[0.16em] backdrop-blur-md"
                style={{
                  backgroundColor: `${theme.bgDeep}99`,
                  borderColor: `${theme.accent}66`,
                  color: theme.accent,
                }}
              >
                {destination.stamp}
              </span>
              <span
                className="rounded-full border px-3 py-1.5 font-mono text-[12px] uppercase tracking-[0.15em] backdrop-blur-md"
                style={{
                  backgroundColor: `${theme.bgDeep}70`,
                  borderColor: theme.border,
                  color: theme.text,
                }}
              >
                {destination.pillar}
              </span>
            </div>

            <h1 className="mt-5 max-w-4xl font-editorial text-4xl font-medium leading-[1.04] tracking-tight sm:text-5xl md:text-7xl">
              {destination.storyTitle}
            </h1>

            <p
              className="mt-5 max-w-2xl font-editorial text-lg italic leading-relaxed sm:text-xl md:text-2xl"
              style={{ color: theme.muted }}
            >
              {destination.storySubtitle}
            </p>

            {/* Telemetry Metadata Strip */}
            <div
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t pt-5 font-mono text-[12px] uppercase tracking-[0.14em]"
              style={{ borderColor: theme.border, color: theme.muted }}
            >
              <span className="inline-flex items-center gap-2">
                <Compass className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                {destination.coordinatesLabel}
              </span>
              <span className="inline-flex items-center gap-2">
                <Mountain className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                Elev. {destination.elevation}
              </span>
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                {destination.seasonLabel}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                {destination.readingTime}
              </span>
            </div>
          </motion.div>
        </section>

        {/* 2. FIRST-PERSON FIELD STORY & MARGIN FIELD NOTES */}
        <section className="mx-auto max-w-6xl px-5 py-12 md:px-10 md:py-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Editorial Narrative Column */}
            <div className="space-y-6 lg:col-span-7">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-10" style={{ backgroundColor: theme.accent }} />
                <span
                  className="font-mono text-[12px] uppercase tracking-[0.2em]"
                  style={{ color: theme.accent }}
                >
                  Field Dispatch · By Aymen Mohammed
                </span>
              </div>

              {destination.storyParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={`text-[16.5px] leading-[1.85] md:text-[18px] ${
                    idx === 0 ? 'editorial-dropcap' : ''
                  }`}
                  style={{
                    color: idx === 0 ? theme.text : `${theme.text}E2`,
                  }}
                >
                  {paragraph}
                </p>
              ))}

              {destination.verificationNote && (
                <p
                  className="border-l-2 pl-4 font-mono text-[12px] leading-relaxed"
                  style={{ borderColor: `${theme.accent}70`, color: theme.muted }}
                >
                  Field provenance: {destination.verificationNote}
                </p>
              )}
            </div>

            {/* Asymmetric Margin Field Notes Dossier */}
            <aside className="lg:col-span-5">
              <div
                className="rounded-3xl border p-6 backdrop-blur-md md:p-7"
                style={{
                  backgroundColor: `${theme.surface}B8`,
                  borderColor: theme.border,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-[12px] font-semibold uppercase tracking-[0.2em]"
                    style={{ color: theme.accent }}
                  >
                    Guide&apos;s Field Notes
                  </span>
                  <span className="font-mono text-[12px]" style={{ color: theme.muted }}>
                    {destination.region}
                  </span>
                </div>

                <dl className="mt-5 divide-y" style={{ borderColor: theme.border }}>
                  {destination.fieldNotes.map((note, idx) => (
                    <div
                      key={idx}
                      className="py-3.5 first:pt-0 last:pb-0"
                      style={{ borderColor: theme.border }}
                    >
                      <dt
                        className="font-mono text-[12px] uppercase tracking-[0.16em]"
                        style={{ color: theme.muted }}
                      >
                        {note.label}
                      </dt>
                      <dd className="mt-1 text-[14px] leading-relaxed" style={{ color: theme.text }}>
                        {note.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </aside>
          </div>
        </section>

        {/* 3. FLUID PHOTO JOURNEY (ZERO BOXED GRIDS — CINEMATIC SEQUENCE VIEWER) */}
        {photos.length > 0 && (
          <section className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-14">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span
                  className="font-mono text-[12px] uppercase tracking-[0.2em]"
                  style={{ color: theme.accent }}
                >
                  Visual Field Sequence
                </span>
                <h2 className="mt-1.5 font-editorial text-3xl font-medium md:text-4xl">
                  Frames from {destination.shortName}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="mr-2 font-mono text-[12px]" style={{ color: theme.muted }}>
                  {String(photoIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
                </span>
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => stepPhoto(-1)}
                      aria-label="Previous photograph"
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors hover:bg-white/10"
                      style={{ borderColor: theme.border }}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepPhoto(1)}
                      aria-label="Next photograph"
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors hover:bg-white/10"
                      style={{ borderColor: theme.border }}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open fullscreen photo lightbox"
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 font-mono text-[12px] uppercase tracking-[0.12em] transition-colors hover:bg-white/10"
                  style={{ borderColor: theme.border }}
                >
                  <Maximize2 className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                  <span className="hidden sm:inline">Lightbox</span>
                </button>
              </div>
            </div>

            {/* Wide-Bleed Animated Frame Stage */}
            <div
              className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border bg-black/40 shadow-[0_32px_70px_rgba(0,0,0,0.45)] md:aspect-[16/9]"
              style={{ borderColor: theme.border }}
            >
              <AnimatePresence mode="wait" custom={photoDirection}>
                {activePhoto && (
                  <motion.div
                    key={activePhoto.id}
                    custom={photoDirection}
                    initial={{ opacity: 0, x: photoDirection * 42, scale: 1.04 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: photoDirection * -36, scale: 0.98 }}
                    transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => setLightboxOpen(true)}
                    className="absolute inset-0 cursor-zoom-in"
                  >
                    <AtlasImage
                      src={activePhoto.url}
                      alt={activePhoto.caption}
                      fallbackBg={theme.bgDeep}
                      fallbackAccent={theme.accent}
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Progress Bars Along Top of Frame */}
              {photos.length > 1 && (
                <div className="absolute left-4 right-4 top-4 z-20 flex gap-2">
                  {photos.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPhotoDirection(idx >= photoIndex ? 1 : -1);
                        setPhotoIndex(idx);
                      }}
                      aria-label={`View photo ${idx + 1}`}
                      className="h-1 flex-1 cursor-pointer overflow-hidden rounded-full bg-white/25"
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: idx === photoIndex ? '100%' : idx < photoIndex ? '100%' : '0%',
                          backgroundColor: idx === photoIndex ? theme.accent : 'rgba(255,255,255,0.55)',
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Caption Overlay Bottom */}
              {activePhoto && (
                <div className="pointer-events-none absolute bottom-4 left-5 right-5 z-20 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <p className="max-w-2xl text-[14px] leading-relaxed text-[#FAF4EA] sm:text-[15px]">
                    {activePhoto.caption}
                  </p>
                  {activePhoto.locationNote && (
                    <span className="shrink-0 font-mono text-[12px] uppercase tracking-[0.14em] text-[#FAF4EA]/75">
                      {activePhoto.locationNote}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Thumbnail Filmstrip Selector */}
            {photos.length > 1 && (
              <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1">
                {photos.map((p, idx) => {
                  const isCurrent = idx === photoIndex;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPhotoDirection(idx >= photoIndex ? 1 : -1);
                        setPhotoIndex(idx);
                      }}
                      className={`relative h-16 w-28 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-all sm:h-20 sm:w-36 ${
                        isCurrent ? 'opacity-100 scale-[1.02]' : 'opacity-55 hover:opacity-85'
                      }`}
                      style={{
                        borderColor: isCurrent ? theme.accent : 'transparent',
                      }}
                    >
                      <AtlasImage
                        src={p.url}
                        alt={p.caption}
                        fallbackBg={theme.bgDeep}
                        fallbackAccent={theme.accent}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* 4. VIDEO DISPATCHES (YOUTUBE SHORTS / TIKTOK / REELS) */}
        {destination.videos.length > 0 && (
          <section className="mx-auto max-w-6xl px-5 py-10 md:px-10 md:py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span
                  className="font-mono text-[12px] uppercase tracking-[0.2em]"
                  style={{ color: theme.accent }}
                >
                  Motion &amp; Field Reels
                </span>
                <h2 className="mt-1.5 font-editorial text-3xl font-medium md:text-4xl">
                  Video Dispatches from the Road
                </h2>
              </div>
              <a
                href={AYMEN_PROFILE.links.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-[0.14em] transition-opacity hover:opacity-80"
                style={{ color: theme.accent }}
              >
                @aymensurvival on YouTube &amp; TikTok
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {destination.videos.map((video) => (
                <VideoDispatchCard
                  key={video.id}
                  video={video}
                  posterUrl={heroPhoto?.url}
                  accent={theme.accent}
                  surface={theme.surface}
                  border={theme.border}
                  text={theme.text}
                  muted={theme.muted}
                />
              ))}
            </div>
          </section>
        )}

        {/* 5. ORGANIC "WALK THIS ROUTE WITH AYMEN" BRIDGE (NON-SALESY FROSTED GLASS) */}
        <section className="mx-auto max-w-6xl px-5 py-10 md:px-10 md:py-16">
          <div
            className="relative overflow-hidden rounded-[2rem] border p-7 backdrop-blur-xl md:p-11"
            style={{
              background: `linear-gradient(135deg, ${theme.surface}EE 0%, ${theme.surfaceElevated}CC 100%)`,
              borderColor: `${theme.accent}42`,
            }}
          >
            {/* Subtle radial glow */}
            <div
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl"
              style={{ backgroundColor: `${theme.accent}24` }}
            />

            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[12px] uppercase tracking-[0.16em]"
                  style={{ borderColor: `${theme.accent}48`, color: theme.accent, backgroundColor: `${theme.bgDeep}66` }}
                >
                  <Sparkles className="h-3 w-3" />
                  Ethiopian Adventure Tour · Led by Aymen
                </div>

                <h2 className="mt-4 font-editorial text-3xl font-medium leading-tight md:text-4xl">
                  Walk {destination.shortName} With Me
                </h2>

                <p className="mt-3 text-[15.5px] leading-relaxed" style={{ color: theme.muted }}>
                  {destination.tourNote}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em]">
                  {['Private', 'Group', 'Custom', 'Companies'].map((tier) => (
                    <span
                      key={tier}
                      className="rounded-full border px-3 py-1"
                      style={{ borderColor: theme.border, color: theme.text }}
                    >
                      {tier}
                    </span>
                  ))}
                  {destination.tourSuggestedDuration && (
                    <span
                      className="rounded-full px-3 py-1"
                      style={{ backgroundColor: `${theme.accent}22`, color: theme.accent }}
                    >
                      {destination.tourSuggestedDuration}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-5">
                <a
                  href={whatsappTripHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 rounded-2xl px-6 py-4 text-[14px] font-semibold shadow-lg transition-transform hover:scale-[1.015]"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  <MessageCircle className="h-4.5 w-4.5" />
                  <span>Message Aymen on WhatsApp</span>
                </a>

                <a
                  href={AYMEN_PROFILE.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 rounded-2xl border px-6 py-3.5 text-[13.5px] font-medium transition-colors hover:bg-white/10"
                  style={{ borderColor: theme.border, color: theme.text }}
                >
                  <Send className="h-4 w-4" style={{ color: theme.accent }} />
                  <span>Chat on Telegram ({AYMEN_PROFILE.telegramHandle})</span>
                </a>

                <p className="text-center font-mono text-[12px] tracking-[0.1em]" style={{ color: theme.muted }}>
                  Direct line: {AYMEN_PROFILE.whatsappNumberDisplay} · No agencies or middlemen
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FLUID TRAIL FOOTER NAVIGATION */}
        <footer
          className="mt-8 border-t"
          style={{ borderColor: theme.border, backgroundColor: theme.bgDeep }}
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 md:grid-cols-2">
            <button
              type="button"
              onClick={onClose}
              className="group flex cursor-pointer flex-col justify-between gap-4 border-b p-8 text-left transition-colors hover:bg-white/[0.04] md:border-b-0 md:border-r md:p-12"
              style={{ borderColor: theme.border }}
            >
              <span
                className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.16em]"
                style={{ color: theme.muted }}
              >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                Return to Parchment Map
              </span>
              <div>
                <h3 className="font-editorial text-2xl font-medium md:text-3xl">
                  Zoom Out to Ethiopia
                </h3>
                <p className="mt-1 text-[13.5px]" style={{ color: theme.muted }}>
                  Explore all {ordered.length} expedition stops along Aymen&apos;s trail.
                </p>
              </div>
            </button>

            {nextDest && (
              <button
                type="button"
                onClick={() => onNavigateDestination(nextDest)}
                className="group relative flex cursor-pointer flex-col justify-between gap-4 overflow-hidden p-8 text-left md:p-12"
              >
                {/* Subtle hover teaser backdrop of next stop */}
                <div className="pointer-events-none absolute inset-0 opacity-20 transition-opacity duration-500 group-hover:opacity-35">
                  <AtlasImage
                    src={
                      (nextDest.photos.find((p) => p.id === nextDest.hoverPhotoId) ??
                        nextDest.photos[0])?.url
                    }
                    alt={nextDest.title}
                    fallbackBg={MOOD_THEMES[nextDest.mood].bg}
                    fallbackAccent={MOOD_THEMES[nextDest.mood].accent}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(90deg, ${theme.bgDeep}EE 0%, ${theme.bgDeep}88 100%)`,
                    }}
                  />
                </div>

                <span
                  className="relative z-10 inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.16em]"
                  style={{ color: theme.accent }}
                >
                  Next Stop on the Trail · {String(nextDest.order).padStart(2, '0')}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
                <div className="relative z-10">
                  <h3 className="font-editorial text-2xl font-medium md:text-3xl">
                    {nextDest.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-[13.5px]" style={{ color: theme.muted }}>
                    {nextDest.hoverHook}
                  </p>
                </div>
              </button>
            )}
          </div>
        </footer>
      </div>

      {/* FULL-SCREEN PHOTO LIGHTBOX */}
      <AnimatePresence>
        {lightboxOpen && activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/95 p-4 backdrop-blur-xl md:p-10"
            onClick={() => setLightboxOpen(false)}
          >
            <div className="absolute left-5 right-5 top-5 flex items-center justify-between">
              <span className="font-mono text-[12px] uppercase tracking-[0.16em] text-white/75">
                {destination.title} · {photoIndex + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close lightbox"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className="relative flex max-h-[78dvh] w-full max-w-6xl items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepPhoto(-1)}
                  aria-label="Previous photo"
                  className="absolute left-2 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:bg-black/80 md:-left-14"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <motion.img
                key={activePhoto.id}
                src={activePhoto.url}
                alt={activePhoto.caption}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="max-h-[76dvh] max-w-full rounded-2xl object-contain shadow-2xl"
              />

              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepPhoto(1)}
                  aria-label="Next photo"
                  className="absolute right-2 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:bg-black/80 md:-right-14"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="mt-5 max-w-2xl text-center" onClick={(e) => e.stopPropagation()}>
              <p className="text-[14.5px] text-white/90">{activePhoto.caption}</p>
              {activePhoto.locationNote && (
                <p className="mt-1 font-mono text-[12px] uppercase tracking-[0.16em] text-white/55">
                  {activePhoto.locationNote}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
