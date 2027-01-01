import type { Destination, DestinationPhoto } from '../types/atlas';

// Additional preview images and rights information live in public/gallery.
const selections: Record<string, [string, string[]]> = {
  'addis-ababa-piassa': ['addis', [
    'Piassa at first light', 'Addis after dark', 'Saint George’s Cathedral',
    'City light rail', 'Unity Park', 'Meskel Square', 'Above the capital',
  ]],
  'bahir-dar-lake-tana': ['bahir', [
    'Palm avenue', 'Lake Tana shoreline', 'Blue Nile Falls', 'The Blue Nile',
    'Lily pads on Lake Tana', 'Island church', 'Reed boats at dusk',
  ]],
  'gondar-fasil-ghebbi': ['gondar', [
    'Fasilides’ Castle', 'Looking over Gondar', 'Fasilides’ Bath', 'Debre Berhan Selassie',
    'Mentewab’s Castle', 'Fasil Ghebbi', 'Royal Enclosure',
  ]],
  'lalibela-rock-churches': ['lalibela', [
    'Church of Saint George', 'Bete Giyorgis', 'Bete Maryam', 'A traditional tukul',
    'Ritual drums', 'Bete Abba Libanos', 'The sunken courtyard',
  ]],
  'dallol-danakil-depression': ['dallol', [
    'Mineral terraces', 'The Dallol basin', 'Salt formations', 'Hydrothermal field',
    'Colours of the Danakil', 'Across the salt crust', 'Lake Asale salt flats',
  ]],
  'harar-jugol-night': ['harar', [
    'Lanterns in Jugol', 'Harar city gate', 'Jamia Mosque minaret', 'From Rimbaud House',
    'Inside a Harari home', 'Carved wooden door', 'Woven baskets',
  ]],
};

// Migrate once. Preserve custom stops and never refill an intentionally emptied gallery.
export function initialGallery(dest: Destination): DestinationPhoto[] {
  const selection = selections[dest.id];
  const photos = dest.photos ?? [];
  if (!selection || photos.length !== 2 || !photos.every(p => p.url.startsWith('/images/'))) {
    return photos.map(photo => ({ ...photo }));
  }
  const [prefix, captions] = selection;
  const hero = photos.find(photo => photo.url.endsWith('-hero.jpg'));
  const second = photos.find(photo => photo.url.endsWith('-2.jpg'));
  if (!hero || !second) return photos.map(photo => ({ ...photo }));
  return captions.map((caption, index) => ({
    id: `gallery-${prefix}-${index}`,
    url: index === 0 ? hero.url : index === captions.length - 1 ? second.url : `/gallery/${prefix}${index - 1}.jpg`,
    caption,
    locationNote: dest.shortName + ' · ' + dest.region.split(' · ')[0],
  }));
}
