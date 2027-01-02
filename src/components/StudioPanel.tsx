'use client';

import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  Images,
  Link2,
  MapPin,
  MoreHorizontal,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import type {
  Destination,
  DestinationPhoto,
  FieldNote,
  MoodId,
  OrganizedTrip,
  PinIconId,
  StoryPillar,
  VideoLink,
} from '../types/atlas';
import { MOOD_LIST } from '../data/moodThemes';
import { ETHIOPIA_GPS_LANDMARKS, formatLatLon } from '../data/ethiopiaGeo';
import { getTodayIsoLocal, splitTripsByDate } from '../data/starterTrips';
import { PIN_ICON_OPTIONS, PinIcon } from './PinIcon';
import { AdminMapPicker } from './AdminMapPicker';
import { AtlasImage } from './AtlasImage';
import { MadeByBadge } from './MadeByBadge';
import { StudioTripsManager } from './StudioTripsManager';
import {
  compressImageFile,
  downloadAtlasJson,
  normalizeOrders,
  parseImportedAtlasBundle,
} from '../lib/storage';
import { detectVideoPlatform, parseVideoUrl } from '../lib/videoParser';

interface StudioPanelProps {
  saveFailed: boolean;
  destinations: Destination[];
  trips: OrganizedTrip[];
  onChangeDestinations: React.Dispatch<React.SetStateAction<Destination[]>>;
  onChangeTrips: React.Dispatch<React.SetStateAction<OrganizedTrip[]>>;
  onResetToStarter: () => void;
  onClose: () => void;
  onPreviewDestination: (dest: Destination) => void;
}

type StudioSection = 'stops' | 'trips';
type EditorTab = 'pin' | 'story' | 'media' | 'gallery';

const PILLARS: StoryPillar[] = [
  'Wild Terrain',
  'Visit Ethiopia',
  'Culture & Faith',
  'Crew Stories',
  "Guide's Playbook",
];

function createBlankDestination(order: number): Destination {
  const { lat, lon } = ETHIOPIA_GPS_LANDMARKS.simien;
  const now = Date.now();
  const photoId = `photo-${now}`;
  return {
    id: `stop-${now}`,
    order,
    title: 'Simien Mountains Escarpment',
    shortName: 'Simien',
    region: 'Amhara Region · Highlands',
    stamp: '🇪🇹 VISIT SIMIEN, ETHIOPIA',
    lat,
    lon,
    coordinatesLabel: formatLatLon(lat, lon),
    elevation: '3,600m',
    seasonLabel: 'Dry Season',
    readingTime: '3 min read',
    pillar: 'Wild Terrain',
    pinIcon: 'mountain',
    mood: 'highland-basalt',
    hoverHook: 'High-altitude ridgelines, Gelada troops, and cloud-level campfires.',
    storyTitle: 'Above the Clouds: Trekking the Simien Escarpment',
    storySubtitle: 'Tap the map to move this pin, then add your own photos and story.',
    storyParagraphs: [
      'Write your first-person field story here. Separate paragraphs with a blank line for clean magazine pacing.',
      'Add practical tips in Field Notes below, and upload story photos or a separate pin gallery whenever you are ready.',
    ],
    fieldNotes: [
      { label: 'Best Season', value: 'October to March for crisp mountain skies' },
      { label: 'What to Pack', value: 'Warm evening layers, trail boots, and reusable water' },
    ],
    galleryPhotos: [],
    photos: [
      {
        id: photoId,
        url: '/ig/bale/tulu-dimtu-4377m.jpg',
        caption: 'Replace or upload your own photographs in the Photos tab.',
        locationNote: 'Ethiopian Highlands',
      },
    ],
    hoverPhotoId: photoId,
    videos: [],
    featuredInTours: true,
    tourNote:
      'Custom private, group, or company multi-day trekking routes organized locally with Ethiopian Adventure Tour.',
    tourSuggestedDuration: '3–5 Days · Customizable',
  };
}

