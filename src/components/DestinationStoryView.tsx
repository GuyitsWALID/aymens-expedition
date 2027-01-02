'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  MessageCircle,
  Play,
  Send,
  X,
} from 'lucide-react';
import type { Destination, VideoLink } from '../types/atlas';
import { MOOD_THEMES } from '../data/moodThemes';
import { AYMEN_PROFILE, buildWhatsAppLink } from '../data/starterDestinations';
import { parseVideoUrl } from '../lib/videoParser';
import { AtlasImage } from './AtlasImage';
import { MadeByBadge } from './MadeByBadge';

interface DestinationStoryViewProps {
  destination: Destination;
  allDestinations: Destination[];
  onClose: () => void;
  onNavigateDestination: (next: Destination) => void;
}

function VideoDispatchItem({
  video,
  posterUrl,
  accent,
  border,
  text,
  muted,
}: {
  video: VideoLink;
  posterUrl?: string;
  accent: string;
  border: string;
  text: string;
  muted: string;
}) {
  const parsed = useMemo(() => parseVideoUrl(video.url, video.platform), [video.url, video.platform]);
  const [playingEmbed, setPlayingEmbed] = useState(false);

  const canInlineEmbed = Boolean(
    parsed.embedUrl && (parsed.platform === 'youtube' || parsed.platform === 'tiktok')
  );

  return (
    <article className="group flex flex-col">
      <div
        className={`relative w-full overflow-hidden rounded-xl border bg-[#10261f] ${
          parsed.isVertical ? 'aspect-[9/14] max-h-[440px]' : 'aspect-video'
        }`}
        style={{ borderColor: border }}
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
              fallbackBg="#10261f"
              fallbackAccent={accent}
              className="transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081c15]/75 via-transparent to-[#081c15]/25" />

            <div className="absolute inset-0 flex items-center justify-center">
              {canInlineEmbed ? (
                <button
                  type="button"
                  onClick={() => setPlayingEmbed(true)}
                  aria-label={`Play ${video.title}`}
                  className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#103b32] shadow-lg backdrop-blur-sm transition-transform duration-200 hover:scale-105"
                >
                  <Play className="ml-0.5 h-6 w-6 fill-current" />
                </button>
              ) : (
                <a
                  href={parsed.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${video.title} on ${parsed.platformLabel}`}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-[#103b32] shadow-lg backdrop-blur-sm transition-transform duration-200 hover:scale-105"
                >
                  <ExternalLink className="h-5 w-5" />
                </a>
              )}
            </div>

            {video.duration && (
              <span className="absolute bottom-3 right-3 rounded bg-black/65 px-2 py-0.5 font-mono text-[11px] text-white">
                {video.duration}
              </span>
            )}
          </>
        )}
      </div>

      {/* Quiet editorial caption below the frame */}
      <div className="mt-3.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[12px]" style={{ color: muted }}>
          <span className="font-medium">{parsed.platformLabel}</span>
          {video.viewsNote && <span>{video.viewsNote}</span>}
        </div>

        <h3 className="font-editorial text-[19px] font-medium leading-snug" style={{ color: text }}>
          {video.title}
        </h3>

        {video.note && (
          <p className="text-[14px] leading-relaxed" style={{ color: muted }}>
            {video.note}
          </p>
        )}

        <div className="flex items-center gap-4 pt-1 text-[13px] font-semibold">
          {canInlineEmbed && !playingEmbed && (
            <button
              type="button"
              onClick={() => setPlayingEmbed(true)}
              className="cursor-pointer transition-opacity hover:opacity-75"
              style={{ color: accent }}
            >
              Play here
            </button>
          )}
          {playingEmbed && (
            <button
              type="button"
              onClick={() => setPlayingEmbed(false)}
              className="cursor-pointer transition-opacity hover:opacity-75"
              style={{ color: muted }}
            >
              Close player
            </button>
          )}
          <a
            href={parsed.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition-opacity hover:opacity-75"
            style={{ color: text }}
          >
            Watch on {parsed.platformLabel.split(' ')[0]}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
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

  const ordered = useMemo(
    () => [...allDestinations].sort((a, b) => a.order - b.order),
    [allDestinations]
  );
  const currentIdx = ordered.findIndex((d) => d.id === destination.id);
  const nextDest = ordered.length > 1 ? ordered[(currentIdx + 1) % ordered.length] : null;
  const prevDest =
    ordered.length > 1 ? ordered[(currentIdx - 1 + ordered.length) % ordered.length] : null;

  const photos = useMemo(() => {
    const seen = new Set<string>();
    const combined = [...destination.photos, ...(destination.galleryPhotos ?? [])];
    return combined.filter((p) => {
      if (!p?.url || seen.has(p.url)) return false;
      seen.add(p.url);
      return true;
    });
  }, [destination.photos, destination.galleryPhotos]);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [photoDirection, setPhotoDirection] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);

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
    `Selam Aymen! I just read your ${destination.title} story on Aymen's Expedition. I'd love to plan a trip that includes ${destination.shortName} with Ethiopian Adventure Tour.`
  );

  return (
    <motion.div
      key={`story-overlay-${destination.id}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      style={{ backgroundColor: theme.bg, color: theme.text }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
    >
      {/* Clean Editorial Top Navigation Bar (Minimal, Translucent, Zero Pill Clutter) */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: `${theme.bg}E6`,
          borderColor: theme.border,
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-8">
          <button
            type="button"
            onClick={onClose}
            className="group inline-flex cursor-pointer items-center gap-2 text-[14px] font-semibold transition-opacity hover:opacity-70"
            style={{ color: theme.text }}
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Map</span>
          </button>

          <div
            className="hidden items-center gap-2 text-[13px] md:flex"
            style={{ color: theme.muted }}
          >
            <span className="font-mono text-[12px]">
              {String(destination.order).padStart(2, '0')} / {String(ordered.length).padStart(2, '0')}
            </span>
            <span>·</span>
            <span className="font-semibold" style={{ color: theme.text }}>
              {destination.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {prevDest && (
              <button
                type="button"
                onClick={() => onNavigateDestination(prevDest)}
                aria-label={`Previous stop: ${prevDest.title}`}
                className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors hover:bg-black/[0.04] sm:inline-flex"
                style={{ borderColor: theme.border, color: theme.muted }}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            {nextDest && (
              <button
                type="button"
                onClick={() => onNavigateDestination(nextDest)}
                className="group inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13.5px] font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <span className="hidden sm:inline">Next: {nextDest.shortName}</span>
                <span className="sm:hidden">Next</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            )}
          </div>
        </div>

        {/* Hairline Reading Progress Bar */}
        <div className="h-[2px] w-full" style={{ backgroundColor: `${theme.accent}18` }}>
          <div
            className="h-full transition-[width] duration-150"
            style={{ width: `${scrollProgress * 100}%`, backgroundColor: theme.accent }}
          />
        </div>
      </header>

      {/* Main Scrollable Editorial Article */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="editorial-scroll relative z-10 flex-1 overflow-y-auto"
      >
        {/* 1. CLEAN FULL-BLEED PHOTOGRAPHIC HERO */}
        <section className="relative flex min-h-[72dvh] w-full items-end overflow-hidden bg-[#10261f] md:min-h-[82dvh]">
          <div className="absolute inset-0 overflow-hidden">
            <div className="ken-burns-slow h-full w-full">
              <AtlasImage
                src={heroPhoto?.url}
                alt={destination.title}
                fallbackBg="#10261f"
                fallbackAccent={theme.accent}
              />
            </div>
            {/* Clean editorial lower scrim so headline reads crisply without muddying the sky */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(8, 28, 21, 0.14) 0%, rgba(8, 28, 21, 0.08) 42%, rgba(8, 28, 21, 0.68) 82%, rgba(8, 28, 21, 0.88) 100%)',
              }}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-auto w-full max-w-5xl px-5 pt-24 pb-10 text-white md:px-10 md:pb-16"
          >
            <p className="font-mono text-[12px] tracking-[0.12em] text-white/80">
              {destination.region} · {destination.elevation} · {destination.coordinatesLabel}
            </p>

            <h1 className="mt-3 max-w-4xl font-editorial text-4xl font-medium leading-[1.06] tracking-tight text-white sm:text-5xl md:text-6xl">
              {destination.storyTitle}
            </h1>

            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-white/85 md:text-[19px]">
              {destination.storySubtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-white/75">
              <span>By Aymen Mohammed</span>
              <span>·</span>
              <span>{destination.seasonLabel}</span>
              <span>·</span>
              <span>{destination.readingTime}</span>
              <span>·</span>
              <span>{destination.pillar}</span>
            </div>
          </motion.div>
        </section>

        {/* 2. PRINT-MAGAZINE TWO-COLUMN FIELD ESSAY & BORDERLESS MARGIN NOTES */}
        <section className="mx-auto max-w-5xl px-5 py-14 md:px-10 md:py-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* First-Person Travel Narrative */}
            <div className="space-y-6 lg:col-span-8">
              {destination.storyParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={`text-[17px] leading-[1.85] md:text-[18.5px] ${
                    idx === 0 ? 'editorial-dropcap' : ''
                  }`}
                  style={{ color: idx === 0 ? theme.text : `${theme.text}E6` }}
                >
                  {paragraph}
                </p>
              ))}

              {destination.verificationNote && (
                <p
                  className="border-l-2 pl-4 text-[13px] leading-relaxed"
                  style={{ borderColor: theme.accent, color: theme.muted }}
                >
                  {destination.verificationNote}
                </p>
              )}
            </div>

            {/* Quiet Margin Notes Column (No chunky rounded card box) */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 border-t-2 pt-5" style={{ borderColor: theme.accent }}>
                <h2
                  className="font-editorial text-[20px] font-medium"
                  style={{ color: theme.text }}
                >
                  Field Notes
                </h2>
                <p className="mt-1 text-[13px]" style={{ color: theme.muted }}>
                  {destination.region}
                </p>

                <dl className="mt-5 divide-y" style={{ borderColor: theme.border }}>
                  {destination.fieldNotes.map((note, idx) => (
                    <div
                      key={idx}
                      className="py-3.5 first:pt-0 last:pb-0"
                      style={{ borderColor: theme.border }}
                    >
                      <dt
                        className="text-[12px] font-semibold uppercase tracking-[0.08em]"
                        style={{ color: theme.accent }}
                      >
                        {note.label}
                      </dt>
                      <dd className="mt-1 text-[14.5px] leading-relaxed" style={{ color: theme.text }}>
                        {note.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </aside>
          </div>
        </section>

        {/* 3. CLEAN PHOTOGRAPHIC SEQUENCE (CAPTIONS BELOW PHOTO — LET THE IMAGE BREATHE) */}
        {photos.length > 0 && (
          <section
            className="border-t py-14 md:py-20"
            style={{ borderColor: theme.border, backgroundColor: theme.bgDeep }}
          >
            <div className="mx-auto max-w-5xl px-5 md:px-10">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-medium md:text-3xl">
                    Photographs from {destination.shortName}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <span className="mr-1 font-mono text-[12px]" style={{ color: theme.muted }}>
                    {String(photoIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
                  </span>
                  {photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => stepPhoto(-1)}
                        aria-label="Previous photograph"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border bg-white/75 transition-colors hover:bg-white"
                        style={{ borderColor: theme.border, color: theme.text }}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepPhoto(1)}
                        aria-label="Next photograph"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border bg-white/75 transition-colors hover:bg-white"
                        style={{ borderColor: theme.border, color: theme.text }}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="View fullscreen"
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border bg-white/75 px-3 text-[13px] font-medium transition-colors hover:bg-white"
                    style={{ borderColor: theme.border, color: theme.text }}
                  >
                    <Maximize2 className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                    <span className="hidden sm:inline">Full view</span>
                  </button>
                </div>
              </div>

              {/* Clean Architectural Frame */}
              <div
                className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#10261f] md:aspect-[16/9]"
                style={{ borderColor: theme.border }}
              >
                <AnimatePresence mode="wait" custom={photoDirection}>
                  {activePhoto && (
                    <motion.div
                      key={activePhoto.id}
                      custom={photoDirection}
                      initial={{ opacity: 0, x: photoDirection * 32 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: photoDirection * -28 }}
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => setLightboxOpen(true)}
                      className="absolute inset-0 cursor-zoom-in"
                    >
                      <AtlasImage
                        src={activePhoto.url}
                        alt={activePhoto.caption}
                        fallbackBg="#10261f"
                        fallbackAccent={theme.accent}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Clean Editorial Caption Below the Photograph */}
              {activePhoto && (
                <div className="mt-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                  <p className="max-w-2xl text-[14.5px] leading-relaxed" style={{ color: theme.text }}>
                    {activePhoto.caption}
                    {activePhoto.url.startsWith('/gallery/') && (
                      <a className="ml-2 text-xs underline" href="/gallery/credits.html" target="_blank" rel="noreferrer">Photo credits</a>
                    )}
                  </p>
                  {activePhoto.locationNote && (
                    <span className="shrink-0 font-mono text-[12px]" style={{ color: theme.muted }}>
                      {activePhoto.locationNote}
                    </span>
                  )}
                </div>
              )}

              {/* Subtle Thumbnail Selector */}
              {photos.length > 1 && (
                <div className="no-scrollbar mt-6 flex gap-3 overflow-x-auto pb-1">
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
                        className={`relative h-16 w-28 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-all sm:h-20 sm:w-36 ${
                          isCurrent ? 'opacity-100' : 'opacity-60 hover:opacity-90'
                        }`}
                        style={{
                          borderColor: isCurrent ? theme.accent : 'transparent',
                        }}
                      >
                        <AtlasImage
                          src={p.url}
                          alt={p.caption}
                          fallbackBg="#10261f"
                          fallbackAccent={theme.accent}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 4. FIELD VIDEOS */}
        {destination.videos.length > 0 && (
          <section className="mx-auto max-w-5xl px-5 py-14 md:px-10 md:py-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-4" style={{ borderColor: theme.border }}>
              <h2 className="font-editorial text-2xl font-medium md:text-3xl">
                Video from {destination.shortName}
              </h2>
              <a
                href={AYMEN_PROFILE.links.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold transition-opacity hover:opacity-75"
                style={{ color: theme.accent }}
              >
                @aymensurvival
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {destination.videos.map((video) => (
                <VideoDispatchItem
                  key={video.id}
                  video={video}
                  posterUrl={heroPhoto?.url}
                  accent={theme.accent}
                  border={theme.border}
                  text={theme.text}
                  muted={theme.muted}
                />
              ))}
            </div>
          </section>
        )}

        {/* 5. GROUNDED, HUMAN "TRAVEL HERE WITH AYMEN" EDITORIAL STRIP (NO GLOWING ORBS OR PILL SOUP) */}
        <section
          className="border-t py-14 md:py-16"
          style={{ borderColor: theme.border, backgroundColor: theme.surface }}
        >
          <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 px-5 md:px-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: theme.accent }}>
                Ethiopian Adventure Tour · Led by Aymen
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-medium leading-tight">
                Visit {destination.shortName} with Aymen
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed" style={{ color: theme.muted }}>
                {destination.tourNote}
              </p>
              <p className="mt-3 text-[13.5px]" style={{ color: theme.muted }}>
                Private, group, custom, or company trips
                {destination.tourSuggestedDuration ? ` · ${destination.tourSuggestedDuration}` : ''} ·
                Direct line {AYMEN_PROFILE.whatsappNumberDisplay}
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-5">
              <a
                href={whatsappTripHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-[14.5px] font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <MessageCircle className="h-4 w-4" />
                Message Aymen on WhatsApp
              </a>

              <a
                href={AYMEN_PROFILE.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-[14px] font-semibold transition-colors hover:bg-black/[0.03]"
                style={{ borderColor: theme.border, color: theme.text }}
              >
                <Send className="h-4 w-4" style={{ color: theme.accent }} />
                Chat on Telegram ({AYMEN_PROFILE.telegramHandle})
              </a>
            </div>
          </div>
        </section>

        {/* 6. CLEAN SPLIT EDITORIAL FOOTER */}
        <footer
          className="border-t"
          style={{ borderColor: theme.border, backgroundColor: theme.bgDeep }}
        >
          <div className="mx-auto grid max-w-5xl grid-cols-1 md:grid-cols-2">
            <button
              type="button"
              onClick={onClose}
              className="group flex cursor-pointer flex-col justify-between gap-3 border-b px-5 py-8 text-left transition-colors hover:bg-black/[0.03] md:border-b-0 md:border-r md:px-10 md:py-10"
              style={{ borderColor: theme.border }}
            >
              <span
                className="inline-flex items-center gap-2 text-[13px] font-semibold"
                style={{ color: theme.muted }}
              >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                Return to Ethiopia Atlas
              </span>
              <span className="font-editorial text-2xl font-medium" style={{ color: theme.text }}>
                Explore all {ordered.length} stops
              </span>
            </button>

            {nextDest && (
              <button
                type="button"
                onClick={() => onNavigateDestination(nextDest)}
                className="group flex cursor-pointer flex-col justify-between gap-3 px-5 py-8 text-left transition-colors hover:bg-black/[0.03] md:px-10 md:py-10"
              >
                <span
                  className="inline-flex items-center gap-2 text-[13px] font-semibold"
                  style={{ color: theme.accent }}
                >
                  Next stop · {String(nextDest.order).padStart(2, '0')}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="font-editorial text-2xl font-medium" style={{ color: theme.text }}>
                  {nextDest.title}
                </span>
              </button>
            )}
          </div>
          <div
            className="flex justify-center border-t px-5 py-4"
            style={{ borderColor: theme.border }}
          >
            <MadeByBadge variant="editorial" />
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
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#081712]/95 p-4 backdrop-blur-lg md:p-10"
            onClick={() => setLightboxOpen(false)}
          >
            <div className="absolute left-5 right-5 top-5 flex items-center justify-between text-white">
              <span className="text-[13px] text-white/80">
                {destination.title} · {photoIndex + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen view"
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
                  className="absolute left-2 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:bg-black/75 md:-left-14"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <motion.img
                key={activePhoto.id}
                src={activePhoto.url}
                alt={activePhoto.caption}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.28 }}
                className="max-h-[76dvh] max-w-full rounded-xl object-contain shadow-2xl"
              />

              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepPhoto(1)}
                  aria-label="Next photo"
                  className="absolute right-2 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:bg-black/75 md:-right-14"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="mt-5 max-w-2xl text-center" onClick={(e) => e.stopPropagation()}>
              <p className="text-[14.5px] text-white/90">{activePhoto.caption}</p>
              {activePhoto.locationNote && (
                <p className="mt-1 font-mono text-[12px] text-white/60">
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
