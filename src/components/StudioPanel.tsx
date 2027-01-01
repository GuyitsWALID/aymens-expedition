'use client';

import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Images,
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  Link2,
  MapPin,
  Plus,
  RotateCcw,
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
  PinIconId,
  StoryPillar,
  VideoLink,
} from '../types/atlas';
import { MOOD_LIST, MOOD_THEMES } from '../data/moodThemes';
import { ETHIOPIA_GPS_LANDMARKS, formatLatLon } from '../data/ethiopiaGeo';
import { PIN_ICON_OPTIONS, PinIcon } from './PinIcon';
import { AdminMapPicker } from './AdminMapPicker';
import { AtlasImage } from './AtlasImage';
import {
  compressImageFile,
  downloadAtlasJson,
  normalizeOrders,
  parseImportedAtlasJson,
} from '../lib/storage';
import { detectVideoPlatform, parseVideoUrl } from '../lib/videoParser';

interface StudioPanelProps {
  saveFailed: boolean;
  destinations: Destination[];
  onChangeDestinations: React.Dispatch<React.SetStateAction<Destination[]>>;
  onResetToStarter: () => void;
  onClose: () => void;
  onPreviewDestination: (dest: Destination) => void;
}

type EditorTab = 'pin' | 'story' | 'media' | 'gallery';

const PILLARS: StoryPillar[] = [
  'Wild Terrain',
  'Visit Ethiopia',
  'Culture & Faith',
  'Crew Stories',
  "Guide's Playbook",
];

function createBlankDestination(order: number): Destination {
  // Default coordinates on Simien Mountains (click anywhere on the live zoomable map to move!)
  const { lat, lon } = ETHIOPIA_GPS_LANDMARKS.simien;
  const id = `stop-${Date.now()}`;
  return {
    id,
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
    storySubtitle: 'Click the map to adjust this pin, then add your own field photos and story.',
    storyParagraphs: [
      'Write your first-person dispatch here. Separate paragraphs with a blank line so your story reads with generous magazine pacing.',
      'Add practical guide tips in the Field Notes panel below, add story media and select a separate set of photos for the pin gallery.',
    ],
    fieldNotes: [
      { label: 'Best Season', value: 'October to March for crisp mountain skies' },
      { label: 'Survival Kit', value: 'Warm evening layers, trail boots, and reusable water bottles' },
    ],
    galleryPhotos: [],
    photos: [
      {
        id: `photo-${Date.now()}`,
        url: '/ig/bale/tulu-dimtu-4377m.jpg',
        caption: 'Replace or add your own uploaded photographs in the Story Media tab.',
        locationNote: 'Ethiopian Highlands',
      },
    ],
    hoverPhotoId: `photo-${Date.now()}`,
    videos: [],
    featuredInTours: true,
    tourNote:
      'Custom private, group, or company multi-day trekking routes organized locally with Ethiopian Adventure Tour.',
    tourSuggestedDuration: '3–5 Days · Customizable',
  };
}