function getStopCover(dest: Destination): string | undefined {
  return dest.photos.find((p) => p.id === dest.hoverPhotoId)?.url ?? dest.photos[0]?.url;
}

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-[#103B32]/15 bg-white px-3.5 py-2.5 text-[14px] text-[#10261F] placeholder:text-[#789188] transition-colors focus:border-[#1D6B4F] focus:outline-none focus:ring-2 focus:ring-[#1D6B4F]/15';

export function StudioPanel({
  saveFailed,
  destinations,
  trips,
  onChangeDestinations,
  onChangeTrips,
  onResetToStarter,
  onClose,
  onPreviewDestination,
}: StudioPanelProps) {
  const ordered = useMemo(
    () => [...destinations].sort((a, b) => a.order - b.order),
    [destinations]
  );
  const hasUpcomingTrip = useMemo(
    () => splitTripsByDate(trips, getTodayIsoLocal()).upcoming.length > 0,
    [trips]
  );

  const [studioSection, setStudioSection] = useState<StudioSection>('stops');
  const [selectedId, setSelectedId] = useState<string>(ordered[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<EditorTab>('pin');
  const [statusMessage, setStatusMessage] = useState<string>('Saved');
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  // Clean progressive disclosure toggles
  const [mobileStopsOpen, setMobileStopsOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [urlInputOpen, setUrlInputOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pendingRowDeleteId, setPendingRowDeleteId] = useState<string | null>(null);

  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoNote, setNewVideoNote] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const selected = ordered.find((d) => d.id === selectedId) ?? ordered[0];
  const editingGallery = activeTab === 'gallery';
  const photos = editingGallery ? selected?.galleryPhotos ?? [] : selected?.photos ?? [];
  const otherPhotos = editingGallery ? selected?.photos ?? [] : selected?.galleryPhotos ?? [];

  const flashStatus = (msg: string) => setStatusMessage(msg);

  const selectStop = (id: string) => {
    setSelectedId(id);
    setConfirmDelete(false);
    setPendingRowDeleteId(null);
    setMobileStopsOpen(false);
  };

  const updateSelected = (patch: Partial<Destination>) => {
    if (!selected) return;
    const next = ordered.map((d) => (d.id === selected.id ? { ...d, ...patch } : d));
    onChangeDestinations(next);
    flashStatus('Saved');
  };

  const handleAddStop = () => {
    const fresh = createBlankDestination(ordered.length + 1);
    const next = normalizeOrders([...ordered, fresh]);
    onChangeDestinations(next);
    setSelectedId(fresh.id);
    setActiveTab('pin');
    setMobileStopsOpen(false);
    setConfirmDelete(false);
    flashStatus('New stop added');
  };

  const handleDeleteStop = (id: string) => {
    if (ordered.length <= 1) {
      flashStatus('Keep at least 1 stop');
      return;
    }
    const remaining = normalizeOrders(ordered.filter((d) => d.id !== id));
    onChangeDestinations(remaining);
    if (selectedId === id && remaining[0]) {
      setSelectedId(remaining[0].id);
    }
    setConfirmDelete(false);
    setPendingRowDeleteId(null);
    flashStatus('Stop removed');
  };

  const handleMoveOrder = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= ordered.length) return;
    const copy = [...ordered];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChangeDestinations(copy.map((item, idx) => ({ ...item, order: idx + 1 })));
    flashStatus('Trail order updated');
  };

  const handlePickLocation = (lat: number, lon: number) => {
    if (!selected) return;
    const formatted = formatLatLon(lat, lon);
    updateSelected({ lat, lon, coordinatesLabel: formatted });
    flashStatus(`Pinned ${formatted}`);
  };

  const setPhotos = (next: DestinationPhoto[]) => {
    if (editingGallery) {
      updateSelected({ galleryPhotos: next });
    } else {
      const cover = next.find((p) => p.id === selected.hoverPhotoId) ?? next[0];
      updateSelected({ photos: next, hoverPhotoId: cover?.id ?? '' });
    }
  };

  const copyPhoto = (photo: DestinationPhoto) => {
    const copy = { ...photo, id: `copy-${Date.now()}` };
    if (editingGallery) {
      updateSelected({
        photos: [...otherPhotos, copy],
        hoverPhotoId: selected.hoverPhotoId || copy.id,
      });
      flashStatus('Copied to story');
    } else {
      updateSelected({ galleryPhotos: [...otherPhotos, copy] });
      flashStatus('Copied to gallery');
    }
  };

  const handleFilesUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !selected) return;
    const batch = Array.from(files);
    flashStatus('Optimizing photos…');
    const added: DestinationPhoto[] = [];
    for (let i = 0; i < batch.length; i++) {
      const file = batch[i];
      if (!file.type.startsWith('image/')) continue;
      try {
        const dataUrl = await compressImageFile(file);
        added.push({
          id: `upload-${Date.now()}-${i}`,
          url: dataUrl,
          caption: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
          locationNote: selected.title,
        });
      } catch {
        // Skip unreadable image
      }
    }
    if (added.length > 0) {
      onChangeDestinations((current) =>
        current.map((dest) => {
          if (dest.id !== selected.id) return dest;
          return editingGallery
            ? { ...dest, galleryPhotos: [...(dest.galleryPhotos ?? []), ...added] }
            : {
                ...dest,
                photos: [...dest.photos, ...added],
                hoverPhotoId: dest.hoverPhotoId || added[0].id,
              };
        })
      );
      flashStatus(`Added ${added.length} photo${added.length === 1 ? '' : 's'}`);
    } else {
      flashStatus('No readable images selected');
    }
  };

  const handleDropPhotos = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    void handleFilesUpload(e.dataTransfer.files);
  };

  const handleAddPhotoUrl = () => {
    if (!selected || !newPhotoUrl.trim()) return;
    const photo: DestinationPhoto = {
      id: `url-${Date.now()}`,
      url: newPhotoUrl.trim(),
      caption: newPhotoCaption.trim() || `${selected.title} field frame`,
      locationNote: selected.title,
    };
    setPhotos([...photos, photo]);
    setNewPhotoUrl('');
    setNewPhotoCaption('');
    setUrlInputOpen(false);
    flashStatus('Photo added');
  };

  const handleUpdatePhoto = (photoId: string, patch: Partial<DestinationPhoto>) => {
    if (!selected) return;
    setPhotos(photos.map((p) => (p.id === photoId ? { ...p, ...patch } : p)));
  };

  const handleMovePhoto = (idx: number, delta: -1 | 1) => {
    if (!selected) return;
    const target = idx + delta;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setPhotos(copy);
  };

  const handleDeletePhoto = (photoId: string) => {
    if (!selected) return;
    setPhotos(photos.filter((p) => p.id !== photoId));
    flashStatus('Photo removed');
  };

  const handleAddVideo = () => {
    if (!selected || !newVideoUrl.trim()) return;
    const detected = detectVideoPlatform(newVideoUrl.trim());
    const parsed = parseVideoUrl(newVideoUrl.trim(), detected);
    const link: VideoLink = {
      id: `vid-${Date.now()}`,
      title: newVideoTitle.trim() || `${selected.shortName} ${parsed.platformLabel}`,
      url: newVideoUrl.trim(),
      platform: detected,
      note: newVideoNote.trim() || undefined,
    };
    updateSelected({ videos: [...selected.videos, link] });
    setNewVideoTitle('');
    setNewVideoUrl('');
    setNewVideoNote('');
    flashStatus(`${parsed.platformLabel} attached`);
  };

  const handleDeleteVideo = (videoId: string) => {
    if (!selected) return;
    updateSelected({ videos: selected.videos.filter((v) => v.id !== videoId) });
    flashStatus('Video removed');
  };

  const handleUpdateFieldNote = (idx: number, patch: Partial<FieldNote>) => {
    if (!selected) return;
    const copy = selected.fieldNotes.map((n, i) => (i === idx ? { ...n, ...patch } : n));
    updateSelected({ fieldNotes: copy });
  };

  const handleAddFieldNote = () => {
    if (!selected) return;
    updateSelected({
      fieldNotes: [...selected.fieldNotes, { label: 'Tip', value: '' }],
    });
  };

  const handleDeleteFieldNote = (idx: number) => {
    if (!selected) return;
    updateSelected({
      fieldNotes: selected.fieldNotes.filter((_, i) => i !== idx),
    });
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const { destinations: imported, trips: importedTrips } = parseImportedAtlasBundle(text);
      onChangeDestinations(imported);
      if (importedTrips) onChangeTrips(importedTrips);
      if (imported[0]) setSelectedId(imported[0].id);
      setToolsMenuOpen(false);
      flashStatus(
        importedTrips
          ? `Imported ${imported.length} stops & ${importedTrips.length} trips`
          : `Imported ${imported.length} stops`
      );
    } catch (err) {
      flashStatus(err instanceof Error ? err.message : 'Invalid JSON file');
    }
    e.target.value = '';
  };

  if (!selected) return null;

  const detectedPreviewPlatform = newVideoUrl.trim()
    ? parseVideoUrl(newVideoUrl.trim()).platformLabel
    : null;

  const galleryCount = selected.galleryPhotos?.length ?? 0;

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[#F5F8F3] text-[#10261F] md:h-[100dvh] md:overflow-hidden">
      {/* Hidden JSON importer input */}
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportJson}
        className="hidden"
      />

      {/* SLIM STICKY TOP BAR */}
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#103B32]/10 bg-[#F5F8F3]/92 px-3.5 backdrop-blur-md md:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Ethiopia Atlas"
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#103B32]/14 bg-white px-3 text-[13px] font-semibold text-[#103B32] transition-colors hover:bg-[#103B32] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Atlas</span>
          </button>

          <div className="flex min-w-0 items-center gap-2">
            <h1 className="hidden truncate font-editorial text-[19px] font-semibold tracking-tight text-[#10261F] sm:block">
              Atlas Studio
            </h1>
            <div className="inline-flex items-center gap-0.5 rounded-full border border-[#103B32]/14 bg-[#E6EFE7] p-0.5">
              <button
                type="button"
                onClick={() => setStudioSection('stops')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[12px] font-semibold transition-all ${
                  studioSection === 'stops'
                    ? 'bg-white text-[#103B32] shadow-xs'
                    : 'text-[#446158] hover:text-[#10261F]'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Stops</span>
              </button>
              <button
                type="button"
                onClick={() => setStudioSection('trips')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[12px] font-semibold transition-all ${
                  studioSection === 'trips'
                    ? 'bg-white text-[#103B32] shadow-xs'
                    : 'text-[#446158] hover:text-[#10261F]'
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>Trips</span>
                {hasUpcomingTrip && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#D98A2B]"
                  />
                )}
              </button>
            </div>
            <span className="hidden items-center gap-1 rounded-full bg-[#E3F0E7] px-2.5 py-0.5 text-[11px] font-medium text-[#16573F] lg:inline-flex">
              <Check className="h-3 w-3" />
              {statusMessage}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onPreviewDestination(selected)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#103B32] px-3.5 text-[13px] font-semibold text-[#F9FBF5] transition-colors hover:bg-[#175245]"
          >
            <Eye className="h-3.5 w-3.5 text-[#FFBD54]" />
            <span>Preview</span>
          </button>

          {/* Quiet Backup / Import / Reset Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setToolsMenuOpen((o) => !o);
                setConfirmReset(false);
              }}
              aria-label="Backup, import, and reset options"
              aria-expanded={toolsMenuOpen}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#103B32]/14 bg-white text-[#103B32] transition-colors hover:bg-[#E7F0E6]"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            <AnimatePresence>
              {toolsMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      setConfirmReset(false);
                    }}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-11 z-50 w-56 overflow-hidden rounded-2xl border border-[#103B32]/15 bg-white p-1.5 shadow-[0_18px_48px_rgba(8,30,22,0.18)]"
                  >
                    <p className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B756D]">
                      Saved in this browser
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        downloadAtlasJson(ordered, trips);
                        setToolsMenuOpen(false);
                        flashStatus('Backup exported');
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#10261F] hover:bg-[#EEF4ED]"
                    >
                      <Download className="h-4 w-4 text-[#1D6B4F]" />
                      Export JSON Backup
                    </button>
                    <button
                      type="button"
                      onClick={() => importInputRef.current?.click()}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#10261F] hover:bg-[#EEF4ED]"
                    >
                      <Upload className="h-4 w-4 text-[#1D6B4F]" />
                      Import JSON File
                    </button>

                    <div className="my-1 border-t border-[#103B32]/10" />

                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#B03A2E] hover:bg-[#FDF2F2]"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Reset Starter Atlas
                      </button>
                    ) : (
                      <div className="space-y-1.5 p-2">
                        <p className="text-[12px] text-[#5B756D]">
                          Restore all 13 starter stops?
                        </p>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onResetToStarter();
                              setConfirmReset(false);
                              setToolsMenuOpen(false);
                              flashStatus('Starter atlas restored');
                            }}
                            className="flex-1 cursor-pointer rounded-lg bg-[#B03A2E] py-1.5 text-[12px] font-semibold text-white"
                          >
                            Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="flex-1 cursor-pointer rounded-lg border border-[#103B32]/15 py-1.5 text-[12px] font-medium text-[#3B574F]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {saveFailed && (
        <p role="alert" className="bg-[#9E2A2B] px-4 py-2 text-center text-[13px] font-medium text-white">
          Browser storage is full — export a JSON backup from the ⋯ menu before leaving.
        </p>
      )}

      {studioSection === 'trips' ? (
        <StudioTripsManager
          trips={trips}
          destinations={ordered}
          onChangeTrips={onChangeTrips}
          onFlashStatus={flashStatus}
        />
      ) : (
      <>
      {/* MOBILE COMPACT STOP SWITCHER (SINGLE CLEAN ROW — ZERO CLUTTER!) */}
      <div className="sticky top-14 z-20 flex items-center justify-between gap-2 border-b border-[#103B32]/10 bg-white/95 px-3.5 py-2.5 backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={() => setMobileStopsOpen(true)}
          aria-label="Choose or reorder expedition stops"
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl border border-[#103B32]/14 bg-[#F5F8F3] px-2.5 py-1.5 text-left"
        >
          <span className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-[#103B32]/20 bg-[#103B32]">
            <AtlasImage
              src={getStopCover(selected)}
              alt={selected.shortName}
              fallbackBg="#103B32"
              fallbackAccent="#FFBD54"
            />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold leading-tight text-[#10261F]">
              {selected.shortName}
            </p>
            <p className="truncate text-[11px] text-[#557068]">
              Stop {selected.order} of {ordered.length} · Tap to switch
            </p>
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 text-[#47645C]" />
        </button>

        <button
          type="button"
          onClick={handleAddStop}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#103B32] px-3 text-[13px] font-semibold text-white"
        >
          <Plus className="h-4 w-4 text-[#FFBD54]" />
          New
        </button>
      </div>

      {/* MAIN WORKSPACE: DESKTOP SIDEBAR + EDITOR */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* DESKTOP LEFT SIDEBAR */}
        <aside className="hidden w-[272px] shrink-0 flex-col border-r border-[#103B32]/10 bg-[#EDF3EC]/70 md:flex">
          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#49665D]">
              Stops ({ordered.length})
            </span>
            <button
              type="button"
              onClick={handleAddStop}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#103B32] px-3 py-1 text-[12px] font-semibold text-[#F9FBF5] transition-colors hover:bg-[#175245]"
            >
              <Plus className="h-3.5 w-3.5 text-[#FFBD54]" />
              New Stop
            </button>
          </div>

          <div className="editorial-scroll flex-1 space-y-1 overflow-y-auto px-3 pb-4">
            {ordered.map((dest, idx) => {
              const isSelected = dest.id === selected.id;
              const cover = getStopCover(dest);
              return (
                <div
                  key={dest.id}
                  className={`group flex items-center justify-between gap-2 rounded-2xl border p-2 transition-all ${
                    isSelected
                      ? 'border-[#103B32]/25 bg-white shadow-[0_4px_14px_rgba(16,59,50,0.08)]'
                      : 'border-transparent hover:bg-white/65'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectStop(dest.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                  >
                    <span
                      className={`h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 bg-[#103B32] ${
                        isSelected ? 'border-[#FFBD54]' : 'border-white'
                      }`}
                    >
                      <AtlasImage
                        src={cover}
                        alt={dest.shortName}
                        fallbackBg="#103B32"
                        fallbackAccent="#FFBD54"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-[#10261F]">
                        {dest.shortName}
                      </p>
                      <p className="truncate font-mono text-[10px] text-[#5B756D]">
                        {String(dest.order).padStart(2, '0')} · {dest.photos.length} story ·{' '}
                        {dest.galleryPhotos?.length ?? 0} deck
                      </p>
                    </div>
                  </button>

                  {pendingRowDeleteId === dest.id ? (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDeleteStop(dest.id)}
                        className="cursor-pointer rounded-lg bg-[#B03A2E] px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#932D22]"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingRowDeleteId(null)}
                        aria-label="Cancel delete"
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-[#103B32]/15 bg-white text-[#557068]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-0.5 opacity-55 transition-opacity group-hover:opacity-100">
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${dest.shortName} up`}
                          className="cursor-pointer rounded p-0.5 text-[#3B574F] hover:bg-[#103B32]/10 disabled:opacity-20"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(idx, 1)}
                          disabled={idx === ordered.length - 1}
                          aria-label={`Move ${dest.shortName} down`}
                          className="cursor-pointer rounded p-0.5 text-[#3B574F] hover:bg-[#103B32]/10 disabled:opacity-20"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPendingRowDeleteId(dest.id)}
                        disabled={ordered.length <= 1}
                        aria-label={`Delete ${dest.shortName}`}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#B03A2E]/80 hover:bg-[#FDF2F2] hover:text-[#B03A2E] disabled:opacity-20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center border-t border-[#103B32]/10 px-4 py-3">
            <MadeByBadge variant="editorial" />
          </div>
        </aside>

        {/* RIGHT EDITOR AREA */}
        <main className="flex min-w-0 flex-1 flex-col md:overflow-hidden">
          {/* CLEAN SINGLE-ROW 4-TAB BAR */}
          <div className="border-b border-[#103B32]/10 bg-[#F5F8F3] px-3.5 py-2.5 md:px-8">
            <div
              role="tablist"
              aria-label="Stop editor sections"
              className="grid grid-cols-4 gap-1 rounded-2xl bg-[#E4EDE5] p-1 md:inline-flex md:gap-1"
            >
              {[
                { id: 'pin' as const, label: 'Location', icon: MapPin },
                { id: 'story' as const, label: 'Story', icon: FileText },
                { id: 'media' as const, label: 'Photos', icon: ImageIcon },
                { id: 'gallery' as const, label: `Gallery (${galleryCount})`, icon: Images },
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

          {/* TAB CONTENT */}
          <div className="editorial-scroll flex-1 px-4 py-5 pb-16 md:overflow-y-auto md:px-8 md:py-7">
            {/* TAB 1: LOCATION & ESSENTIALS */}
            {activeTab === 'pin' && (
              <div className="mx-auto max-w-5xl space-y-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Live Map Picker */}
                  <div className="lg:col-span-6">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-[#10261F]">
                        Pin Position
                      </span>
                      <span className="font-mono text-[11.5px] font-medium text-[#1D6B4F]">
                        {selected.coordinatesLabel}
                      </span>
                    </div>

                    <AdminMapPicker
                      destinations={ordered}
                      selectedId={selected.id}
                      selectedName={selected.shortName}
                      onPickLocation={handlePickLocation}
                    />
                  </div>

                  {/* Essential Stop Fields */}
                  <div className="space-y-4 lg:col-span-6">
                    <div className="rounded-2xl border border-[#103B32]/10 bg-white p-4 shadow-[0_2px_10px_rgba(16,59,50,0.04)] sm:p-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="block sm:col-span-2">
                          <span className="text-[12px] font-semibold text-[#3B574F]">
                            Destination Name
                          </span>
                          <input
                            type="text"
                            value={selected.title}
                            onChange={(e) => updateSelected({ title: e.target.value })}
                            className={INPUT_CLASS}
                          />
                        </label>

                        <label className="block">
                          <span className="text-[12px] font-semibold text-[#3B574F]">
                            Short Map Label
                          </span>
                          <input
                            type="text"
                            value={selected.shortName}
                            onChange={(e) => updateSelected({ shortName: e.target.value })}
                            className={INPUT_CLASS}
                          />
                        </label>

                        <label className="block">
                          <span className="text-[12px] font-semibold text-[#3B574F]">
                            Elevation
                          </span>
                          <input
                            type="text"
                            value={selected.elevation}
                            onChange={(e) => updateSelected({ elevation: e.target.value })}
                            className={`${INPUT_CLASS} font-mono text-[13px]`}
                          />
                        </label>

                        <label className="block sm:col-span-2">
                          <span className="text-[12px] font-semibold text-[#3B574F]">
                            Region
                          </span>
                          <input
                            type="text"
                            value={selected.region}
                            onChange={(e) => updateSelected({ region: e.target.value })}
                            className={INPUT_CLASS}
                          />
                        </label>
                      </div>
                    </div>

                    {/* Bookable in Next Trips */}
                    <div className="rounded-2xl border border-[#103B32]/12 bg-[#EAF2EC]/75 p-4">
                      <label className="flex cursor-pointer items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#103B32]">
                            <Sparkles className="h-4 w-4 text-[#D98A2B]" />
                            Feature in &ldquo;Next Trips&rdquo;
                          </span>
                          <p className="mt-0.5 text-[12px] text-[#4C6860]">
                            Highlights this stop for travelers looking to book a trip.
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={selected.featuredInTours}
                          onChange={(e) => updateSelected({ featuredInTours: e.target.checked })}
                          className="h-5 w-5 shrink-0 cursor-pointer accent-[#103B32]"
                        />
                      </label>

                      {selected.featuredInTours && (
                        <div className="mt-3.5 space-y-2.5 border-t border-[#103B32]/10 pt-3.5">
                          <input
                            type="text"
                            value={selected.tourSuggestedDuration || ''}
                            onChange={(e) =>
                              updateSelected({ tourSuggestedDuration: e.target.value })
                            }
                            placeholder="Duration (e.g. 2–3 Days · Private or Group)"
                            className="w-full rounded-xl border border-[#103B32]/14 bg-white px-3 py-2 text-[13px] text-[#10261F] focus:border-[#1D6B4F] focus:outline-none"
                          />
                          <textarea
                            rows={2}
                            value={selected.tourNote}
                            onChange={(e) => updateSelected({ tourNote: e.target.value })}
                            placeholder="Short note shown in the 'Visit with Aymen' section..."
                            className="w-full resize-none rounded-xl border border-[#103B32]/14 bg-white px-3 py-2 text-[13px] text-[#10261F] focus:border-[#1D6B4F] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Collapsible Style & Extra Details (Kept out of the way by default) */}
                <div className="overflow-hidden rounded-2xl border border-[#103B32]/12 bg-white">
                  <button
                    type="button"
                    onClick={() => setAdvancedOpen((v) => !v)}
                    aria-expanded={advancedOpen}
                    className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left transition-colors hover:bg-[#F5F8F3]"
                  >
                    <span className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#10261F]">
                      <SlidersHorizontal className="h-4 w-4 text-[#1D6B4F]" />
                      Story Theme &amp; Extra Details
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#557068] transition-transform ${
                        advancedOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {advancedOpen && (
                    <div className="space-y-5 border-t border-[#103B32]/10 p-4 sm:p-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <label className="block">
                          <span className="text-[12px] font-semibold text-[#3B574F]">
                            Season / Date
                          </span>
                          <input
                            type="text"
                            value={selected.seasonLabel}
                            onChange={(e) => updateSelected({ seasonLabel: e.target.value })}
                            className={INPUT_CLASS}
                          />
                        </label>
                        <label className="block">
                          <span className="text-[12px] font-semibold text-[#3B574F]">
                            Category
                          </span>
                          <select
                            value={selected.pillar}
                            onChange={(e) =>
                              updateSelected({ pillar: e.target.value as StoryPillar })
                            }
                            className={INPUT_CLASS}
                          >
                            {PILLARS.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block">
                          <span className="text-[12px] font-semibold text-[#3B574F]">
                            Video Stamp
                          </span>
                          <input
                            type="text"
                            value={selected.stamp}
                            onChange={(e) => updateSelected({ stamp: e.target.value })}
                            className={`${INPUT_CLASS} font-mono text-[12px]`}
                          />
                        </label>
                      </div>

                      {/* Story Color Palette */}
                      <div>
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          Story Page Color Palette
                        </span>
                        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                          {MOOD_LIST.map((mood) => {
                            const isPicked = selected.mood === mood.id;
                            return (
                              <button
                                key={mood.id}
                                type="button"
                                onClick={() => updateSelected({ mood: mood.id as MoodId })}
                                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition-all ${
                                  isPicked
                                    ? 'border-[#103B32] bg-[#EDF4EE] ring-2 ring-[#103B32]/15'
                                    : 'border-[#103B32]/12 bg-white hover:border-[#103B32]/30'
                                }`}
                              >
                                <span className="truncate text-[12.5px] font-semibold text-[#10261F]">
                                  {mood.name}
                                </span>
                                <div className="flex shrink-0 -space-x-1">
                                  {mood.swatches.map((hex, i) => (
                                    <span
                                      key={i}
                                      style={{ backgroundColor: hex }}
                                      className="h-4 w-4 rounded-full border border-black/15"
                                    />
                                  ))}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Pin Icon */}
                      <div>
                        <span className="text-[12px] font-semibold text-[#3B574F]">
                          Icon Tag
                        </span>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {PIN_ICON_OPTIONS.map((opt) => {
                            const isPicked = selected.pinIcon === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateSelected({ pinIcon: opt.id as PinIconId })}
                                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                                  isPicked
                                    ? 'border-[#103B32] bg-[#103B32] text-white'
                                    : 'border-[#103B32]/15 bg-[#F5F8F3] text-[#3B574F] hover:border-[#103B32]/35'
                                }`}
                              >
                                <PinIcon icon={opt.id} className="h-3.5 w-3.5" />
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quiet Delete Stop Footer */}
                <div className="flex items-center justify-between border-t border-[#103B32]/10 pt-4">
                  <span className="text-[12px] text-[#607A72]">
                    Changes save automatically on this device.
                  </span>
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      disabled={ordered.length <= 1}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-semibold text-[#B03A2E] transition-colors hover:bg-[#FDF2F2] disabled:opacity-35"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete Stop
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDeleteStop(selected.id)}
                        className="cursor-pointer rounded-xl bg-[#B03A2E] px-3 py-1.5 text-[12px] font-semibold text-white"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="cursor-pointer rounded-xl border border-[#103B32]/15 bg-white px-3 py-1.5 text-[12px] font-medium text-[#3B574F]"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: STORY & FIELD NOTES */}
            {activeTab === 'story' && (
              <div className="mx-auto max-w-3xl space-y-5">
                <div className="space-y-4 rounded-2xl border border-[#103B32]/10 bg-white p-4 shadow-[0_2px_10px_rgba(16,59,50,0.04)] sm:p-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <label className="block sm:col-span-3">
                      <span className="text-[12px] font-semibold text-[#3B574F]">
                        Story Headline
                      </span>
                      <input
                        type="text"
                        value={selected.storyTitle}
                        onChange={(e) => updateSelected({ storyTitle: e.target.value })}
                        className={`${INPUT_CLASS} font-editorial text-[18px]`}
                      />
                    </label>
                    <label className="block">
                      <span className="text-[12px] font-semibold text-[#3B574F]">
                        Read Time
                      </span>
                      <input
                        type="text"
                        value={selected.readingTime}
                        onChange={(e) => updateSelected({ readingTime: e.target.value })}
                        className={`${INPUT_CLASS} font-mono text-[13px]`}
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-[12px] font-semibold text-[#3B574F]">
                      Subtitle
                    </span>
                    <input
                      type="text"
                      value={selected.storySubtitle}
                      onChange={(e) => updateSelected({ storySubtitle: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </label>

                  <label className="block">
                    <span className="text-[12px] font-semibold text-[#3B574F]">
                      Short Map Summary (1 line)
                    </span>
                    <input
                      type="text"
                      value={selected.hoverHook}
                      onChange={(e) => updateSelected({ hoverHook: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </label>

                  <label className="block">
                    <span className="text-[12px] font-semibold text-[#3B574F]">
                      Story Body (leave a blank line between paragraphs)
                    </span>
                    <textarea
                      rows={8}
                      value={selected.storyParagraphs.join('\n\n')}
                      onChange={(e) =>
                        updateSelected({
                          storyParagraphs: e.target.value
                            .split(/\n\s*\n/)
                            .map((p) => p.trim())
                            .filter(Boolean),
                        })
                      }
                      className={`${INPUT_CLASS} leading-relaxed`}
                    />
                  </label>
                </div>

                {/* Field Notes */}
                <div className="rounded-2xl border border-[#103B32]/10 bg-white p-4 shadow-[0_2px_10px_rgba(16,59,50,0.04)] sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-[14px] font-semibold text-[#10261F]">
                        Field Notes
                      </h2>
                      <p className="text-[12px] text-[#5B756D]">
                        Quick practical tips shown beside your story.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddFieldNote}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#103B32] px-3 py-1.5 text-[12px] font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#FFBD54]" />
                      Add Note
                    </button>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {selected.fieldNotes.map((note, idx) => (
                      <div key={idx} className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={note.label}
                          onChange={(e) => handleUpdateFieldNote(idx, { label: e.target.value })}
                          placeholder="Label (e.g. Best Time)"
                          className="rounded-xl border border-[#103B32]/14 bg-[#F7FAF6] px-3 py-2 text-[13px] font-medium text-[#10261F] sm:w-40 focus:border-[#1D6B4F] focus:outline-none"
                        />
                        <div className="flex flex-1 gap-2">
                          <input
                            type="text"
                            value={note.value}
                            onChange={(e) => handleUpdateFieldNote(idx, { value: e.target.value })}
                            placeholder="Details..."
                            className="flex-1 rounded-xl border border-[#103B32]/14 bg-white px-3 py-2 text-[13.5px] text-[#10261F] focus:border-[#1D6B4F] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteFieldNote(idx)}
                            aria-label="Delete field note"
                            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#103B32]/12 text-[#B03A2E] hover:bg-[#FDF2F2]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3 (STORY PHOTOS & VIDEOS) AND TAB 4 (INDEPENDENT PIN GALLERY) */}
            {(activeTab === 'media' || editingGallery) && (
              <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Photo Upload & List */}
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <h2 className="font-editorial text-[22px] font-semibold text-[#10261F]">
                        {editingGallery ? 'Pin Cover Gallery' : 'Story Photographs'}
                      </h2>
                      <p className="text-[13px] text-[#557068]">
                        {editingGallery
                          ? 'Shown on pin hover or press-and-hold, and automatically included in the destination’s Learn more photo gallery.'
                          : 'Shown on the Learn more page. Star one as the map pin & hero cover.'}
                      </p>
                    </div>
                  </div>

                  {/* Clean Upload Box */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(true);
                    }}
                    onDragLeave={() => setIsDraggingPhoto(false)}
                    onDrop={handleDropPhotos}
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                      isDraggingPhoto
                        ? 'border-[#1D6B4F] bg-[#E3F0E7]'
                        : 'border-[#103B32]/20 bg-white hover:border-[#1D6B4F]/60 hover:bg-[#F8FBF7]'
                    }`}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5F1E8] text-[#103B32]">
                      <Upload className="h-5 w-5" />
                    </span>
                    <p className="mt-2.5 text-[14px] font-semibold text-[#10261F]">
                      Tap or drop photos to upload
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#5B756D]">
                      Select one or multiple photos · Automatically compressed
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        void handleFilesUpload(e.target.files);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </div>

                  {/* Optional URL paste toggle */}
                  <div>
                    {!urlInputOpen ? (
                      <button
                        type="button"
                        onClick={() => setUrlInputOpen(true)}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-semibold text-[#1D6B4F] hover:underline"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        Or add a photo by URL
                      </button>
                    ) : (
                      <div className="flex flex-col gap-2 rounded-2xl border border-[#103B32]/12 bg-white p-3 sm:flex-row">
                        <input
                          type="url"
                          value={newPhotoUrl}
                          onChange={(e) => setNewPhotoUrl(e.target.value)}
                          placeholder="https://..."
                          className="min-w-0 flex-1 rounded-xl border border-[#103B32]/15 px-3 py-2 text-[13px] focus:border-[#1D6B4F] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={newPhotoCaption}
                          onChange={(e) => setNewPhotoCaption(e.target.value)}
                          placeholder="Caption (optional)"
                          className="rounded-xl border border-[#103B32]/15 px-3 py-2 text-[13px] sm:w-40 focus:border-[#1D6B4F] focus:outline-none"
                        />
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={handleAddPhotoUrl}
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

                  {/* Clean Photo Cards */}
                  <div className="space-y-3">
                    {photos.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-[#103B32]/18 bg-white/70 p-8 text-center text-[13px] text-[#5B756D]">
                        No photos in {editingGallery ? 'this pin gallery' : 'this story'} yet.
                        Upload above or reuse from the other collection.
                      </div>
                    )}
                    {photos.map((photo, idx) => {
                      const copied = otherPhotos.some((other) => other.url === photo.url);
                      const isPrimary = editingGallery
                        ? idx === 0
                        : selected.hoverPhotoId === photo.id ||
                          (!selected.hoverPhotoId && idx === 0);
                      return (
                        <div
                          key={photo.id}
                          className={`flex flex-col gap-3 rounded-2xl border p-3 transition-colors sm:flex-row sm:items-center ${
                            isPrimary
                              ? 'border-[#1D6B4F]/45 bg-[#F2F8F3]'
                              : 'border-[#103B32]/10 bg-white'
                          }`}
                        >
                          <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-[#10261F] sm:h-24 sm:w-28">
                            <AtlasImage src={photo.url} alt={photo.caption} loading="lazy" />
                            {isPrimary && (
                              <span className="absolute left-2 top-2 rounded-full bg-[#FFBD54] px-2 py-0.5 text-[10px] font-bold text-[#10261F]">
                                {editingGallery ? 'First' : 'Cover'}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1 space-y-2">
                            <input
                              type="text"
                              value={photo.caption}
                              onChange={(e) =>
                                handleUpdatePhoto(photo.id, { caption: e.target.value })
                              }
                              placeholder="Caption..."
                              className="w-full rounded-xl border border-[#103B32]/12 bg-white px-3 py-1.5 text-[13px] text-[#10261F] focus:border-[#1D6B4F] focus:outline-none"
                            />
                            <input
                              type="text"
                              value={photo.locationNote || ''}
                              onChange={(e) =>
                                handleUpdatePhoto(photo.id, { locationNote: e.target.value })
                              }
                              placeholder="Location note (optional)"
                              className="w-full rounded-xl border border-[#103B32]/12 bg-white px-3 py-1 text-[12px] text-[#4C6860] focus:border-[#1D6B4F] focus:outline-none"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {!editingGallery && (
                                  <button
                                    type="button"
                                    onClick={() => updateSelected({ hoverPhotoId: photo.id })}
                                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                                      isPrimary
                                        ? 'bg-[#103B32] text-white'
                                        : 'border border-[#103B32]/15 bg-white text-[#3B574F] hover:border-[#103B32]'
                                    }`}
                                  >
                                    <Star
                                      className={`h-3 w-3 ${isPrimary ? 'fill-[#FFBD54] text-[#FFBD54]' : ''}`}
                                    />
                                    {isPrimary ? 'Cover' : 'Set cover'}
                                  </button>
                                )}

                                <button
                                  type="button"
                                  disabled={copied}
                                  onClick={() => copyPhoto(photo)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#103B32]/15 bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#1D6B4F] hover:bg-[#EAF2EC] disabled:cursor-default disabled:border-transparent disabled:bg-transparent disabled:text-[#607A72]"
                                >
                                  {copied ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                                  {editingGallery
                                    ? copied
                                      ? 'In story'
                                      : 'Copy to story'
                                    : copied
                                      ? 'In gallery'
                                      : 'Copy to gallery'}
                                </button>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleMovePhoto(idx, -1)}
                                  disabled={idx === 0}
                                  aria-label="Move photo up"
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#103B32]/12 bg-white text-[#3B574F] disabled:opacity-25"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMovePhoto(idx, 1)}
                                  disabled={idx === photos.length - 1}
                                  aria-label="Move photo down"
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#103B32]/12 bg-white text-[#3B574F] disabled:opacity-25"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePhoto(photo.id)}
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

                {/* Right Column: Reuse Story Photos (Gallery Tab) OR Video Dispatches (Photos Tab) */}
                {editingGallery ? (
                  <aside className="space-y-3 lg:col-span-5">
                    <div className="rounded-2xl border border-[#103B32]/10 bg-white p-4 sm:p-5">
                      <h3 className="text-[15px] font-semibold text-[#10261F]">
                        Quick-add from Story
                      </h3>
                      <p className="mt-1 text-[12.5px] text-[#557068]">
                        Copy any story shot into the pin gallery without linking their captions or
                        order.
                      </p>
                      <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                        {otherPhotos.map((photo) => {
                          const included = photos.some((p) => p.url === photo.url);
                          return (
                            <button
                              key={photo.id}
                              type="button"
                              disabled={included}
                              onClick={() => {
                                setPhotos([...photos, { ...photo, id: `copy-${Date.now()}` }]);
                                flashStatus('Added to gallery');
                              }}
                              className="cursor-pointer overflow-hidden rounded-xl border border-[#103B32]/14 bg-[#F7FAF6] text-center transition-colors hover:border-[#1D6B4F] disabled:cursor-default disabled:opacity-65"
                            >
                              <div className="aspect-[4/3] bg-[#10261F]">
                                <AtlasImage src={photo.url} alt={photo.caption} loading="lazy" />
                              </div>
                              <span className="block py-1.5 text-[11.5px] font-semibold text-[#103B32]">
                                {included ? '✓ In gallery' : '+ Add'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </aside>
                ) : (
                  <aside className="space-y-4 lg:col-span-5">
                    <div className="rounded-2xl border border-[#103B32]/10 bg-white p-4 sm:p-5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-[15px] font-semibold text-[#10261F]">
                          Video Links
                        </h3>
                        {detectedPreviewPlatform && (
                          <span className="rounded-full bg-[#E3F0E7] px-2.5 py-0.5 text-[11px] font-semibold text-[#16573F]">
                            {detectedPreviewPlatform}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[12.5px] text-[#557068]">
                        Attach YouTube Shorts, Instagram Reels, or TikTok clips to this stop.
                      </p>

                      <div className="mt-3.5 space-y-2.5">
                        <input
                          type="url"
                          value={newVideoUrl}
                          onChange={(e) => setNewVideoUrl(e.target.value)}
                          placeholder="Paste YouTube, Instagram, or TikTok link"
                          className="w-full rounded-xl border border-[#103B32]/15 bg-[#F8FBF7] px-3 py-2 text-[13px] focus:border-[#1D6B4F] focus:bg-white focus:outline-none"
                        />
                        <input
                          type="text"
                          value={newVideoTitle}
                          onChange={(e) => setNewVideoTitle(e.target.value)}
                          placeholder="Video title"
                          className="w-full rounded-xl border border-[#103B32]/15 bg-[#F8FBF7] px-3 py-2 text-[13px] focus:border-[#1D6B4F] focus:bg-white focus:outline-none"
                        />
                        <input
                          type="text"
                          value={newVideoNote}
                          onChange={(e) => setNewVideoNote(e.target.value)}
                          placeholder="Short note (optional)"
                          className="w-full rounded-xl border border-[#103B32]/15 bg-[#F8FBF7] px-3 py-2 text-[13px] focus:border-[#1D6B4F] focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddVideo}
                          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#103B32] py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#175245]"
                        >
                          <Plus className="h-4 w-4 text-[#FFBD54]" />
                          Add Video
                        </button>
                      </div>

                      <div className="mt-4 space-y-2">
                        {selected.videos.length === 0 ? (
                          <p className="rounded-xl border border-dashed border-[#103B32]/15 py-5 text-center text-[12.5px] text-[#607A72]">
                            No videos linked yet.
                          </p>
                        ) : (
                          selected.videos.map((v) => {
                            const parsed = parseVideoUrl(v.url, v.platform);
                            return (
                              <div
                                key={v.id}
                                className="flex items-start justify-between gap-2.5 rounded-xl border border-[#103B32]/10 bg-[#F7FAF6] p-3"
                              >
                                <div className="min-w-0 flex-1">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F0E7] px-2 py-0.5 text-[10.5px] font-semibold text-[#16573F]">
                                    <Video className="h-3 w-3" />
                                    {parsed.platformLabel}
                                  </span>
                                  <p className="mt-1 text-[13px] font-semibold text-[#10261F]">
                                    {v.title}
                                  </p>
                                  <p className="truncate font-mono text-[10.5px] text-[#607A72]">
                                    {v.url}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteVideo(v.id)}
                                  aria-label={`Remove ${v.title}`}
                                  className="cursor-pointer rounded-lg p-1.5 text-[#B03A2E] hover:bg-[#FDF2F2]"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </aside>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* MOBILE SLIDE-UP STOPS SHEET (CLEAN SWITCHING + REORDERING) */}
      <AnimatePresence>
        {mobileStopsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileStopsOpen(false)}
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
                    Expedition Stops ({ordered.length})
                  </h2>
                  <p className="text-[11.5px] text-[#5B756D]">
                    Tap a stop to edit or use arrows to reorder the trail
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileStopsOpen(false)}
                  aria-label="Close stops sheet"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#103B32]/15 bg-white text-[#103B32]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="editorial-scroll flex-1 space-y-1.5 overflow-y-auto p-3 pb-6">
                {ordered.map((dest, idx) => {
                  const isSelected = dest.id === selected.id;
                  return (
                    <div
                      key={dest.id}
                      className={`flex items-center justify-between gap-2 rounded-2xl border p-2.5 ${
                        isSelected
                          ? 'border-[#103B32]/30 bg-white shadow-xs'
                          : 'border-[#103B32]/8 bg-white/70'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectStop(dest.id)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                      >
                        <span
                          className={`h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 bg-[#103B32] ${
                            isSelected ? 'border-[#FFBD54]' : 'border-white'
                          }`}
                        >
                          <AtlasImage
                            src={getStopCover(dest)}
                            alt={dest.shortName}
                            fallbackBg="#103B32"
                            fallbackAccent="#FFBD54"
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[14.5px] font-semibold text-[#10261F]">
                            {dest.shortName}
                          </p>
                          <p className="truncate text-[11.5px] text-[#5B756D]">
                            #{dest.order} · {dest.photos.length} story ·{' '}
                            {dest.galleryPhotos?.length ?? 0} gallery
                          </p>
                        </div>
                      </button>

                      {pendingRowDeleteId === dest.id ? (
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteStop(dest.id)}
                            className="cursor-pointer rounded-xl bg-[#B03A2E] px-2.5 py-1.5 text-[12px] font-semibold text-white"
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingRowDeleteId(null)}
                            aria-label="Cancel delete"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#103B32]/14 bg-[#F5F8F3] text-[#4C6860]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move ${dest.shortName} up`}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#103B32]/12 bg-[#F5F8F3] text-[#3B574F] disabled:opacity-25"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(idx, 1)}
                            disabled={idx === ordered.length - 1}
                            aria-label={`Move ${dest.shortName} down`}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#103B32]/12 bg-[#F5F8F3] text-[#3B574F] disabled:opacity-25"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingRowDeleteId(dest.id)}
                            disabled={ordered.length <= 1}
                            aria-label={`Delete ${dest.shortName}`}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#B03A2E]/20 bg-[#FDF5F5] text-[#B03A2E] hover:bg-[#FBE6E6] disabled:opacity-25"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-[#103B32]/10 bg-white p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  onClick={handleAddStop}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#103B32] py-3 text-[14px] font-semibold text-white"
                >
                  <Plus className="h-4 w-4 text-[#FFBD54]" />
                  Add New Destination Stop
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </>
      )}
    </div>
  );
}
