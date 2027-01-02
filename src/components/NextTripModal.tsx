'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Backpack,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  FolderOpen,
  Image as ImageIcon,
  Instagram,
  MapPin,
  MessageCircle,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { Destination, OrganizedTrip, TripPhoto } from '../types/atlas';
import { AYMEN_PROFILE, buildWhatsAppLink } from '../data/starterDestinations';
import {
  formatTripDateRange,
  getCountdownLabel,
  splitTripsByDate,
} from '../data/starterTrips';
import { AtlasImage } from './AtlasImage';

interface NextTripModalProps {
  trips: OrganizedTrip[];
  destinations: Destination[];
  todayIso: string;
  initialTab?: 'next' | 'previous';
  onClose: () => void;
  onSelectDestination?: (dest: Destination) => void;
}

export function NextTripModal({
  trips,
  destinations,
  todayIso,
  initialTab = 'next',
  onClose,
  onSelectDestination,
}: NextTripModalProps) {
  const { upcoming, previous } = useMemo(
    () => splitTripsByDate(trips, todayIso),
    [trips, todayIso]
  );

  const [activeTab, setActiveTab] = useState<'next' | 'previous'>(initialTab);
  const [selectedUpcomingId, setSelectedUpcomingId] = useState<string>(
    upcoming[0]?.id ?? ''
  );
  const [openFolderId, setOpenFolderId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{
    photos: TripPhoto[];
    index: number;
    heading: string;
  } | null>(null);

  const activeUpcoming =
    upcoming.find((t) => t.id === selectedUpcomingId) ?? upcoming[0] ?? null;
  const openFolder =
    previous.find((t) => t.id === openFolderId) ?? null;

  const stepLightbox = useCallback((delta: number) => {
    setLightbox((prev) => {
      if (!prev || prev.photos.length <= 1) return prev;
      return {
        ...prev,
        index: (prev.index + delta + prev.photos.length) % prev.photos.length,
      };
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightbox) {
          setLightbox(null);
        } else if (openFolderId) {
          setOpenFolderId(null);
        } else {
          onClose();
        }
      } else if (lightbox && e.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (lightbox && e.key === 'ArrowLeft') {
        stepLightbox(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, openFolderId, onClose, stepLightbox]);

  const linkedDest = activeUpcoming?.destinationId
    ? destinations.find((d) => d.id === activeUpcoming.destinationId) ?? null
    : null;

  const renderPreviousFoldersGrid = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#FFBD54]">
            Organized Trip Archive
          </p>
          <h3 className="mt-0.5 font-editorial text-xl font-medium text-white sm:text-2xl">
            Previous Trip Folders ({previous.length})
          </h3>
        </div>
        <p className="text-[12.5px] text-white/70">
          Open any folder to browse real photos from past group trips
        </p>
      </div>

      {previous.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.04] p-8 text-center text-[13.5px] text-white/75">
          No previous trip folders archived yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {previous.map((folder) => {
            const previewPhotos = folder.photos.slice(0, 3);
            const cover = folder.bannerUrl || previewPhotos[0]?.url;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => {
                  setOpenFolderId(folder.id);
                  setActiveTab('previous');
                }}
                className="group relative flex cursor-pointer flex-col text-left transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-[#FFBD54]"
              >
                {/* Tactile folder tab lip */}
                <div className="ml-3 h-3 w-20 rounded-t-lg border-x border-t border-white/22 bg-[#14372E]/70 transition-colors group-hover:bg-[#1C4D40]/85" />

                {/* Folder Body */}
                <div className="flex flex-1 flex-col overflow-hidden rounded-2xl rounded-tl-md border border-white/20 bg-[#0B251E]/60 p-3 shadow-[0_14px_34px_rgba(3,14,11,0.34)] backdrop-blur-md transition-all group-hover:border-[#FFBD54]/55 group-hover:bg-[#0E3128]/72">
                  {/* Stacked Photo Peek inside Folder */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#091C16]">
                    {cover && (
                      <AtlasImage
                        src={cover}
                        alt={folder.title}
                        loading="lazy"
                        fallbackBg="#091C16"
                        fallbackAccent="#FFBD54"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061510]/85 via-transparent to-[#061510]/20" />

                    {/* Photo count pill */}
                    <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#071B15]/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                      <ImageIcon className="h-3 w-3 text-[#FFBD54]" />
                      {folder.photos.length}
                    </span>

                    {/* Mini thumbnail strip peek at bottom-left */}
                    {previewPhotos.length > 1 && (
                      <div className="absolute bottom-2 left-2 flex -space-x-1.5">
                        {previewPhotos.map((p) => (
                          <span
                            key={p.id}
                            className="h-6 w-6 overflow-hidden rounded-md border border-white/75 bg-[#0A2019] shadow-sm"
                          >
                            <img
                              src={p.url}
                              alt=""
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Folder Metadata */}
                  <div className="mt-3 flex flex-1 flex-col justify-between">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FFBD54]">
                        {formatTripDateRange(folder.startDate, folder.endDate)}
                      </p>
                      <h4 className="mt-1 line-clamp-2 font-editorial text-[16px] font-medium leading-snug text-white">
                        {folder.title}
                      </h4>
                      <p className="mt-1 truncate text-[12px] text-white/70">
                        {folder.destinationLabel}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[11.5px] font-semibold text-[#91D9B0]">
                      <span className="inline-flex items-center gap-1">
                        <FolderOpen className="h-3.5 w-3.5" />
                        Open Folder
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Next Trip and Previous Organized Trips"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120E]/42 p-2.5 backdrop-blur-[4px] sm:p-5"
    >
      <motion.section
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 14, scale: 0.97 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        style={{
          background:
            'radial-gradient(80% 60% at 50% 0%, rgba(145, 217, 176, 0.14), transparent 72%), rgba(7, 25, 20, 0.56)',
          backdropFilter: 'blur(20px) saturate(145%)',
          WebkitBackdropFilter: 'blur(20px) saturate(145%)',
        }}
        className="relative flex max-h-[90dvh] w-full max-w-[920px] flex-col overflow-hidden rounded-[26px] border border-white/24 text-[#F6FAF4] shadow-[0_30px_90px_rgba(3,14,11,0.56)]"
      >
        {/* TOP GLASS HEADER */}
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-white/14 bg-[#071C16]/35 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-1 rounded-full border border-white/18 bg-black/25 p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('next');
                setOpenFolderId(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all sm:text-[13px] ${
                activeTab === 'next'
                  ? 'bg-[#F7FBF5] text-[#103B32] shadow-sm'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  upcoming.length > 0 ? 'bg-[#FFBD54] shadow-[0_0_8px_#FFBD54]' : 'bg-white/40'
                }`}
              />
              Next Trip
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('previous');
                setOpenFolderId(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all sm:text-[13px] ${
                activeTab === 'previous'
                  ? 'bg-[#F7FBF5] text-[#103B32] shadow-sm'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>Previous Trips ({previous.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Next Trip modal"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/22 bg-black/25 text-white transition-colors hover:bg-white/18"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* SCROLLABLE BODY */}
        <div className="editorial-scroll flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">
          {/* TAB 1: NEXT TRIP */}
          {activeTab === 'next' && (
            <>
              {activeUpcoming ? (
                <div className="space-y-6">
                  {/* Multiple upcoming departures pill bar (if Aymen posts >1 future trip) */}
                  {upcoming.length > 1 && (
                    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                      {upcoming.map((t) => {
                        const isPicked = t.id === activeUpcoming.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setSelectedUpcomingId(t.id)}
                            className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                              isPicked
                                ? 'border-[#FFBD54] bg-[#FFBD54]/20 text-[#FFF4DC]'
                                : 'border-white/16 bg-white/[0.06] text-white/75 hover:text-white'
                            }`}
                          >
                            {formatTripDateRange(t.startDate, t.endDate)} · {t.title}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* IG-STYLE EXPEDITION POSTER BANNER */}
                  <div className="relative overflow-hidden rounded-2xl border border-white/22 bg-[#081A14] shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
                    <div className="relative aspect-[4/3] w-full sm:aspect-[21/10]">
                      <AtlasImage
                        src={activeUpcoming.bannerUrl || activeUpcoming.photos[0]?.url}
                        alt={activeUpcoming.title}
                        fallbackBg="#081A14"
                        fallbackAccent="#FFBD54"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05140F]/95 via-[#05140F]/45 to-[#05140F]/25" />

                      {/* Poster Top Stamps */}
                      <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2 sm:inset-x-6 sm:top-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFBD54] px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#0E241C]">
                            <Sparkles className="h-3 w-3" />
                            {getCountdownLabel(activeUpcoming, todayIso)}
                          </span>
                          {activeUpcoming.editionBadge && (
                            <span className="rounded-full border border-white/25 bg-black/40 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-md">
                              {activeUpcoming.editionBadge}
                            </span>
                          )}
                        </div>

                        {activeUpcoming.instagramPostUrl && (
                          <a
                            href={activeUpcoming.instagramPostUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/45 px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#103B32]"
                          >
                            <Instagram className="h-3.5 w-3.5 text-[#FFBD54]" />
                            IG Trip Post
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>

                      {/* Poster Bottom Typography */}
                      <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6">
                        <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#91D9B0]">
                          <MapPin className="h-3.5 w-3.5 text-[#FFBD54]" />
                          {activeUpcoming.destinationLabel}
                        </p>
                        <h2 className="mt-1 font-editorial text-2xl font-medium leading-tight text-white drop-shadow sm:text-4xl">
                          {activeUpcoming.title}
                        </h2>

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] font-medium text-white/90">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#FFBD54]" />
                            {formatTripDateRange(activeUpcoming.startDate, activeUpcoming.endDate)}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#FFBD54]" />
                            {activeUpcoming.durationLabel}
                          </span>
                          {activeUpcoming.departureCity && (
                            <span className="inline-flex items-center gap-1.5">
                              <Compass className="h-3.5 w-3.5 text-[#FFBD54]" />
                              {activeUpcoming.departureCity}
                            </span>
                          )}
                          {activeUpcoming.spotsLabel && (
                            <span className="inline-flex items-center gap-1.5">
                              <Users className="h-3.5 w-3.5 text-[#FFBD54]" />
                              {activeUpcoming.spotsLabel}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Overview + Highlights */}
                  <div className="space-y-3">
                    <p className="text-[14.5px] leading-relaxed text-white/90 sm:text-[15px]">
                      {activeUpcoming.summary}
                    </p>
                    {activeUpcoming.priceLabel && (
                      <p className="inline-flex items-center gap-2 rounded-xl border border-[#FFBD54]/30 bg-[#FFBD54]/12 px-3.5 py-2 text-[12.5px] font-semibold text-[#FFE5B0]">
                        <span>Trip Rate:</span>
                        <span>{activeUpcoming.priceLabel}</span>
                      </p>
                    )}
                    {activeUpcoming.highlights.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {activeUpcoming.highlights.map((hl) => (
                          <span
                            key={hl}
                            className="rounded-full border border-white/16 bg-white/[0.08] px-3 py-1 text-[12px] text-white/90"
                          >
                            ✦ {hl}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* TWO-COLUMN: WHAT'S INCLUDED + WHAT TO BRING */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-white/16 bg-white/[0.07] p-4 sm:p-5">
                      <h3 className="flex items-center gap-2 font-editorial text-lg font-medium text-white">
                        <CheckCircle2 className="h-4.5 w-4.5 text-[#91D9B0]" />
                        What&apos;s Included
                      </h3>
                      <ul className="mt-3 space-y-2 text-[13.5px] leading-snug text-white/88">
                        {activeUpcoming.included.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#91D9B0]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-white/16 bg-white/[0.07] p-4 sm:p-5">
                      <h3 className="flex items-center gap-2 font-editorial text-lg font-medium text-white">
                        <Backpack className="h-4.5 w-4.5 text-[#FFBD54]" />
                        What to Bring
                      </h3>
                      <ul className="mt-3 space-y-2 text-[13.5px] leading-snug text-white/88">
                        {activeUpcoming.whatToBring.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFBD54]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* TRIP ASSETS / PHOTO PREVIEW STRIP */}
                  {activeUpcoming.photos.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-editorial text-lg font-medium text-white">
                          Trip Assets &amp; Field Previews
                        </h3>
                        <span className="font-mono text-[11px] text-white/65">
                          {activeUpcoming.photos.length} photos · Click to enlarge
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
                        {activeUpcoming.photos.map((photo, idx) => (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() =>
                              setLightbox({
                                photos: activeUpcoming.photos,
                                index: idx,
                                heading: activeUpcoming.title,
                              })
                            }
                            className="group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-xl border border-white/18 bg-[#081A14]"
                          >
                            <AtlasImage
                              src={photo.url}
                              alt={photo.caption}
                              loading="lazy"
                              fallbackBg="#081A14"
                              fallbackAccent="#FFBD54"
                            />
                            <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* BOOKING ACTIONS + LINK TO PREVIOUS TRIPS */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/14 pt-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={buildWhatsAppLink(
                          `Selam Aymen! I want to reserve a spot on "${activeUpcoming.title}" (${formatTripDateRange(activeUpcoming.startDate, activeUpcoming.endDate)}). Please share availability & details!`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-[#FFBD54] px-5 py-2.5 text-[13.5px] font-bold text-[#0D231B] shadow-md transition-transform hover:scale-[1.02] hover:bg-[#FFC96F]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Reserve via WhatsApp ({AYMEN_PROFILE.whatsappNumberDisplay})
                      </a>

                      {linkedDest && onSelectDestination && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectDestination(linkedDest);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/24 bg-white/[0.08] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/18"
                        >
                          Explore {linkedDest.shortName}
                          <ArrowUpRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    {previous.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('previous')}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-semibold text-[#91D9B0] hover:underline"
                      >
                        <FolderOpen className="h-4 w-4" />
                        Browse {previous.length} previous trips →
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                /* NO PLANNED TRIP CURRENTLY -> AUTOMATICALLY DISPLAYS PREVIOUS TRIP FOLDERS! */
                <div className="space-y-7">
                  <div className="rounded-2xl border border-white/20 bg-white/[0.07] p-6 text-center sm:p-8">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FFBD54]/35 bg-[#FFBD54]/15 text-[#FFBD54]">
                      <Calendar className="h-6 w-6" />
                    </span>
                    <h2 className="mt-4 font-editorial text-2xl font-medium text-white sm:text-3xl">
                      No planned trip currently
                    </h2>
                    <p className="mx-auto mt-2 max-w-lg text-[14px] leading-relaxed text-white/80">
                      Aymen hasn&apos;t announced the next group departure date yet — check out our
                      previous organized trips below, or message Aymen on WhatsApp to plan a custom
                      or private route anytime.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                      <a
                        href={buildWhatsAppLink(
                          'Selam Aymen! When is your next organized Ethiopia group trip? I would love to join or book a custom route.'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-[#FFBD54] px-5 py-2.5 text-[13px] font-bold text-[#0D231B] transition-colors hover:bg-[#FFC96F]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Ask Aymen About Next Dates
                      </a>
                      <a
                        href={AYMEN_PROFILE.links.instagramCompany}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/24 bg-white/[0.08] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-white/16"
                      >
                        <Instagram className="h-4 w-4 text-[#FFBD54]" />
                        @ethiopian_adventure_tour
                      </a>
                    </div>
                  </div>

                  {renderPreviousFoldersGrid()}
                </div>
              )}
            </>
          )}

          {/* TAB 2: PREVIOUS TRIPS (FOLDER GRID OR OPEN FOLDER ALBUM) */}
          {activeTab === 'previous' && (
            <>
              {openFolder ? (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/14 pb-4">
                    <button
                      type="button"
                      onClick={() => setOpenFolderId(null)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.08] px-3.5 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/16"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      All Previous Trips
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      {openFolder.instagramPostUrl && (
                        <a
                          href={openFolder.instagramPostUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/22 bg-white/[0.08] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-white/18"
                        >
                          <Instagram className="h-3.5 w-3.5 text-[#FFBD54]" />
                          IG Recap
                        </a>
                      )}
                      <a
                        href={buildWhatsAppLink(
                          `Selam Aymen! I loved the photos from your previous "${openFolder.title}" trip. Can we organize this route again?`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FFBD54] px-3.5 py-1.5 text-[12px] font-bold text-[#0D231B] hover:bg-[#FFC96F]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Book This Route
                      </a>
                    </div>
                  </div>

                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#FFBD54]">
                      {formatTripDateRange(openFolder.startDate, openFolder.endDate)} ·{' '}
                      {openFolder.destinationLabel}
                    </p>
                    <h2 className="mt-1 font-editorial text-2xl font-medium text-white sm:text-3xl">
                      {openFolder.title}
                    </h2>
                    <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-white/82">
                      {openFolder.summary}
                    </p>
                  </div>

                  {/* Full Organized Trip Photo Album */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {openFolder.photos.map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() =>
                          setLightbox({
                            photos: openFolder.photos,
                            index: idx,
                            heading: openFolder.title,
                          })
                        }
                        className="group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-xl border border-white/16 bg-[#071813] text-left"
                      >
                        <AtlasImage
                          src={photo.url}
                          alt={photo.caption}
                          loading="lazy"
                          fallbackBg="#071813"
                          fallbackAccent="#FFBD54"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-2.5 opacity-90 transition-opacity group-hover:opacity-100">
                          <p className="line-clamp-2 text-[11.5px] leading-snug text-white/95">
                            {photo.caption}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                renderPreviousFoldersGrid()
              )}
            </>
          )}
        </div>
      </motion.section>

      {/* FULLSCREEN PHOTO LIGHTBOX */}
      <AnimatePresence>
        {lightbox && lightbox.photos[lightbox.index] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              e.stopPropagation();
              setLightbox(null);
            }}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-between bg-[#05130F]/94 p-4 backdrop-blur-lg sm:p-8"
          >
            <div
              className="flex w-full max-w-5xl items-center justify-between text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="font-mono text-[12px] text-[#FFBD54]">
                {String(lightbox.index + 1).padStart(2, '0')} /{' '}
                {String(lightbox.photos.length).padStart(2, '0')}{' '}
                <span className="ml-2 font-sans text-white/85">{lightbox.heading}</span>
              </span>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close fullscreen photo"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/22 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className="relative my-3 flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {lightbox.photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  aria-label="Previous trip photo"
                  className="absolute left-1 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/22 bg-black/50 text-white hover:bg-black/75 md:-left-14"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <motion.img
                key={lightbox.photos[lightbox.index].id}
                src={lightbox.photos[lightbox.index].url}
                alt={lightbox.photos[lightbox.index].caption}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                className="max-h-[66dvh] max-w-full rounded-2xl object-contain shadow-2xl"
              />

              {lightbox.photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  aria-label="Next trip photo"
                  className="absolute right-1 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/22 bg-black/50 text-white hover:bg-black/75 md:-right-14"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            <div
              className="w-full max-w-3xl space-y-3 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-[14px] text-white/90">
                {lightbox.photos[lightbox.index].caption}
              </p>
              <div className="flex items-center justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
                {lightbox.photos.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setLightbox({ ...lightbox, index: idx })}
                    className={`h-11 w-11 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-all ${
                      idx === lightbox.index
                        ? 'scale-105 border-[#FFBD54] opacity-100'
                        : 'border-white/15 opacity-55 hover:opacity-90'
                    }`}
                  >
                    <img src={p.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