export function StudioPanel({
  saveFailed,
  destinations,
  onChangeDestinations,
  onResetToStarter,
  onClose,
  onPreviewDestination,
}: StudioPanelProps) {
  const ordered = useMemo(
    () => [...destinations].sort((a, b) => a.order - b.order),
    [destinations]
  );

  const [selectedId, setSelectedId] = useState<string>(ordered[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<EditorTab>('pin');
  const [statusMessage, setStatusMessage] = useState<string>('Saved on this device');
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoNote, setNewVideoNote] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const selected = ordered.find((d) => d.id === selectedId) ?? ordered[0];

  const editingGallery = activeTab === 'gallery';
  const photos = editingGallery ? selected?.galleryPhotos ?? [] : selected?.photos ?? [];
  const otherPhotos = editingGallery ? selected?.photos ?? [] : selected?.galleryPhotos ?? [];

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
  };

  const updateSelected = (patch: Partial<Destination>) => {
    if (!selected) return;
    const next = ordered.map((d) => (d.id === selected.id ? { ...d, ...patch } : d));
    onChangeDestinations(next);
    flashStatus('Updated');
  };

  const handleAddStop = () => {
    const fresh = createBlankDestination(ordered.length + 1);
    // Fix hoverPhotoId to match the generated first photo's id
    if (fresh.photos[0]) {
      fresh.hoverPhotoId = fresh.photos[0].id;
    }
    const next = normalizeOrders([...ordered, fresh]);
    onChangeDestinations(next);
    setSelectedId(fresh.id);
    setActiveTab('pin');
    flashStatus('New stop added to trail');
  };

  const handleDeleteStop = (id: string) => {
    if (ordered.length <= 1) {
      flashStatus('Keep at least 1 stop on the map');
      return;
    }
    const remaining = normalizeOrders(ordered.filter((d) => d.id !== id));
    onChangeDestinations(remaining);
    if (selectedId === id && remaining[0]) {
      setSelectedId(remaining[0].id);
    }
    flashStatus('Stop removed');
  };

  const handleMoveOrder = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= ordered.length) return;
    const copy = [...ordered];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reordered = copy.map((item, idx) => ({ ...item, order: idx + 1 }));
    onChangeDestinations(reordered);
    flashStatus('Trail sequence updated');
  };

  // Interactive click-to-place 3D pushpin directly on the live zoomable MapLibre Ethiopia map
  const handlePickLocation = (lat: number, lon: number) => {
    if (!selected) return;
    const formatted = formatLatLon(lat, lon);
    updateSelected({
      lat,
      lon,
      coordinatesLabel: formatted,
    });
    flashStatus(`Pin moved to ${formatted}`);
  };

  const setPhotos = (next: DestinationPhoto[]) => {
    if (editingGallery) {
      updateSelected({ galleryPhotos: next });
    } else {
      const cover = next.find(p => p.id === selected.hoverPhotoId) ?? next[0];
      updateSelected({ photos: next, hoverPhotoId: cover?.id ?? '' });
    }
  };

  const copyPhoto = (photo: DestinationPhoto) => {
    const copy = { ...photo, id: 'copy-' + Date.now() };
    if (editingGallery) {
      updateSelected({ photos: [...otherPhotos, copy], hoverPhotoId: selected.hoverPhotoId || copy.id });
    } else {
      updateSelected({ galleryPhotos: [...otherPhotos, copy] });
    }
  };

  // Local photo upload handler (drag & drop or file picker -> compressed -> IndexedDB)
  const handleFilesUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !selected) return;
    // Snapshot files before the picker resets or a drop event ends.
    const batch = Array.from(files);
    flashStatus('Preparing photos…');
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
        // Skip invalid file
      }
    }
    if (added.length > 0) {
      // The editor may have changed while these files were being compressed.
      onChangeDestinations(current => current.map(dest => {
        if (dest.id !== selected.id) return dest;
        return editingGallery
          ? { ...dest, galleryPhotos: [...(dest.galleryPhotos ?? []), ...added] }
          : { ...dest, photos: [...dest.photos, ...added], hoverPhotoId: dest.hoverPhotoId || added[0].id };
      }));
      flashStatus('Added ' + added.length + ' to ' + selected.shortName);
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
    flashStatus('Photo URL added');
  };

  const handleUpdatePhoto = (photoId: string, patch: Partial<DestinationPhoto>) => {
    if (!selected) return;
    setPhotos(photos.map(p => p.id === photoId ? { ...p, ...patch } : p));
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
    setPhotos(photos.filter(p => p.id !== photoId));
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
    flashStatus(`${parsed.platformLabel} linked`);
  };

  const handleDeleteVideo = (videoId: string) => {
    if (!selected) return;
    updateSelected({ videos: selected.videos.filter((v) => v.id !== videoId) });
  };

  const handleUpdateFieldNote = (idx: number, patch: Partial<FieldNote>) => {
    if (!selected) return;
    const copy = selected.fieldNotes.map((n, i) => (i === idx ? { ...n, ...patch } : n));
    updateSelected({ fieldNotes: copy });
  };

  const handleAddFieldNote = () => {
    if (!selected) return;
    updateSelected({
      fieldNotes: [...selected.fieldNotes, { label: 'Field Tip', value: '' }],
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
      const imported = parseImportedAtlasJson(text);
      onChangeDestinations(imported);
      if (imported[0]) setSelectedId(imported[0].id);
      flashStatus(`Imported ${imported.length} stops from JSON`);
    } catch (err) {
      flashStatus(err instanceof Error ? err.message : 'Invalid JSON file');
    }
    e.target.value = '';
  };

  if (!selected) return null;

  const detectedPreviewPlatform = newVideoUrl.trim()
    ? parseVideoUrl(newVideoUrl.trim()).platformLabel
    : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18120C]/55 p-2 backdrop-blur-md md:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 12 }}
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="archival-sheet flex h-[94dvh] w-full max-w-[1340px] flex-col overflow-hidden rounded-[2px] border border-[#5A3E24]/45 text-[#22150B] shadow-[0_32px_90px_rgba(16,10,5,0.5)]"
      >
        {/* TOP STUDIO HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#5A3E24]/25 bg-[#F5E8CE]/90 px-5 py-3.5 md:px-7">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#241C16] text-[#E5A03B]">
              <MapPin className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-editorial text-xl font-semibold leading-tight text-[#1E1610]">
                Aymen&apos;s Atlas Studio
              </h2>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8A6D4F]">
                Photos and stories · Saved in this browser
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#2D5A3D]/25 bg-[#2D5A3D]/10 px-3 py-1 font-mono text-[10px] font-medium text-[#275136] sm:inline-flex">
              <Check className="h-3 w-3" />
              {statusMessage}
            </span>

            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewDestination(selected);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#B84524] px-3.5 py-2 text-[12px] font-semibold text-[#FAF5EC] transition-colors hover:bg-[#9E381B]"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview Story
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Studio"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#5E4934]/18 bg-white text-[#221A14] hover:bg-[#221A14] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {saveFailed && (
          <p role="alert" className="bg-red-900 px-5 py-2 text-sm text-white">
            Changes couldn’t be saved in this browser. Export a backup before leaving and check available storage.
          </p>
        )}
        {/* BODY: LEFT TRAIL RAIL + RIGHT EDITOR WORKSPACE */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* LEFT RAIL — EXPEDITION TRAIL ORDER & BACKUP CONTROLS */}
          <aside className="flex shrink-0 flex-col border-b border-[#5E4934]/14 bg-[#F1E8DA]/80 md:w-[290px] md:border-b-0 md:border-r">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7D634A]">
                Expedition Trail ({ordered.length})
              </span>
              <button
                type="button"
                onClick={handleAddStop}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#241C16] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#FAF4EA] hover:bg-[#3A2C21]"
              >
                <Plus className="h-3 w-3 text-[#E5A03B]" />
                Add Stop
              </button>
            </div>

            {/* Ordered Pin List */}
            <div className="editorial-scroll flex gap-2 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-y-auto md:overflow-x-hidden">
              {ordered.map((dest, idx) => {
                const isSelected = dest.id === selected.id;
                const theme = MOOD_THEMES[dest.mood];
                return (
                  <div
                    key={dest.id}
                    className={`flex shrink-0 items-center justify-between gap-2 rounded-2xl border p-2.5 transition-all md:w-full ${
                      isSelected
                        ? 'border-[#B84524]/45 bg-[#FCF8F1] shadow-sm'
                        : 'border-transparent bg-white/45 hover:bg-white/80'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(dest.id)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold text-white"
                        style={{ backgroundColor: theme.pinBg }}
                      >
                        {String(dest.order).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#1E1610]">
                          {dest.shortName}
                        </p>
                        <p className="truncate font-mono text-[9.5px] text-[#846A50]">
                          {dest.photos.length} img · {dest.videos.length} vid
                        </p>
                      </div>
                    </button>

                    {/* Reorder Arrows */}
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        onClick={() => handleMoveOrder(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${dest.shortName} earlier on trail`}
                        className="cursor-pointer rounded p-0.5 text-[#7A614A] hover:bg-[#5E4934]/12 disabled:opacity-25"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveOrder(idx, 1)}
                        disabled={idx === ordered.length - 1}
                        aria-label={`Move ${dest.shortName} later on trail`}
                        className="cursor-pointer rounded p-0.5 text-[#7A614A] hover:bg-[#5E4934]/12 disabled:opacity-25"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Export / Import / Reset Footer */}
            <div className="flex flex-wrap items-center gap-2 border-t border-[#5E4934]/14 p-2.5 md:block md:space-y-2 md:p-3.5">
              <div className="flex flex-1 gap-2 md:grid md:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    downloadAtlasJson(ordered);
                    flashStatus('Exported Atlas JSON');
                  }}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#5E4934]/20 bg-[#FCF8F1] px-2.5 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#3B2E22] hover:bg-white"
                >
                  <Download className="h-3.5 w-3.5 text-[#B84524]" />
                  Export
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#5E4934]/20 bg-[#FCF8F1] px-2.5 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#3B2E22] hover:bg-white"
                >
                  <Upload className="h-3.5 w-3.5 text-[#2D5A3D]" />
                  Import
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </div>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#5E4934]/15 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7D644C] hover:border-[#B84524]/40 hover:text-[#B84524]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset Starter Atlas
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onResetToStarter();
                      setConfirmReset(false);
                      flashStatus('Reset to starter Ethiopia Atlas');
                    }}
                    className="flex-1 cursor-pointer rounded-xl bg-[#B84524] py-1.5 font-mono text-[10px] font-semibold uppercase text-white"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer rounded-xl border border-[#5E4934]/20 px-2.5 py-1.5 font-mono text-[10px] text-[#5C4936]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </aside>

          {/* RIGHT WORKSPACE — TABS + LIVE EDITOR */}
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {/* Editor Sub-Tabs & Stop Delete */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5E4934]/14 bg-[#FAF4EB] px-5 py-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'pin' as const, label: '1. Pin & Mood', icon: MapPin },
                  { id: 'story' as const, label: '2. Story & Notes', icon: FileText },
                  {
                    id: 'media' as const,
                    label: '3. Story Media',
                    icon: ImageIcon,
                  },
                  { id: 'gallery' as const, label: `4. Pin Gallery (${selected.galleryPhotos?.length ?? 0})`, icon: Images },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                        active
                          ? 'bg-[#241C16] text-[#FAF5EC]'
                          : 'text-[#624E3B] hover:bg-[#5E4934]/10'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => handleDeleteStop(selected.id)}
                disabled={ordered.length <= 1}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#9E3A1E] hover:bg-[#B84524]/10 disabled:opacity-35"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Stop
              </button>
            </div>

            {/* TAB CONTENT AREA */}
            <div className="editorial-scroll flex-1 overflow-y-auto p-5 md:p-7">
              {/* TAB 1: PIN PLACEMENT, METADATA, ICON & ADAPTIVE MOOD */}
              {activeTab === 'pin' && (
                <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
                  {/* Interactive Click-to-Place Ethiopia Map Picker */}
                  <div className="lg:col-span-6">
                    <div className="flex items-center justify-between">
                      <label className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7D634A]">
                        Click Ethiopia Map to Place Pin
                      </label>
                      <span className="font-mono text-[10.5px] font-semibold text-[#B84524]">
                        {selected.coordinatesLabel}
                      </span>
                    </div>

                    <AdminMapPicker
                      destinations={ordered}
                      selectedId={selected.id}
                      selectedName={selected.shortName}
                      onPickLocation={handlePickLocation}
                    />

                    {/* Tour Highlight Toggle */}
                    <div className="mt-5 rounded-2xl border border-[#D98A2B]/30 bg-[#FFF9EE] p-4">
                      <label className="flex cursor-pointer items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#5C3A0B]">
                            <Sparkles className="h-4 w-4 text-[#D98A2B]" />
                            Highlight in &ldquo;Next Trips&rdquo; (Ethiopian Adventure Tour)
                          </span>
                          <p className="mt-0.5 text-[12px] text-[#7D5E32]">
                            Lights up this pin with a golden halo when visitors explore bookable
                            stops.
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={selected.featuredInTours}
                          onChange={(e) => updateSelected({ featuredInTours: e.target.checked })}
                          className="mt-1 h-4 w-4 accent-[#D98A2B]"
                        />
                      </label>

                      {selected.featuredInTours && (
                        <div className="mt-3 space-y-2.5 border-t border-[#D98A2B]/20 pt-3">
                          <input
                            type="text"
                            value={selected.tourSuggestedDuration || ''}
                            onChange={(e) =>
                              updateSelected({ tourSuggestedDuration: e.target.value })
                            }
                            placeholder="Suggested duration (e.g. 2–3 Days · Customizable)"
                            className="w-full rounded-xl border border-[#5E4934]/18 bg-white px-3 py-2 text-[12.5px] text-[#221A14]"
                          />
                          <textarea
                            rows={2}
                            value={selected.tourNote}
                            onChange={(e) => updateSelected({ tourNote: e.target.value })}
                            placeholder="Organic guide note shown in the 'Walk This Route With Aymen' bridge..."
                            className="w-full resize-none rounded-xl border border-[#5E4934]/18 bg-white px-3 py-2 text-[12.5px] text-[#221A14]"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Basic Info + Pin Icon + Adaptive Mood Selector */}
                  <div className="space-y-5 lg:col-span-6">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                          Destination Title
                        </span>
                        <input
                          type="text"
                          value={selected.title}
                          onChange={(e) => updateSelected({ title: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-[#5E4934]/20 bg-white px-3 py-2 text-[13.5px]"
                        />
                      </label>
                      <label className="block">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                          Map Pin Short Label
                        </span>
                        <input
                          type="text"
                          value={selected.shortName}
                          onChange={(e) => updateSelected({ shortName: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-[#5E4934]/20 bg-white px-3 py-2 text-[13.5px]"
                        />
                      </label>
                      <label className="block">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                          Signature Video Stamp
                        </span>
                        <input
                          type="text"
                          value={selected.stamp}
                          onChange={(e) => updateSelected({ stamp: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-[#5E4934]/20 bg-white px-3 py-2 font-mono text-[12px]"
                        />
                      </label>
                      <label className="block">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                          Region
                        </span>
                        <input
                          type="text"
                          value={selected.region}
                          onChange={(e) => updateSelected({ region: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-[#5E4934]/20 bg-white px-3 py-2 text-[13px]"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <label className="block">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                          Elevation
                        </span>
                        <input
                          type="text"
                          value={selected.elevation}
                          onChange={(e) => updateSelected({ elevation: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-[#5E4934]/20 bg-white px-3 py-2 font-mono text-[12px]"
                        />
                      </label>
                      <label className="block">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                          Date / Season
                        </span>
                        <input
                          type="text"
                          value={selected.seasonLabel}
                          onChange={(e) => updateSelected({ seasonLabel: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-[#5E4934]/20 bg-white px-3 py-2 text-[12.5px]"
                        />
                      </label>
                      <label className="block">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                          Story Pillar
                        </span>
                        <select
                          value={selected.pillar}
                          onChange={(e) =>
                            updateSelected({ pillar: e.target.value as StoryPillar })
                          }
                          className="mt-1 w-full rounded-xl border border-[#5E4934]/20 bg-white px-2.5 py-2 text-[12.5px]"
                        >
                          {PILLARS.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    {/* Pin Icon Picker */}
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                        Expedition Pin Icon
                      </span>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {PIN_ICON_OPTIONS.map((opt) => {
                          const isPicked = selected.pinIcon === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateSelected({ pinIcon: opt.id as PinIconId })}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] transition-colors ${
                                isPicked
                                  ? 'border-[#241C16] bg-[#241C16] text-[#FAF5EC]'
                                  : 'border-[#5E4934]/18 bg-white text-[#524030] hover:border-[#B84524]/45'
                              }`}
                            >
                              <PinIcon icon={opt.id} className="h-3.5 w-3.5" />
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Adaptive Destination Mood Selector */}
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                        Adaptive Destination Color Mood
                      </span>
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {MOOD_LIST.map((mood) => {
                          const isPicked = selected.mood === mood.id;
                          return (
                            <button
                              key={mood.id}
                              type="button"
                              onClick={() => updateSelected({ mood: mood.id as MoodId })}
                              className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border p-3 text-left transition-all ${
                                isPicked
                                  ? 'border-[#B84524] bg-[#FCF8F1] ring-2 ring-[#B84524]/25'
                                  : 'border-[#5E4934]/16 bg-white/75 hover:bg-white'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="truncate text-[12.5px] font-semibold text-[#1E1610]">
                                  {mood.name}
                                </p>
                                <p className="truncate text-[10.5px] text-[#78614B]">
                                  {mood.subtitle}
                                </p>
                              </div>
                              <div className="flex shrink-0 -space-x-1">
                                {mood.swatches.map((hex, i) => (
                                  <span
                                    key={i}
                                    style={{ backgroundColor: hex }}
                                    className="h-5 w-5 rounded-full border border-black/15 shadow-sm"
                                  />
                                ))}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: STORY & FIELD NOTES */}
              {activeTab === 'story' && (
                <div className="mx-auto max-w-4xl space-y-6">
                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                      1-Line Hover Postcard Hook (Shown on Map Hover)
                    </span>
                    <input
                      type="text"
                      value={selected.hoverHook}
                      onChange={(e) => updateSelected({ hoverHook: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#5E4934]/20 bg-white px-3.5 py-2.5 text-[14px]"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <label className="block sm:col-span-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                        Editorial Story Headline
                      </span>
                      <input
                        type="text"
                        value={selected.storyTitle}
                        onChange={(e) => updateSelected({ storyTitle: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#5E4934]/20 bg-white px-3.5 py-2.5 font-editorial text-lg"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                        Reading Time
                      </span>
                      <input
                        type="text"
                        value={selected.readingTime}
                        onChange={(e) => updateSelected({ readingTime: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#5E4934]/20 bg-white px-3.5 py-2.5 font-mono text-[12.5px]"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                      Story Subtitle (Italic Lead)
                    </span>
                    <input
                      type="text"
                      value={selected.storySubtitle}
                      onChange={(e) => updateSelected({ storySubtitle: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#5E4934]/20 bg-white px-3.5 py-2.5 text-[14px]"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D634A]">
                      First-Person Field Story (Separate paragraphs with a blank line)
                    </span>
                    <textarea
                      rows={9}
                      value={selected.storyParagraphs.join('\n\n')}
                      onChange={(e) =>
                        updateSelected({
                          storyParagraphs: e.target.value
                            .split(/\n\s*\n/)
                            .map((p) => p.trim())
                            .filter(Boolean),
                        })
                      }
                      className="mt-1 w-full rounded-2xl border border-[#5E4934]/20 bg-white p-4 text-[14.5px] leading-relaxed"
                    />
                  </label>

                  {/* Dynamic Field Notes Manager */}
                  <div className="rounded-2xl border border-[#5E4934]/16 bg-[#FCF8F1] p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7D634A]">
                        Guide&apos;s Field Notes &amp; Practical Tips
                      </span>
                      <button
                        type="button"
                        onClick={handleAddFieldNote}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#241C16] px-3 py-1 font-mono text-[10px] uppercase text-[#FAF4EA]"
                      >
                        <Plus className="h-3 w-3 text-[#E5A03B]" />
                        Add Note
                      </button>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      {selected.fieldNotes.map((note, idx) => (
                        <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                          <input
                            type="text"
                            value={note.label}
                            onChange={(e) => handleUpdateFieldNote(idx, { label: e.target.value })}
                            placeholder="Label (e.g. Best Light)"
                            className="rounded-xl border border-[#5E4934]/18 bg-white px-3 py-2 font-mono text-[11.5px] sm:col-span-4"
                          />
                          <div className="flex gap-2 sm:col-span-8">
                            <input
                              type="text"
                              value={note.value}
                              onChange={(e) =>
                                handleUpdateFieldNote(idx, { value: e.target.value })
                              }
                              placeholder="Field note value..."
                              className="flex-1 rounded-xl border border-[#5E4934]/18 bg-white px-3 py-2 text-[13px]"
                            />
                            <button
                              type="button"
                              onClick={() => handleDeleteFieldNote(idx)}
                              aria-label="Delete field note"
                              className="cursor-pointer rounded-xl border border-[#5E4934]/15 px-2.5 text-[#9E3A1E] hover:bg-[#B84524]/10"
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

              {/* TAB 3: PHOTO UPLOAD / REORDER / HOVER PICKER + VIDEO LINKS */}
              {(activeTab === 'media' || editingGallery) && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  {/* PHOTO MANAGER */}
                  <div className="space-y-4 lg:col-span-7">
                    <div>
                      <h3 className="font-editorial text-xl font-semibold text-[#1E1610]">
                        {editingGallery ? 'Pin gallery' : 'Story photographs'}
                      </h3>
                      <p className="text-[12.5px] text-[#725C47]">
                        {editingGallery
                          ? 'Start with seven photos or add as many as you like. The first opens on hover or long press. Changes here only affect the gallery.'
                          : 'These photos appear on Learn more. Star a cover for the story and map marker, or copy a photo to the pin gallery.'}
                      </p>
                    </div>

                    {/* Drag & Drop Local Image Uploader */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingPhoto(true);
                      }}
                      onDragLeave={() => setIsDraggingPhoto(false)}
                      onDrop={handleDropPhotos}
                      onClick={() => fileInputRef.current?.click()}
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                        isDraggingPhoto
                          ? 'border-[#B84524] bg-[#B84524]/10'
                          : 'border-[#5E4934]/25 bg-[#FCF8F1] hover:border-[#B84524]/60'
                      }`}
                    >
                      <Upload className="h-6 w-6 text-[#B84524]" />
                      <p className="mt-2 text-[13.5px] font-semibold text-[#241C16]">
                        Drop photos here or click to upload from device
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B6F52]">
                        JPG · PNG · WEBP · Auto-optimized &amp; persisted locally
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

                    {/* Add by URL */}
                    <div className="flex flex-col gap-2 rounded-2xl border border-[#5E4934]/15 bg-white/80 p-3 sm:flex-row">
                      <input
                        type="url"
                        value={newPhotoUrl}
                        onChange={(e) => setNewPhotoUrl(e.target.value)}
                        placeholder="Or paste external image URL (https://...)"
                        className="min-w-0 flex-1 rounded-xl border border-[#5E4934]/18 bg-white px-3 py-2 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={newPhotoCaption}
                        onChange={(e) => setNewPhotoCaption(e.target.value)}
                        placeholder="Caption (optional)"
                        className="rounded-xl border border-[#5E4934]/18 bg-white px-3 py-2 text-[12.5px] sm:w-44"
                      />
                      <button
                        type="button"
                        onClick={handleAddPhotoUrl}
                        className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#241C16] px-4 py-2 text-[12px] font-semibold text-[#FAF4EA] hover:bg-[#3A2B20]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </div>

                    {/* Photo List */}
                    <div className="space-y-3">
                      {photos.map((photo, idx) => {
                        const copied = otherPhotos.some(other => other.url === photo.url);
                        const isHoverSignature = editingGallery ? idx === 0 :
                          selected.hoverPhotoId === photo.id ||
                          (!selected.hoverPhotoId && idx === 0);
                        return (
                          <div
                            key={photo.id}
                            className={`flex flex-col gap-3 rounded-2xl border p-3 sm:flex-row sm:items-center ${
                              isHoverSignature
                                ? 'border-[#D98A2B] bg-[#FFFBF2]'
                                : 'border-[#5E4934]/15 bg-white'
                            }`}
                          >
                            <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-[#221A14] sm:w-32">
                              <AtlasImage src={photo.url} alt={photo.caption} loading="lazy" />
                              {isHoverSignature && (
                                <span className="absolute left-1.5 top-1.5 rounded-full bg-[#D98A2B] px-2 py-0.5 font-mono text-[8.5px] font-semibold uppercase text-[#1B1208]">
                                  {editingGallery ? 'Opening photo' : '★ Cover'}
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
                                placeholder="Photo caption..."
                                className="w-full rounded-lg border border-[#5E4934]/16 bg-[#FCF9F3] px-2.5 py-1.5 text-[12.5px]"
                              />
                              <input
                                type="text"
                                value={photo.locationNote || ''}
                                onChange={(e) =>
                                  handleUpdatePhoto(photo.id, { locationNote: e.target.value })
                                }
                                placeholder="Location stamp (e.g. Fasil Ghebbi, Gondar)"
                                className="w-full rounded-lg border border-[#5E4934]/16 bg-[#FCF9F3] px-2.5 py-1 font-mono text-[11px]"
                              />

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                                {!editingGallery && <button
                                  type="button"
                                  onClick={() => updateSelected({ hoverPhotoId: photo.id })}
                                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${
                                    isHoverSignature
                                      ? 'bg-[#D98A2B] font-semibold text-[#1B1208]'
                                      : 'border border-[#5E4934]/20 text-[#66503C] hover:border-[#D98A2B]'
                                  }`}
                                >
                                  <Star
                                    className={`h-3 w-3 ${isHoverSignature ? 'fill-current' : ''}`}
                                  />
                                  {isHoverSignature ? 'Story cover' : 'Set cover'}
                                </button>}
                                <button type="button" disabled={copied} onClick={() => copyPhoto(photo)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#5E4934]/20 px-2.5 py-1 text-[11px] font-semibold text-[#29573f] disabled:cursor-default disabled:border-transparent">
                                  {copied ? <Check size={13} /> : <Plus size={13} />}
                                  {editingGallery ? (copied ? 'In story' : 'Copy to story') : (copied ? 'In gallery' : 'Copy to gallery')}
                                </button>

                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleMovePhoto(idx, -1)}
                                    disabled={idx === 0}
                                    aria-label="Move photo up"
                                    className="cursor-pointer rounded-lg border border-[#5E4934]/15 p-1 text-[#66503C] disabled:opacity-30"
                                  >
                                    <ArrowUp className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMovePhoto(idx, 1)}
                                    disabled={idx === photos.length - 1}
                                    aria-label="Move photo down"
                                    className="cursor-pointer rounded-lg border border-[#5E4934]/15 p-1 text-[#66503C] disabled:opacity-30"
                                  >
                                    <ArrowDown className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeletePhoto(photo.id)}
                                    aria-label="Delete photo"
                                    className="cursor-pointer rounded-lg border border-[#5E4934]/15 p-1 text-[#9E3A1E] hover:bg-[#B84524]/10"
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

                  {editingGallery ? (
                    <aside className="space-y-4 lg:col-span-5">
                      <h3 className="font-editorial text-xl font-semibold">From the story</h3>
                      <p className="text-[13px] text-[#725C47]">Reuse a photograph without changing the Learn more page. Each copy has its own caption and position.</p>
                      <div className="grid grid-cols-2 gap-3">
                        {otherPhotos.map(photo => {
                          const included = photos.some(p => p.url === photo.url);
                          return (
                            <button key={photo.id} type="button" disabled={included}
                              onClick={() => setPhotos([...photos, { ...photo, id: 'copy-' + Date.now() }])}
                              className="cursor-pointer overflow-hidden rounded-xl border border-[#5E4934]/20 bg-white disabled:cursor-default">
                              <div className="aspect-video"><AtlasImage src={photo.url} alt={photo.caption} loading="lazy" /></div>
                              <span className="block py-2 text-xs font-semibold text-[#29573f]">{included ? '✓ In gallery' : '+ Add to gallery'}</span>
                            </button>
                          );
                        })}
                      </div>
                    </aside>
                  ) : (
                  <div className="space-y-4 lg:col-span-5">
                    <div>
                      <h3 className="font-editorial text-xl font-semibold text-[#1E1610]">
                        Linked Video Dispatches
                      </h3>
                      <p className="text-[12.5px] text-[#725C47]">
                        Link YouTube Shorts, TikTok reels, Instagram Reels, or direct `.mp4` links
                        directly to this pin&apos;s destination story page.
                      </p>
                    </div>

                    <div className="space-y-2.5 rounded-2xl border border-[#5E4934]/16 bg-[#FCF8F1] p-4">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7D634A]">
                          <Link2 className="h-3.5 w-3.5 text-[#B84524]" />
                          Add Video Link
                        </span>
                        {detectedPreviewPlatform && (
                          <span className="rounded-full bg-[#2D5A3D]/14 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[#275136]">
                            Detected: {detectedPreviewPlatform}
                          </span>
                        )}
                      </div>

                      <input
                        type="url"
                        value={newVideoUrl}
                        onChange={(e) => setNewVideoUrl(e.target.value)}
                        placeholder="https://youtube.com/shorts/... or tiktok.com/..."
                        className="w-full rounded-xl border border-[#5E4934]/18 bg-white px-3 py-2 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={newVideoTitle}
                        onChange={(e) => setNewVideoTitle(e.target.value)}
                        placeholder="Dispatch title (e.g. VISIT GONDAR Night Reel)"
                        className="w-full rounded-xl border border-[#5E4934]/18 bg-white px-3 py-2 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={newVideoNote}
                        onChange={(e) => setNewVideoNote(e.target.value)}
                        placeholder="Short note (optional)"
                        className="w-full rounded-xl border border-[#5E4934]/18 bg-white px-3 py-2 text-[12.5px]"
                      />
                      <button
                        type="button"
                        onClick={handleAddVideo}
                        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#241C16] py-2.5 text-[12.5px] font-semibold text-[#FAF4EA] hover:bg-[#3A2B20]"
                      >
                        <Plus className="h-4 w-4 text-[#E5A03B]" />
                        Attach Video to {selected.shortName}
                      </button>
                    </div>

                    {/* Attached Videos List */}
                    <div className="space-y-2.5">
                      {selected.videos.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[#5E4934]/22 p-6 text-center font-mono text-[11px] text-[#8B7157]">
                          No videos linked to {selected.shortName} yet.
                        </div>
                      ) : (
                        selected.videos.map((v) => {
                          const parsed = parseVideoUrl(v.url, v.platform);
                          return (
                            <div
                              key={v.id}
                              className="flex items-start justify-between gap-3 rounded-2xl border border-[#5E4934]/15 bg-white p-3.5"
                            >
                              <div className="min-w-0 flex-1">
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE6D7] px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-[#6B5036]">
                                  <Video className="h-3 w-3 text-[#B84524]" />
                                  {parsed.platformLabel}
                                </span>
                                <p className="mt-1.5 text-[13px] font-semibold text-[#1E1610]">
                                  {v.title}
                                </p>
                                <p className="mt-0.5 truncate font-mono text-[10px] text-[#8B7157]">
                                  {v.url}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteVideo(v.id)}
                                aria-label={`Remove ${v.title}`}
                                className="cursor-pointer rounded-lg p-1.5 text-[#9E3A1E] hover:bg-[#B84524]/10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
