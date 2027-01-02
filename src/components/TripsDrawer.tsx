'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Building2,
  Calendar,
  Check,
  Compass,
  FolderOpen,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import type { Destination, OrganizedTrip, TripFormatInfo } from '../types/atlas';
import { AYMEN_PROFILE, buildWhatsAppLink, TRIP_FORMATS } from '../data/starterDestinations';
import { formatTripDateRange, getCountdownLabel, splitTripsByDate } from '../data/starterTrips';

interface TripsDrawerProps {
  destinations: Destination[];
  trips: OrganizedTrip[];
  todayIso: string;
  highlightTours: boolean;
  onToggleHighlightTours: () => void;
  onOpenNextTripModal: (tab: 'next' | 'previous') => void;
  onClose: () => void;
  onSelectDestination: (dest: Destination) => void;
}

const FORMAT_ICONS: Record<TripFormatInfo['id'], typeof User> = {
  private: User,
  group: Users,
  custom: Compass,
  companies: Building2,
};

export function TripsDrawer({
  destinations,
  trips,
  todayIso,
  highlightTours,
  onToggleHighlightTours,
  onOpenNextTripModal,
  onClose,
  onSelectDestination,
}: TripsDrawerProps) {
  const { upcoming, previous } = useMemo(
    () => splitTripsByDate(trips, todayIso),
    [trips, todayIso]
  );
  const nextScheduled = upcoming[0] ?? null;
  const [selectedFormat, setSelectedFormat] = useState<TripFormatInfo['id']>('group');
  const [pickedStopIds, setPickedStopIds] = useState<string[]>(() =>
    destinations.filter((d) => d.featuredInTours).slice(0, 3).map((d) => d.id)
  );
  const [travelers, setTravelers] = useState('2–4 travelers');
  const [timing, setTiming] = useState('Flexible / Next Season');
  const [note, setNote] = useState('');

  const tourDestinations = useMemo(
    () =>
      [...destinations]
        .filter((d) => d.featuredInTours)
        .sort((a, b) => a.order - b.order),
    [destinations]
  );

  const activeFormat = TRIP_FORMATS.find((f) => f.id === selectedFormat) ?? TRIP_FORMATS[0];

  const toggleStop = (id: string) => {
    setPickedStopIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const whatsappInquiryUrl = useMemo(() => {
    const selectedNames = destinations
      .filter((d) => pickedStopIds.includes(d.id))
      .map((d) => d.shortName);
    const routeLine =
      selectedNames.length > 0 ? selectedNames.join(' → ') : 'Open to Aymen’s recommendation';
    const message = [
      `Selam Aymen! I found your Ethiopia Field Atlas and want to inquire about a ${activeFormat.title} trip with Ethiopian Adventure Tour.`,
      `• Stops of interest: ${routeLine}`,
      `• Group size: ${travelers}`,
      `• Ideal timing: ${timing}`,
      note.trim() ? `• Notes: ${note.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return buildWhatsAppLink(message);
  }, [activeFormat.title, destinations, pickedStopIds, travelers, timing, note]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex justify-end bg-[#0E2821]/35 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="archival-sheet editorial-scroll relative flex h-full w-full max-w-[560px] flex-col overflow-y-auto border-l border-[#103B32]/15 text-[#103B32] shadow-[-24px_0_64px_rgba(8,29,24,0.28)]"
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#103B32]/12 bg-[#F4F7F2]/95 px-6 py-5 backdrop-blur-xl">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#2F6D56]">
              Ethiopian Adventure · Tour &amp; Travel
            </span>
            <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#103B32]">
              Travel Ethiopia With Aymen
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Next Trips drawer"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#103B32]/18 bg-white/80 text-[#103B32] transition-colors hover:bg-[#103B32] hover:text-[#F4F7F2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-8 p-6 pb-12">
          {/* Aligned Live Next Scheduled Trip / Previous Trips Card */}
          {nextScheduled ? (
            <div className="overflow-hidden rounded-2xl border border-[#103B32]/16 bg-white shadow-sm">
              <div className="relative aspect-[21/9] w-full overflow-hidden bg-[#103B32]">
                <img
                  src={nextScheduled.bannerUrl}
                  alt={nextScheduled.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081F19]/92 via-[#081F19]/30 to-transparent" />
                <span className="absolute left-3.5 top-3 inline-flex items-center gap-1 rounded-full bg-[#FFBD54] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#0E241C]">
                  <Sparkles className="h-3 w-3" />
                  Next Trip · {getCountdownLabel(nextScheduled, todayIso)}
                </span>
                <div className="absolute inset-x-3.5 bottom-3 text-white">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#91D9B0]">
                    {formatTripDateRange(nextScheduled.startDate, nextScheduled.endDate)} ·{' '}
                    {nextScheduled.durationLabel}
                  </p>
                  <h3 className="mt-0.5 font-display text-lg font-medium leading-snug">
                    {nextScheduled.title}
                  </h3>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <button
                  type="button"
                  onClick={() => onOpenNextTripModal('next')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#103B32] px-3.5 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#175245]"
                >
                  View Banner, Packing &amp; Details
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#FFBD54]" />
                </button>
                {previous.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onOpenNextTripModal('previous')}
                    className="inline-flex cursor-pointer items-center gap-1 text-[12px] font-semibold text-[#1B5343] hover:underline"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    {previous.length} past trips
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#103B32]/14 bg-white/85 p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF2EC] text-[#103B32]">
                  <Calendar className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold text-[#103B32]">
                    No planned group trip currently
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-[#4C665E]">
                    Check out photos from our previous organized trips or build a private/custom
                    inquiry below.
                  </p>
                  {previous.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onOpenNextTripModal('previous')}
                      className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#103B32] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#175245]"
                    >
                      <FolderOpen className="h-3.5 w-3.5 text-[#FFBD54]" />
                      Browse Previous Trip Folders ({previous.length})
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Guide-first Intro + Map Highlight Control */}
          <div className="border-y border-[#103B32]/14 py-5">
            <p className="text-[14.5px] leading-relaxed text-[#2D473F]">
              No rigid tourist buses or middleman agencies. Whether you want to cross Dallol’s
              sulfur flats with a crew or wander Gondar and Harar at your own rhythm,{' '}
              <strong className="font-semibold text-[#103B32]">Aymen Mohammed</strong> guides
              private, group, custom, and company trips across every destination in Ethiopia.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#2F6D56]">
                5.0 Rated Local Guide · Addis Ababa Base
              </span>
              <button
                type="button"
                onClick={onToggleHighlightTours}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                  highlightTours
                    ? 'bg-[#103B32] font-semibold text-[#F4F7F2]'
                    : 'border border-[#103B32]/22 bg-white/75 text-[#103B32] hover:border-[#103B32]'
                }`}
              >
                {highlightTours ? 'Tour Pins Highlighted' : 'Highlight Tour Pins'}
              </button>
            </div>
          </div>

          {/* 4 Verified Trip Formats */}
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#4C665E]">
              4 Ways to Travel Together
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {TRIP_FORMATS.map((fmt) => {
                const Icon = FORMAT_ICONS[fmt.id];
                const isSelected = selectedFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setSelectedFormat(fmt.id)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#103B32] bg-[#103B32] text-[#F4F7F2]'
                        : 'border-[#103B32]/14 bg-white/70 text-[#264139] hover:border-[#103B32]/35'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-[#E4B858]' : 'text-[#2F6D56]'
                      }`}
                    />
                    <span className="text-[13px] font-semibold">{fmt.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Format Details */}
            <div className="mt-3 rounded-lg border border-[#103B32]/12 bg-white/75 p-5">
              <p className="font-display text-lg italic text-[#1B5343]">
                &ldquo;{activeFormat.tagline}&rdquo;
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-[#2D473F]">
                {activeFormat.description}
              </p>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#536D65]">
                Ideal for: <span className="font-semibold text-[#103B32]">{activeFormat.idealFor}</span>
              </p>
              <div className="mt-4 space-y-1.5 border-t border-[#103B32]/10 pt-3">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#536D65]">
                  Sample Customizable Routes (Dates &amp; Quotes Tailored Directly With Aymen)
                </p>
                {activeFormat.sampleRoutes.map((route) => (
                  <div
                    key={route}
                    className="flex items-start gap-2 text-[13px] text-[#223A33]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2F6D56]" />
                    <span>{route}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Atlas Tour Stops (Click to open story or include in inquiry) */}
          <div>
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#4C665E]">
                Pick Stops for Your Inquiry
              </p>
              <span className="font-mono text-[10px] font-semibold text-[#1B5343]">
                {pickedStopIds.length} selected
              </span>
            </div>

            <div className="mt-3 divide-y divide-[#103B32]/10 border-y border-[#103B32]/12">
              {tourDestinations.map((dest) => {
                const isPicked = pickedStopIds.includes(dest.id);
                return (
                  <div
                    key={dest.id}
                    className={`flex items-center justify-between gap-3 px-2 py-3 transition-colors ${
                      isPicked ? 'bg-[#103B32]/[0.05]' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleStop(dest.id)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          isPicked
                            ? 'border-[#103B32] bg-[#103B32] text-[#F4F7F2]'
                            : 'border-[#103B32]/30 bg-white'
                        }`}
                      >
                        {isPicked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold text-[#103B32]">
                          {dest.title}
                        </p>
                        <p className="truncate font-mono text-[10px] text-[#536D65]">
                          {dest.tourSuggestedDuration || 'Custom duration'} · {dest.region}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectDestination(dest);
                      }}
                      title={`Read ${dest.shortName} story`}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#2F6D56] transition-colors hover:text-[#103B32]"
                    >
                      Story
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Lightweight Custom WhatsApp Inquiry Builder */}
          <div className="rounded-lg border border-[#103B32]/14 bg-white/80 p-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#2F6D56]" />
              <h3 className="font-display text-xl font-medium text-[#103B32]">
                Send Your Route Idea Directly to Aymen
              </h3>
            </div>
            <p className="mt-1 text-[12.5px] text-[#4C665E]">
              Builds a pre-filled WhatsApp message to {AYMEN_PROFILE.whatsappNumberDisplay} — no
              forms disappearing into an inbox.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#536D65]">
                  Group Size
                </span>
                <select
                  value={travelers}
                  onChange={(e) => setTravelers(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#103B32]/20 bg-[#F4F7F2] px-3 py-2.5 text-[13px] text-[#103B32] focus:border-[#103B32] focus:outline-none"
                >
                  <option value="Solo traveler">Solo traveler</option>
                  <option value="2 travelers">2 travelers</option>
                  <option value="2–4 travelers">2–4 travelers</option>
                  <option value="5–10 friends / group">5–10 friends / group</option>
                  <option value="Company / NGO team (10+)">Company / NGO team (10+)</option>
                </select>
              </label>

              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#536D65]">
                  Target Window
                </span>
                <input
                  type="text"
                  value={timing}
                  onChange={(e) => setTiming(e.target.value)}
                  placeholder="e.g. Nov 2026 or 7 days"
                  className="mt-1 w-full rounded-md border border-[#103B32]/20 bg-[#F4F7F2] px-3 py-2.5 text-[13px] text-[#103B32] placeholder:text-[#7A918A] focus:border-[#103B32] focus:outline-none"
                />
              </label>
            </div>

            <label className="mt-3 block">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#536D65]">
                Anything special you want to experience? (Optional)
              </span>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Photography focus, Simien trek, coffee culture, Erta Ale lava lake..."
                className="mt-1 w-full resize-none rounded-md border border-[#103B32]/20 bg-[#F4F7F2] px-3 py-2.5 text-[13px] text-[#103B32] placeholder:text-[#7A918A] focus:border-[#103B32] focus:outline-none"
              />
            </label>

            <div className="mt-4 flex flex-col gap-2.5">
              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-md bg-[#103B32] px-5 py-3.5 text-[13.5px] font-semibold text-[#F4F7F2] transition-colors hover:bg-[#195346]"
              >
                <MessageCircle className="h-4 w-4" />
                Open Pre-Filled WhatsApp Chat
              </a>

              <a
                href={AYMEN_PROFILE.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-md border border-[#103B32]/20 bg-white px-5 py-3 text-[13px] font-medium text-[#103B32] transition-colors hover:bg-[#103B32]/[0.05]"
              >
                <Send className="h-4 w-4 text-[#2F6D56]" />
                Or Message on Telegram ({AYMEN_PROFILE.telegramHandle})
              </a>
            </div>
          </div>
        </div>
      </motion.aside>
    </motion.div>
  );
}
