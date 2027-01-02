import { initialGallery } from '../data/pinGalleries';
import type { Destination, OrganizedTrip } from '../types/atlas';
import { getDestinationLatLon } from '../data/ethiopiaGeo';

const DB_NAME = 'aymen-atlas-db';
const DB_VERSION = 6;
const STORE_NAME = 'atlas-state';
const RECORD_KEY = 'destinations-v6-ig-verified';
const FALLBACK_LS_KEY = 'aymen-atlas-destinations-v6-ig-verified';
const TRIPS_RECORD_KEY = 'trips-v1-ig-curated';
const TRIPS_FALLBACK_LS_KEY = 'aymen-atlas-trips-v1-ig-curated';

function openAtlasDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const timer = window.setTimeout(() => reject(new Error('IndexedDB timeout')), 1200);
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => {
        window.clearTimeout(timer);
        resolve(request.result);
      };
      request.onerror = () => {
        window.clearTimeout(timer);
        reject(request.error ?? new Error('IndexedDB open failed'));
      };
      request.onblocked = () => {
        window.clearTimeout(timer);
        reject(new Error('IndexedDB blocked'));
      };
    } catch (err) {
      window.clearTimeout(timer);
      reject(err);
    }
  });
}

export async function loadDestinations(fallback: Destination[]): Promise<Destination[]> {
  if (typeof window === 'undefined') {
    return normalizeOrders(fallback);
  }
  try {
    const db = await openAtlasDb();
    const stored = await new Promise<Destination[] | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result as Destination[] | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (Array.isArray(stored) && stored.length > 0) {
      return normalizeOrders(stored);
    }
  } catch {
    // Graceful localStorage fallback
    try {
      const raw = window.localStorage.getItem(FALLBACK_LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Destination[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return normalizeOrders(parsed);
        }
      }
    } catch {
      // Ignore storage read failures
    }
  }
  return normalizeOrders(fallback);
}

export async function saveDestinations(destinations: Destination[]): Promise<void> {
  if (typeof window === 'undefined') return;
  const ordered = normalizeOrders(destinations);
  let db: IDBDatabase;
  try {
    db = await openAtlasDb();
  } catch {
    // Only use the fallback when reads would also use it. Propagate quota failures.
    window.localStorage.setItem(FALLBACK_LS_KEY, JSON.stringify(ordered));
    return;
  }
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(ordered, RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function clearStoredDestinations(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const db = await openAtlasDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
  try {
    window.localStorage.removeItem(FALLBACK_LS_KEY);
  } catch {
    // Ignore
  }
}

export async function loadTrips(fallback: OrganizedTrip[]): Promise<OrganizedTrip[]> {
  if (typeof window === 'undefined') return fallback;
  try {
    const db = await openAtlasDb();
    const stored = await new Promise<OrganizedTrip[] | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(TRIPS_RECORD_KEY);
      req.onsuccess = () => resolve(req.result as OrganizedTrip[] | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (Array.isArray(stored)) {
      return stored;
    }
  } catch {
    try {
      const raw = window.localStorage.getItem(TRIPS_FALLBACK_LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as OrganizedTrip[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read failures
    }
  }
  return fallback;
}

export async function saveTrips(trips: OrganizedTrip[]): Promise<void> {
  if (typeof window === 'undefined') return;
  let db: IDBDatabase;
  try {
    db = await openAtlasDb();
  } catch {
    window.localStorage.setItem(TRIPS_FALLBACK_LS_KEY, JSON.stringify(trips));
    return;
  }
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(trips, TRIPS_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function clearStoredTrips(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const db = await openAtlasDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(TRIPS_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
  try {
    window.localStorage.removeItem(TRIPS_FALLBACK_LS_KEY);
  } catch {
    // Ignore
  }
}

export function normalizeOrders(destinations: Destination[]): Destination[] {
  return [...destinations]
    .sort((a, b) => a.order - b.order)
    .map((dest, index) => ({
      ...dest,
      order: index + 1,
      galleryPhotos: Array.isArray(dest.galleryPhotos) ? dest.galleryPhotos : initialGallery(dest),
    }));
}

/**
 * Compresses an uploaded image File cleanly via offscreen Canvas (max 1600px)
 * so real user camera-roll photos store crisply inside IndexedDB.
 */
export function compressImageFile(file: File, maxDimension = 1600, quality = 0.84): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image'));
      img.onload = () => {
        const { width, height } = img;
        if (width <= maxDimension && height <= maxDimension && file.size < 450_000) {
          resolve(dataUrl);
          return;
        }
        const ratio = Math.min(maxDimension / width, maxDimension / height, 1);
        const targetW = Math.round(width * ratio);
        const targetH = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const outputMime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
        try {
          const compressed = canvas.toDataURL(outputMime, quality);
          resolve(compressed.startsWith('data:image/') ? compressed : dataUrl);
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function downloadAtlasJson(destinations: Destination[], trips?: OrganizedTrip[]): void {
  if (typeof window === 'undefined') return;
  const payload = {
    schema: 'aymen-survival-field-atlas',
    version: 3,
    exportedAt: new Date().toISOString(),
    destinations: normalizeOrders(destinations),
    ...(trips ? { trips } : {}),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `aymen-ethiopia-atlas-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedAtlasBundle(rawText: string): {
  destinations: Destination[];
  trips?: OrganizedTrip[];
} {
  const destinations = parseImportedAtlasJson(rawText);
  const parsed = JSON.parse(rawText) as unknown;
  const trips =
    parsed &&
    typeof parsed === 'object' &&
    'trips' in parsed &&
    Array.isArray((parsed as { trips: unknown }).trips)
      ? ((parsed as { trips: OrganizedTrip[] }).trips)
      : undefined;
  return { destinations, trips };
}

export function parseImportedAtlasJson(rawText: string): Destination[] {
  const parsed = JSON.parse(rawText) as unknown;
  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && 'destinations' in parsed && Array.isArray((parsed as { destinations: unknown }).destinations)
      ? (parsed as { destinations: unknown[] }).destinations
      : null;

  if (!list || list.length === 0) {
    throw new Error('No destinations found in JSON file.');
  }

  const valid = list
    .filter(
      (item): item is Destination =>
        Boolean(
          item &&
            typeof item === 'object' &&
            'id' in item &&
            'title' in item &&
            (('lat' in item && 'lon' in item) || 'coordinatesLabel' in item)
        )
    )
    .map((item) => {
      const gps = getDestinationLatLon(item);
      return { ...item, lat: gps.lat, lon: gps.lon };
    });

  if (valid.length === 0) {
    throw new Error('JSON file does not match the Aymen Atlas format.');
  }

  return normalizeOrders(valid);
}
