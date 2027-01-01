import type { Destination, DestinationPhoto } from '../types/atlas';

/**
 * Provides initial map gallery photos for stops that do not already define
 * an explicit `galleryPhotos` array (such as newly created stops in Studio).
 * Preserves intentionally emptied arrays (`galleryPhotos: []`).
 */
export function initialGallery(dest: Destination): DestinationPhoto[] {
  if (Array.isArray(dest.galleryPhotos)) {
    return dest.galleryPhotos.map((photo) => ({ ...photo }));
  }
  return (dest.photos ?? []).map((photo) => ({ ...photo }));
}
