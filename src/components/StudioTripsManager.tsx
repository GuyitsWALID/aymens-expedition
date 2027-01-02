'use client';

import { useMemo, useRef, useState, type DragEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Backpack,
  Calendar,
  CheckCircle2,
  ChevronDown,
  FolderOpen,
  Image as ImageIcon,
  Instagram,
  Link2,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Destination, OrganizedTrip, TripPhoto } from '../types/atlas';
import {
  formatTripDateRange,
  getCountdownLabel,
  getTodayIsoLocal,
  isTripUpcoming,
  splitTripsByDate,
} from '../data/starterTrips';
import { compressImageFile } from '../lib/storage';
import { AtlasImage } from './AtlasImage';
import { MadeByBadge } from './MadeByBadge';

interface StudioTripsManagerProps {
  trips: OrganizedTrip[];
  destinations: Destination[];
  onChangeTrips: React.Dispatch<React.SetStateAction<OrganizedTrip[]>>;
  onFlashStatus: (msg: string) => void;
}

type TripEditorTab = 'details' | 'packing' | 'assets';

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-[#103B32]/15 bg-white px-3.5 py-2.5 text-[14px] text-[#10261F] placeholder:text-[#789188] transition-colors focus:border-[#1D6B4F] focus:outline-none focus:ring-2 focus:ring-[#1D6B4F]/15';

function addDaysIso(baseIso: string, days: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
    dt.getDate()
  ).padStart(2, '0')}`;
}

function createBlankTrip(todayIso: string): OrganizedTrip {
  const start = addDaysIso(todayIso, 14);
  const end = addDaysIso(todayIso, 16);
  const now = Date.now();
  return {
    id: `trip-${now}`,
    title: 'New Ethiopia Group Escape',
    editionBadge: 'Weekend Escape',
    destinationLabel: 'Wenchi Crater Lake · Oromia',
    destinationId: 'wenchi-crater-lake',
    startDate: start,
    endDate: end,
    durationLabel: '3 Days · 2 Nights',
    departureCity: 'Addis Ababa',
    priceLabel: 'Group Rate · Message on WhatsApp',
    spotsLabel: 'Limited Small Group',
    bannerUrl: '/ig/wenchi/wenchi-lakeside-hills.jpg',
    instagramPostUrl: '',
    summary:
      'Describe the vibe of this upcoming departure — where the crew meets, what makes this route unforgettable, and who it is great for.',
    highlights: ['Scenic overland drive & trail walk', 'Evening campfire & local food'],
    included: [
      'Round-trip transport from Addis Ababa',
      'Local guides & national park entrance fees',
      'Camping gear / lodge stay & meals',
    ],
    whatToBring: [
      'Comfortable hiking shoes & warm evening jacket',
      'Sunscreen, hat & reusable water bottle',
      'Headlamp & portable phone charger',
    ],
    photos: [
      {
        id: `tp-${now}`,
        url: '/ig/wenchi/wenchi-lakeside-hills.jpg',
        caption: 'Add your trip banner or preview photographs in the Assets tab.',
      },
    ],
    forceArchived: false,
  };
}

export function StudioTripsManager({
  trips,
  destinations,
  onChangeTrips,
  onFlashStatus,
}: StudioTripsManagerProps) {
  const todayIso = useMemo(() => getTodayIsoLocal(), []);
  const { upcoming, previous } = useMemo(
    () => splitTripsByDate(trips, todayIso),
    [trips, todayIso]
  );
  const orderedTrips = useMemo(() => [...upcoming, ...previous], [upcoming, previous]);

  const [selectedId, setSelectedId] = useState<string>(orderedTrips[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<TripEditorTab>('details');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isDraggingAsset, setIsDraggingAsset] = useState(false);
  const [urlInputOpen, setUrlInputOpen] = useState(false);
  const [newAssetUrl, setNewAssetUrl] = useState('');
  const [newAssetCaption, setNewAssetCaption] = useState('');

  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const assetsInputRef = useRef<HTMLInputElement | null>(null);

  const selected = orderedTrips.find((t) => t.id === selectedId) ?? orderedTrips[0] ?? null;
  const selectedIsUpcoming = selected ? isTripUpcoming(selected, todayIso) : false;

  const updateSelected = (patch: Partial<OrganizedTrip>) => {
    if (!selected) return;
    onChangeTrips((current) =>
      current.map((t) => (t.id === selected.id ? { ...t, ...patch } : t))
    );
    onFlashStatus('Trip saved');
  };

  const handleAddTrip = () => {
    const fresh = createBlankTrip(todayIso);
    onChangeTrips((current) => [fresh, ...current]);
    setSelectedId(fresh.id);
    setActiveTab('details');
    setMobileSheetOpen(false);
    setPendingDeleteId(null);
    onFlashStatus('New upcoming trip created');
  };

  const handleDeleteTrip = (id: string) => {
    onChangeTrips((current) => {
      const remaining = current.filter((t) => t.id !== id);
      if (selectedId === id) {
        setSelectedId(remaining[0]?.id ?? '');
      }
      return remaining;
    });
    setPendingDeleteId(null);
    onFlashStatus('Trip deleted');
  };

  const handleBannerUpload = async (files: FileList | null) => {
    if (!files || !files[0] || !selected) return;
    onFlashStatus('Uploading banner…');
    try {
      const dataUrl = await compressImageFile(files[0], 1600, 0.86);
      updateSelected({ bannerUrl: dataUrl });
      onFlashStatus('Trip banner updated');
    } catch {
      onFlashStatus('Could not read banner image');
    }
  };

  const handleAssetsUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !selected) return;
    const batch = Array.from(files);
    onFlashStatus('Optimizing trip assets…');
    const added: TripPhoto[] = [];
    for (let i = 0; i < batch.length; i++) {
      const file = batch[i];
      if (!file.type.startsWith('image/')) continue;
      try {
        const dataUrl = await compressImageFile(file);
        added.push({
          id: `trip-photo-${Date.now()}-${i}`,
          url: dataUrl,
          caption: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
        });
      } catch {
        // Skip unreadable image
      }
    }
    if (added.length > 0) {
      onChangeTrips((current) =>
        current.map((t) =>
          t.id === selected.id
            ? {
                ...t,
                bannerUrl: t.bannerUrl || added[0].url,
                photos: [...t.photos, ...added],
              }
            : t
        )
      );
      onFlashStatus(`Added ${added.length} trip asset${added.length === 1 ? '' : 's'}`);
    } else {
      onFlashStatus('No readable images selected');
    }
  };

  const handleDropAssets = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingAsset(false);
    void handleAssetsUpload(e.dataTransfer.files);
  };

  const handleAddAssetUrl = () => {
    if (!selected || !newAssetUrl.trim()) return;
    const photo: TripPhoto = {
      id: `trip-url-${Date.now()}`,
      url: newAssetUrl.trim(),
      caption: newAssetCaption.trim() || `${selected.title} photo`,
    };
    updateSelected({
      bannerUrl: selected.bannerUrl || photo.url,
      photos: [...selected.photos, photo],
    });
    setNewAssetUrl('');
    setNewAssetCaption('');
    setUrlInputOpen(false);
  };

  const updateListField = (
    field: 'highlights' | 'included' | 'whatToBring',
    idx: number,
    value: string
  ) => {
    if (!selected) return;
    const copy = [...selected[field]];
    copy[idx] = value;
    updateSelected({ [field]: copy });
  };

  const addListField = (field: 'highlights' | 'included' | 'whatToBring') => {
    if (!selected) return;
    updateSelected({ [field]: [...selected[field], ''] });
  };

  const removeListField = (field: 'highlights' | 'included' | 'whatToBring', idx: number) => {
    if (!selected) return;
    updateSelected({ [field]: selected[field].filter((_, i) => i !== idx) });
  };

  const movePhoto = (idx: number, delta: -1 | 1) => {
    if (!selected) return;
    const target = idx + delta;
    if (target < 0 || target >= selected.photos.length) return;
    const copy = [...selected.photos];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    updateSelected({ photos: copy });
  };

  const renderTripRow = (trip: OrganizedTrip, compact = false) => {
    const isSel = selected?.id === trip.id;
    const active = isTripUpcoming(trip, todayIso);
    const thumb = trip.bannerUrl || trip.photos[0]?.url;
    return (
      <div
        key={trip.id}
        className={`group flex items-center justify-between gap-2 rounded-2xl border p-2 transition-all ${
          isSel
            ? 'border-[#103B32]/28 bg-white shadow-[0_4px_14px_rgba(16,59,50,0.08)]'
            : compact
              ? 'border-[#103B32]/8 bg-white/75'
              : 'border-transparent hover:bg-white/65'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setSelectedId(trip.id);
            setMobileSheetOpen(false);
            setPendingDeleteId(null);
          }}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
        >
          <span
            className={`h-10 w-10 shrink-0 overflow-hidden rounded-xl border-2 bg-[#103B32] ${
              active ? 'border-[#FFBD54]' : 'border-white'
            }`}
          >
            <AtlasImage
              src={thumb}
              alt={trip.title}
              fallbackBg="#103B32"
              fallbackAccent="#FFBD54"
            />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-[#10261F]">
              {trip.title}
            </p>
            <p className="truncate font-mono text-[10px] text-[#5B756D]">
              {active ? 'LIVE · ' : ''}
              {formatTripDateRange(trip.startDate, trip.endDate)} · {trip.photos.length} img
            </p>
          </div>
        </button>

        {pendingDeleteId === trip.id ? (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => handleDeleteTrip(trip.id)}
              className="cursor-pointer rounded-lg bg-[#B03A2E] px-2 py-1 text-[11px] font-semibold text-white"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={() => setPendingDeleteId(null)}
              aria-label="Cancel delete trip"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#103B32]/14 bg-white text-[#557068]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPendingDeleteId(trip.id)}
            aria-label={`Delete ${trip.title}`}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#B03A2E]/75 hover:bg-[#FDF2F2] hover:text-[#B03A2E]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col md:flex-row md:overflow-hidden">
      {/* MOBILE COMPACT TRIP SWITCHER */}
      <div className="sticky top-14 z-20 flex items-center justify-between gap-2 border-b border-[#103B32]/10 bg-white/95 px-3.5 py-2.5 backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={() => setMobileSheetOpen(true)}
          aria-label="Switch or manage organized trips"
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl border border-[#103B32]/14 bg-[#F5F8F3] px-2.5 py-1.5 text-left"
        >
          <span className="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#103B32]/20 bg-[#103B32]">
            {selected && (
              <AtlasImage
                src={selected.bannerUrl || selected.photos[0]?.url}
                alt={selected.title}
                fallbackBg="#103B32"
                fallbackAccent="#FFBD54"
              />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-semibold leading-tight text-[#10261F]">
              {selected ? selected.title : 'No trips yet'}
            </p>
            <p className="truncate text-[11px] text-[#557068]">
              {upcoming.length} upcoming · {previous.length} previous folders
            </p>
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 text-[#47645C]" />
        </button>

        <button
          type="button"
          onClick={handleAddTrip}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#103B32] px-3 text-[13px] font-semibold text-white"
        >
          <Plus className="h-4 w-4 text-[#FFBD54]" />
          New Trip
        </button>
      </div>

      {/* DESKTOP LEFT SIDEBAR */}
      <aside className="hidden w-[290px] shrink-0 flex-col border-r border-[#103B32]/10 bg-[#EDF3EC]/70 md:flex">
        <div className="flex items-center justify-between px-4 py-3.5">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#49665D]">
            Trips ({orderedTrips.length})
          </span>
          <button
            type="button"
            onClick={handleAddTrip}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#103B32] px-3 py-1 text-[12px] font-semibold text-[#F9FBF5] transition-colors hover:bg-[#175245]"
          >
            <Plus className="h-3.5 w-3.5 text-[#FFBD54]" />
            New Trip
          </button>
        </div>

        <div className="editorial-scroll flex-1 space-y-4 overflow-y-auto px-3 pb-4">
          <div>
            <p className="mb-1.5 px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1D6B4F]">
              Upcoming Next Trip ({upcoming.length})
            </p>
            {upcoming.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#103B32]/15 bg-white/50 px-3 py-2.5 text-[12px] text-[#5B756D]">
                No upcoming trip active — visitors see Previous Trip Folders.
              </p>
            ) : (
              <div className="space-y-1">{upcoming.map((t) => renderTripRow(t))}</div>
            )}
          </div>

          <div>
            <p className="mb-1.5 px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#607A72]">
              Previous Trip Folders ({previous.length})
            </p>
            <div className="space-y-1">{previous.map((t) => renderTripRow(t))}</div>
          </div>
        </div>

        <div className="flex items-center justify-center border-t border-[#103B32]/10 px-4 py-3">
          <MadeByBadge variant="editorial" />
        </div>
      </aside>

      {/* MAIN TRIP EDITOR */}
      <main className="flex min-w-0 flex-1 flex-col md:overflow-hidden">
        {!selected ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <Calendar className="h-10 w-10 text-[#1D6B4F]" />
            <h2 className="mt-3 font-editorial text-2xl font-semibold text-[#10261F]">
              No trips added yet
            </h2>
            <p className="mt-1 max-w-md text-[14px] text-[#557068]">
              Create your next upcoming Ethiopia trip or add a previous organized trip folder.
            </p>
            <button
              type="button"
              onClick={handleAddTrip}
              className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#103B32] px-5 py-2.5 text-[13.5px] font-semibold text-white"
            >
              <Plus className="h-4 w-4 text-[#FFBD54]" />
              Add Next Trip
            </button>
          </div>
        ) : (
          <>
            {/* 3-TAB EDITOR SWITCHER */}
            <div className="border-b border-[#103B32]/10 bg-[#F5F8F3] px-3.5 py-2.5 md:px-8">
              <div
                role="tablist"
                aria-label="Trip editor sections"
                className="grid grid-cols-3 gap-1 rounded-2xl bg-[#E4EDE5] p-1 md:inline-flex"
              >
                {[
                  { id: 'details' as const, label: 'Details & Banner', icon: Calendar },
                  { id: 'packing' as const, label: 'Included & Bring', icon: Backpack },
                  {
                    id: 'assets' as const,
                    label: `Assets (${selected.photos.length})`,
                    icon: ImageIcon,
                  },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(t.id)}
                      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[12px] font-semibold transition-all md:px-4 md:text-[13px] ${
                        active
                          ? 'bg-white text-[#103B32] shadow-sm'
                          : 'text-[#446158] hover:text-[#10261F]'
                      }`}
                    >
                      <Icon className="hidden h-3.5 w-3.5 sm:inline" />
                      <span className="truncate">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* EDITOR BODY */}
            <div className="editorial-scroll flex-1 px-4 py-5 pb-16 md:overflow-y-auto md:px-8 md:py-7">
              {/* TAB 1: DETAILS & BANNER */}
              {activeTab === 'details' && (
                <div className="mx-auto max-w-4xl space-y-5">
                  {/* Live Auto-Expiry Status Banner */}
                  <div
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
                      selectedIsUpcoming
                        ? 'border-[#1D6B4F]/30 bg-[#E6F3EB]'
                        : 'border-[#103B32]/14 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {selectedIsUpcoming ? (
                        <Sparkles className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1D6B4F]" />
                      ) : (
                        <FolderOpen className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#5B756D]" />
                      )}
                      <div>
                        <p className="text-[13.5px] font-semibold text-[#10261F]">
                          {selectedIsUpcoming
                            ? `Active Next Trip · ${getCountdownLabel(selected, todayIso)}`
                            : 'Archived in Previous Trip Folders'}
                        </p>
                        <p className="text-[12px] text-[#4C6860]">
                          {selectedIsUpcoming
                            ? `Automatically moves to Previous Trips after ${selected.endDate}.`
                            : selected.forceArchived
                              ? 'Manually archived — unarchive with a future End Date to show as Next Trip.'
                              : `End date (${selected.endDate || 'unset'}) has passed — shown as a Previous Trip Folder.`}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateSelected({ forceArchived: !selected.forceArchived })}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#103B32]/18 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#103B32] hover:bg-[#103B32] hover:text-white"
                    >
                      <Archive className="h-3.5 w-3.5" />
                      {selected.forceArchived ? 'Unarchive Trip' : 'Archive Now'}
                    </button>
                  </div>

                  {/* Banner Uploader & Live IG Poster Preview */}
                  <div className="rounded-2xl border border-[#103B32]/10 bg-white p-4 shadow-[0_2px_10px_rgba(16,59,50,0.04)] sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-[14px] font-semibold text-[#10261F]">
                          Trip Poster / IG Banner
                        </h3>
                        <p className="text-[12px] text-[#5B756D]">
                          Upload your Instagram trip poster or cover photo shown inside the Next
                          Trip modal.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => bannerInputRef.current?.click()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#103B32] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#175245]"
                      >
                        <Upload className="h-3.5 w-3.5 text-[#FFBD54]" />
                        Upload Banner
                      </button>
                      <input
                        ref={bannerInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          void handleBannerUpload(e.target.files);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                    </div>

                    <div className="relative mt-3 aspect-[21/9] w-full overflow-hidden rounded-xl bg-[#0D231B]">
                      <AtlasImage
                        src={selected.bannerUrl}
                        alt={selected.title}
                        fallbackBg="#0D231B"
                        fallbackAccent="#FFBD54"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                      <div className="pointer-events-none absolute inset-x-4 bottom-3 text-white">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FFBD54]">
                          {formatTripDateRange(selected.startDate, selected.endDate)} ·{' '}
                          {selected.durationLabel}
                        </p>
                        <p className="font-editorial text-lg font-medium">{selected.title}</p>
                      </div>
                    </div>

                    <label className="mt-3 block">
                      <span className="text-[11.5px] font-semibold text-[#4C6860]">
                        Banner Image URL (or upload above)
                      </span>
                      <input
                        type="text"
                        value={selected.bannerUrl}
                        onChange={(e) => updateSelected({ bannerUrl: e.target.value })}
                        placeholder="/ig/... or https://..."
                        className={INPUT_CLASS}
                      />
                    </label>
                  </div>

                  {/* Detailed Input Form */}
                  <div className="space-y-4 rounded-2xl border border-[#103B32]/10 bg-white p-4 shadow-[0_2px_10px_rgba(16,59,50,0.04)] sm:p-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className="block sm:col-span-2">
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          Trip Title
                        </span>
                        <input
                          type="text"
                          value={selected.title}
                          onChange={(e) => updateSelected({ title: e.target.value })}
                          placeholder="e.g. Afar Danakil Depression — 3 Days Escape"
                          className={`${INPUT_CLASS} font-editorial text-[17px]`}
                        />
                      </label>

                      <label className="block">
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          Start Date
                        </span>
                        <input
                          type="date"
                          value={selected.startDate}
                          onChange={(e) => updateSelected({ startDate: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </label>

                      <label className="block">
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          End Date (auto-archives after this date)
                        </span>
                        <input
                          type="date"
                          value={selected.endDate}
                          onChange={(e) => updateSelected({ endDate: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </label>

                      <label className="block">
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          Destination Label
                        </span>
                        <input
                          type="text"
                          value={selected.destinationLabel}
                          onChange={(e) => updateSelected({ destinationLabel: e.target.value })}
                          placeholder="e.g. Dallol · Lake Asale · Erta Ale"
                          className={INPUT_CLASS}
                        />
                      </label>

                      <label className="block">
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          Link to Atlas Pin (optional)
                        </span>
                        <select
                          value={selected.destinationId ?? ''}
                          onChange={(e) =>
                            updateSelected({ destinationId: e.target.value || undefined })
                          }
                          className={INPUT_CLASS}
                        >
                          <option value="">None</option>
                          {destinations.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.shortName} — {d.title}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          Edition Badge
                        </span>
                        <input
                          type="text"
                          value={selected.editionBadge ?? ''}
                          onChange={(e) => updateSelected({ editionBadge: e.target.value })}
                          placeholder="e.g. New Year Edition / Weekend Escape"
                          className={INPUT_CLASS}
                        />
                      </label>

                      <label className="block">
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          Duration
                        </span>
                        <input
                          type="text"
                          value={selected.durationLabel}
                          onChange={(e) => updateSelected({ durationLabel: e.target.value })}
                          placeholder="e.g. 3 Days · 2 Nights"
                          className={INPUT_CLASS}
                        />
                      </label>

                      <label className="block">
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          Departure / Pickup
                        </span>
                        <input
                          type="text"
                          value={selected.departureCity}
                          onChange={(e) => updateSelected({ departureCity: e.target.value })}
                          placeholder="e.g. Addis Ababa"
                          className={INPUT_CLASS}
                        />
                      </label>

                      <label className="block">
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          Group Size / Spots Note
                        </span>
                        <input
                          type="text"
                          value={selected.spotsLabel ?? ''}
                          onChange={(e) => updateSelected({ spotsLabel: e.target.value })}
                          placeholder="e.g. Small Group · 12 Seats"
                          className={INPUT_CLASS}
                        />
                      </label>

                      <label className="block">
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          Price / Rate Note
                        </span>
                        <input
                          type="text"
                          value={selected.priceLabel ?? ''}
                          onChange={(e) => updateSelected({ priceLabel: e.target.value })}
                          placeholder="e.g. 14,500 ETB or DM for rate"
                          className={INPUT_CLASS}
                        />
                      </label>

                      <label className="block">
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#3B574F]">
                          <Instagram className="h-3.5 w-3.5 text-[#1D6B4F]" />
                          Instagram Trip Post Link
                        </span>
                        <input
                          type="url"
                          value={selected.instagramPostUrl ?? ''}
                          onChange={(e) => updateSelected({ instagramPostUrl: e.target.value })}
                          placeholder="https://www.instagram.com/p/..."
                          className={INPUT_CLASS}
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="text-[12px] font-semibold text-[#3B574F]">
                        Trip Description
                      </span>
                      <textarea
                        rows={4}
                        value={selected.summary}
                        onChange={(e) => updateSelected({ summary: e.target.value })}
                        className={`${INPUT_CLASS} leading-relaxed`}
                      />
                    </label>

                    {/* Trip Highlights */}
                    <div className="border-t border-[#103B32]/10 pt-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-[#10261F]">
                          Trip Highlights
                        </span>
                        <button
                          type="button"
                          onClick={() => addListField('highlights')}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#EAF2EC] px-3 py-1 text-[12px] font-semibold text-[#103B32] hover:bg-[#DDEBE1]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Highlight
                        </button>
                      </div>
                      <div className="mt-2.5 space-y-2">
                        {selected.highlights.map((item, idx) => (
                          <div key={idx} className="flex gap-2">
                            <input
                              type="text"
                              value={item}
                              onChange={(e) => updateListField('highlights', idx, e.target.value)}
                              placeholder="e.g. Sunset walk on Lake Asale"
                              className="flex-1 rounded-xl border border-[#103B32]/14 bg-[#F8FBF7] px-3 py-2 text-[13.5px] focus:border-[#1D6B4F] focus:bg-white focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => removeListField('highlights', idx)}
                              aria-label="Remove highlight"
                              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#103B32]/12 text-[#B03A2E] hover:bg-[#FDF2F2]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: WHAT'S INCLUDED & WHAT TO BRING */}
              {activeTab === 'packing' && (
                <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-2">
                  {/* What's Included */}
                  <div className="rounded-2xl border border-[#103B32]/10 bg-white p-4 shadow-[0_2px_10px_rgba(16,59,50,0.04)] sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#10261F]">
                        <CheckCircle2 className="h-4.5 w-4.5 text-[#1D6B4F]" />
                        What&apos;s Included
                      </h3>
                      <button
                        type="button"
                        onClick={() => addListField('included')}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#103B32] px-3 py-1 text-[12px] font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#FFBD54]" />
                        Add
                      </button>
                    </div>
                    <p className="mt-1 text-[12px] text-[#5B756D]">
                      Transport, gear, park permits, meals, local scouts, etc.
                    </p>
                    <div className="mt-4 space-y-2">
                      {selected.included.map((item, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input
                            type="text"
                            value={item}
                            onChange={(e) => updateListField('included', idx, e.target.value)}
                            placeholder="Included item..."
                            className="flex-1 rounded-xl border border-[#103B32]/14 bg-[#F8FBF7] px-3 py-2 text-[13.5px] focus:border-[#1D6B4F] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => removeListField('included', idx)}
                            aria-label="Remove included item"
                            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#103B32]/12 text-[#B03A2E] hover:bg-[#FDF2F2]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* What to Bring */}
                  <div className="rounded-2xl border border-[#103B32]/10 bg-white p-4 shadow-[0_2px_10px_rgba(16,59,50,0.04)] sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#10261F]">
                        <Backpack className="h-4.5 w-4.5 text-[#D98A2B]" />
                        What to Bring
                      </h3>
                      <button
                        type="button"
                        onClick={() => addListField('whatToBring')}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#103B32] px-3 py-1 text-[12px] font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#FFBD54]" />
                        Add
                      </button>
                    </div>
                    <p className="mt-1 text-[12px] text-[#5B756D]">
                      Shoes, layers, headlamp, sunscreen, swimwear, power bank, etc.
                    </p>
                    <div className="mt-4 space-y-2">
                      {selected.whatToBring.map((item, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input
                            type="text"
                            value={item}
                            onChange={(e) => updateListField('whatToBring', idx, e.target.value)}
                            placeholder="Packing item..."
                            className="flex-1 rounded-xl border border-[#103B32]/14 bg-[#F8FBF7] px-3 py-2 text-[13.5px] focus:border-[#1D6B4F] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => removeListField('whatToBring', idx)}
                            aria-label="Remove packing item"
                            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#103B32]/12 text-[#B03A2E] hover:bg-[#FDF2F2]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: TRIP ASSETS & FOLDER PHOTOS */}
              {activeTab === 'assets' && (
                <div className="mx-auto max-w-4xl space-y-4">
                  <div>
                    <h2 className="font-editorial text-[22px] font-semibold text-[#10261F]">
                      {selectedIsUpcoming ? 'Upcoming Trip Assets' : 'Previous Trip Folder Photos'}
                    </h2>
                    <p className="text-[13px] text-[#557068]">
                      {selectedIsUpcoming
                        ? 'Upload banners, itinerary shots, or preview photos. Once the trip date passes, all photos here stay inside its Previous Trip Folder.'
                        : 'All photographs shown when visitors open this Previous Trip Folder.'}
                    </p>
                  </div>

                  {/* Upload Box */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingAsset(true);
                    }}
                    onDragLeave={() => setIsDraggingAsset(false)}
                    onDrop={handleDropAssets}
                    onClick={() => assetsInputRef.current?.click()}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                      isDraggingAsset
                        ? 'border-[#1D6B4F] bg-[#E3F0E7]'
                        : 'border-[#103B32]/20 bg-white hover:border-[#1D6B4F]/60'
                    }`}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5F1E8] text-[#103B32]">
                      <Upload className="h-5 w-5" />
                    </span>
                    <p className="mt-2 text-[14px] font-semibold text-[#10261F]">
                      Tap or drop trip photos &amp; flyers to upload
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#5B756D]">
                      Unlimited uploads · Automatically optimized
                    </p>
                    <input
                      ref={assetsInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        void handleAssetsUpload(e.target.files);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </div>

                  {/* Optional URL input */}
                  <div>
                    {!urlInputOpen ? (
                      <button
                        type="button"
                        onClick={() => setUrlInputOpen(true)}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-semibold text-[#1D6B4F] hover:underline"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        Or add a trip photo by URL
                      </button>
                    ) : (
                      <div className="flex flex-col gap-2 rounded-2xl border border-[#103B32]/12 bg-white p-3 sm:flex-row">
                        <input
                          type="url"
                          value={newAssetUrl}
                          onChange={(e) => setNewAssetUrl(e.target.value)}
                          placeholder="https://..."
                          className="min-w-0 flex-1 rounded-xl border border-[#103B32]/15 px-3 py-2 text-[13px]"
                        />
                        <input
                          type="text"
                          value={newAssetCaption}
                          onChange={(e) => setNewAssetCaption(e.target.value)}
                          placeholder="Caption (optional)"
                          className="rounded-xl border border-[#103B32]/15 px-3 py-2 text-[13px] sm:w-44"
                        />
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={handleAddAssetUrl}
                            className="flex-1 cursor-pointer rounded-xl bg-[#103B32] px-4 py-2 text-[12.5px] font-semibold text-white sm:flex-none"
                          >
                            Add
                          </button>
                          <button
                            type="button"
                            onClick={() => setUrlInputOpen(false)}
                            aria-label="Cancel URL input"
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#103B32]/14 text-[#557068]"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Photo List */}
                  <div className="space-y-3">
                    {selected.photos.map((photo, idx) => {
                      const isBanner = selected.bannerUrl === photo.url;
                      return (
                        <div
                          key={photo.id}
                          className={`flex flex-col gap-3 rounded-2xl border p-3 sm:flex-row sm:items-center ${
                            isBanner
                              ? 'border-[#1D6B4F]/45 bg-[#F2F8F3]'
                              : 'border-[#103B32]/10 bg-white'
                          }`}
                        >
                          <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-[#10261F] sm:h-24 sm:w-32">
                            <AtlasImage src={photo.url} alt={photo.caption} loading="lazy" />
                            {isBanner && (
                              <span className="absolute left-2 top-2 rounded-full bg-[#FFBD54] px-2 py-0.5 text-[10px] font-bold text-[#10261F]">
                                Banner
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1 space-y-2">
                            <input
                              type="text"
                              value={photo.caption}
                              onChange={(e) => {
                                const next = selected.photos.map((p) =>
                                  p.id === photo.id ? { ...p, caption: e.target.value } : p
                                );
                                updateSelected({ photos: next });
                              }}
                              placeholder="Photo caption..."
                              className="w-full rounded-xl border border-[#103B32]/12 bg-white px-3 py-1.5 text-[13px] text-[#10261F]"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => updateSelected({ bannerUrl: photo.url })}
                                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${
                                  isBanner
                                    ? 'bg-[#103B32] text-white'
                                    : 'border border-[#103B32]/15 bg-white text-[#3B574F] hover:border-[#103B32]'
                                }`}
                              >
                                <Star
                                  className={`h-3 w-3 ${isBanner ? 'fill-[#FFBD54] text-[#FFBD54]' : ''}`}
                                />
                                {isBanner ? 'Trip Banner' : 'Use as Banner'}
                              </button>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => movePhoto(idx, -1)}
                                  disabled={idx === 0}
                                  aria-label="Move photo up"
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#103B32]/12 bg-white text-[#3B574F] disabled:opacity-25"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => movePhoto(idx, 1)}
                                  disabled={idx === selected.photos.length - 1}
                                  aria-label="Move photo down"
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#103B32]/12 bg-white text-[#3B574F] disabled:opacity-25"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSelected({
                                      photos: selected.photos.filter((p) => p.id !== photo.id),
                                    })
                                  }
                                  aria-label="Delete photo"
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#103B32]/12 bg-white text-[#B03A2E] hover:bg-[#FDF2F2]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* MOBILE SLIDE-UP TRIPS SHEET */}
      <AnimatePresence>
        {mobileSheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileSheetOpen(false)}
            className="fixed inset-0 z-50 flex items-end bg-[#081C15]/50 backdrop-blur-xs md:hidden"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[82dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-[#F5F8F3] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#103B32]/10 px-4 py-3.5">
                <div>
                  <h2 className="font-editorial text-[18px] font-semibold text-[#10261F]">
                    Organized Trips ({orderedTrips.length})
                  </h2>
                  <p className="text-[11.5px] text-[#5B756D]">
                    Upcoming departures &amp; previous trip photo folders
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  aria-label="Close trips sheet"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#103B32]/15 bg-white text-[#103B32]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="editorial-scroll flex-1 space-y-4 overflow-y-auto p-3 pb-6">
                <div>
                  <p className="mb-1.5 px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1D6B4F]">
                    Upcoming ({upcoming.length})
                  </p>
                  {upcoming.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#103B32]/16 bg-white/70 p-3 text-[12px] text-[#5B756D]">
                      No planned trip currently.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {upcoming.map((t) => renderTripRow(t, true))}
                    </div>
                  )}
                </div>

                <div>
                  <p className="mb-1.5 px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#607A72]">
                    Previous Trip Folders ({previous.length})
                  </p>
                  <div className="space-y-1.5">
                    {previous.map((t) => renderTripRow(t, true))}
                  </div>
                </div>
              </div>

              <div className="border-t border-[#103B32]/10 bg-white p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  onClick={handleAddTrip}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#103B32] py-3 text-[14px] font-semibold text-white"
                >
                  <Plus className="h-4 w-4 text-[#FFBD54]" />
                  Create New Upcoming Trip
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
