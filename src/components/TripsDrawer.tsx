'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Building2,
  Check,
  Compass,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import type { Destination, TripFormatInfo } from '../types/atlas';
import { AYMEN_PROFILE, buildWhatsAppLink, TRIP_FORMATS } from '../data/starterDestinations';

interface TripsDrawerProps {
  destinations: Destination[];
  highlightTours: boolean;
  onToggleHighlightTours: () => void;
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
  highlightTours,
  onToggleHighlightTours,
  onClose,
  onSelectDestination,
}: TripsDrawerProps) {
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
      className="fixed inset-0 z-40 flex justify-end bg-[#18120D]/35 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="editorial-scroll relative flex h-full w-full max-w-[560px] flex-col overflow-y-auto border-l border-[#E5A03B]/20 bg-[#171310]/96 text-[#F5EFE5] shadow-[-24px_0_64px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#171310]/90 px-6 py-5 backdrop-blur-xl">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E5A03B]">
              <Sparkles className="h-3.5 w-3.5" />
              Ethiopian Adventure — Tour &amp; Travel
            </span>
            <h2 className="mt-1 font-editorial text-2xl font-medium text-[#FAF4EA]">
              Travel Ethiopia With Aymen
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Next Trips drawer"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#FAF4EA] transition-colors hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-8 p-6 pb-12">
          {/* Guide-first Non-Salesy Intro + Map Beacon Control */}
          <div className="rounded-2xl border border-[#E5A03B]/25 bg-gradient-to-br from-[#251E18] to-[#1B1612] p-5">
            <p className="text-[14.5px] leading-relaxed text-[#D8CEC0]">
              No rigid tourist buses or middleman agencies. Whether you want to cross Dallol’s
              sulfur flats with a crew or wander Gondar and Harar at your own rhythm,{' '}
              <strong className="text-[#FAF4EA]">Aymen Mohammed</strong> guides private, group,
              custom, and company trips across every destination in Ethiopia.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#E5A03B]">
                ★ 5.0 Rated Local Guide · Addis Ababa Base
              </span>
              <button
                type="button"
                onClick={onToggleHighlightTours}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                  highlightTours
                    ? 'bg-[#E5A03B] font-semibold text-[#17120C]'
                    : 'border border-white/20 text-[#E5DDD0] hover:border-[#E5A03B]/60'
                }`}
              >
                {highlightTours ? 'Map Tour Pins Glowing' : 'Glow Tour Pins on Map'}
              </button>
            </div>
          </div>

          {/* 4 Verified Trip Formats */}
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#A89A8A]">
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
                    className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#E5A03B] bg-[#E5A03B]/14 text-[#FAF4EA]'
                        : 'border-white/10 bg-white/[0.03] text-[#C5B9AA] hover:border-white/25'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-[#E5A03B]' : 'text-[#8F8171]'
                      }`}
                    />
                    <span className="text-[13px] font-semibold">{fmt.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Format Details */}
            <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <p className="font-editorial text-lg italic text-[#E5A03B]">
                &ldquo;{activeFormat.tagline}&rdquo;
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-[#D5CBBF]">
                {activeFormat.description}
              </p>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9080]">
                Ideal for: <span className="text-[#EFE7DC]">{activeFormat.idealFor}</span>
              </p>
              <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#9E9080]">
                  Sample Customizable Routes (Dates &amp; Quotes Tailored Directly With Aymen)
                </p>
                {activeFormat.sampleRoutes.map((route) => (
                  <div
                    key={route}
                    className="flex items-start gap-2 text-[13px] text-[#E6DDD0]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5A03B]" />
                    <span>{route}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Atlas Tour Stops (Click to open story or include in inquiry) */}
          <div>
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#A89A8A]">
                Pick Stops for Your Inquiry
              </p>
              <span className="font-mono text-[10px] text-[#E5A03B]">
                {pickedStopIds.length} selected
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {tourDestinations.map((dest) => {
                const isPicked = pickedStopIds.includes(dest.id);
                return (
                  <div
                    key={dest.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition-colors ${
                      isPicked
                        ? 'border-[#E5A03B]/55 bg-[#E5A03B]/10'
                        : 'border-white/10 bg-white/[0.025]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleStop(dest.id)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          isPicked
                            ? 'border-[#E5A03B] bg-[#E5A03B] text-[#17120C]'
                            : 'border-white/25'
                        }`}
                      >
                        {isPicked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold text-[#FAF4EA]">
                          {dest.title}
                        </p>
                        <p className="truncate font-mono text-[10px] text-[#9E9080]">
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
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#D7CCC0] hover:border-[#E5A03B] hover:text-[#E5A03B]"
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
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#E5A03B]" />
              <h3 className="font-editorial text-xl font-medium text-[#FAF4EA]">
                Send Your Route Idea Directly to Aymen
              </h3>
            </div>
            <p className="mt-1 text-[12.5px] text-[#A89A8A]">
              Builds a pre-filled WhatsApp message to {AYMEN_PROFILE.whatsappNumberDisplay} — no
              forms disappearing into an inbox.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9080]">
                  Group Size
                </span>
                <select
                  value={travelers}
                  onChange={(e) => setTravelers(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#120E0C] px-3 py-2.5 text-[13px] text-[#FAF4EA] focus:border-[#E5A03B] focus:outline-none"
                >
                  <option value="Solo traveler">Solo traveler</option>
                  <option value="2 travelers">2 travelers</option>
                  <option value="2–4 travelers">2–4 travelers</option>
                  <option value="5–10 friends / group">5–10 friends / group</option>
                  <option value="Company / NGO team (10+)">Company / NGO team (10+)</option>
                </select>
              </label>

              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9080]">
                  Target Window
                </span>
                <input
                  type="text"
                  value={timing}
                  onChange={(e) => setTiming(e.target.value)}
                  placeholder="e.g. Nov 2026 or 7 days"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#120E0C] px-3 py-2.5 text-[13px] text-[#FAF4EA] placeholder:text-[#6E6256] focus:border-[#E5A03B] focus:outline-none"
                />
              </label>
            </div>

            <label className="mt-3 block">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9080]">
                Anything special you want to experience? (Optional)
              </span>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Photography focus, Simien trek, coffee culture, Erta Ale lava lake..."
                className="mt-1 w-full resize-none rounded-xl border border-white/15 bg-[#120E0C] px-3 py-2.5 text-[13px] text-[#FAF4EA] placeholder:text-[#6E6256] focus:border-[#E5A03B] focus:outline-none"
              />
            </label>

            <div className="mt-4 flex flex-col gap-2.5">
              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#E5A03B] px-5 py-3.5 text-[13.5px] font-semibold text-[#17120C] shadow-lg transition-transform hover:scale-[1.01]"
              >
                <MessageCircle className="h-4 w-4" />
                Open Pre-Filled WhatsApp Chat
              </a>

              <a
                href={AYMEN_PROFILE.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-3 text-[13px] font-medium text-[#FAF4EA] transition-colors hover:bg-white/10"
              >
                <Send className="h-4 w-4 text-[#E5A03B]" />
                Or Message on Telegram ({AYMEN_PROFILE.telegramHandle})
              </a>
            </div>
          </div>
        </div>
      </motion.aside>
    </motion.div>
  );
}
