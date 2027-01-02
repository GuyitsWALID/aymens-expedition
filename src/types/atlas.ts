export type MoodId =
  | 'highland-basalt'
  | 'golden-lake'
  | 'twilight-gold'
  | 'rose-sandstone'
  | 'volcanic-sulfur'
  | 'lantern-ochre';

export type PinIconId =
  | 'compass'
  | 'waves'
  | 'castle'
  | 'landmark'
  | 'flame'
  | 'sparkles'
  | 'mountain'
  | 'tent'
  | 'camera'
  | 'tree'
  | 'sun';

export type StoryPillar =
  | 'Wild Terrain'
  | 'Visit Ethiopia'
  | 'Culture & Faith'
  | 'Crew Stories'
  | "Guide's Playbook";

export type VideoPlatform = 'youtube' | 'tiktok' | 'instagram' | 'direct' | 'other';

export interface MoodTheme {
  id: MoodId;
  name: string;
  subtitle: string;
  bg: string;
  bgDeep: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  muted: string;
  accent: string;
  accentSecondary: string;
  accentText: string;
  border: string;
  pinBg: string;
  swatches: [string, string, string];
}

export interface DestinationPhoto {
  id: string;
  url: string;
  caption: string;
  locationNote?: string;
}

export interface VideoLink {
  id: string;
  title: string;
  url: string;
  platform?: VideoPlatform;
  duration?: string;
  note?: string;
  viewsNote?: string;
}

export interface FieldNote {
  label: string;
  value: string;
}

export interface Destination {
  id: string;
  order: number;
  title: string;
  shortName: string;
  region: string;
  stamp: string; // e.g. "🇪🇹 VISIT GONDAR, ETHIOPIA"
  /** Real-world WGS84 latitude (degrees North) */
  lat: number;
  /** Real-world WGS84 longitude (degrees East) */
  lon: number;
  /** Legacy percentage coordinates preserved for backward-compatible JSON import/export */
  mapX?: number;
  mapY?: number;
  coordinatesLabel: string; // e.g. "12.61°N, 37.47°E"
  elevation: string; // e.g. "2,133m"
  seasonLabel: string; // e.g. "Jan 2026"
  readingTime: string; // e.g. "4 min read"
  pillar: StoryPillar;
  pinIcon: PinIconId;
  mood: MoodId;
  hoverHook: string;
  storyTitle: string;
  storySubtitle: string;
  storyParagraphs: string[];
  fieldNotes: FieldNote[];
  photos: DestinationPhoto[];
  /** Independent, ordered selection for the map. Absent in legacy exports. */
  galleryPhotos?: DestinationPhoto[];
  /** Signature photo for the map marker and story cover. */
  hoverPhotoId: string;
  videos: VideoLink[];
  featuredInTours: boolean;
  tourNote: string;
  tourSuggestedDuration?: string;
  /** Transparent editorial attribution tag (verified vs editable field draft) */
  verificationNote?: string;
}

export interface TripFormatInfo {
  id: 'private' | 'group' | 'custom' | 'companies';
  title: string;
  tagline: string;
  description: string;
  idealFor: string;
  sampleRoutes: string[];
}

export interface TripPhoto {
  id: string;
  url: string;
  caption: string;
}

export interface OrganizedTrip {
  id: string;
  title: string;
  editionBadge?: string;
  destinationLabel: string;
  destinationId?: string;
  /** ISO date YYYY-MM-DD */
  startDate: string;
  /** ISO date YYYY-MM-DD — trip automatically moves to Previous Trips once today > endDate */
  endDate: string;
  durationLabel: string;
  departureCity: string;
  priceLabel?: string;
  spotsLabel?: string;
  bannerUrl: string;
  instagramPostUrl?: string;
  summary: string;
  highlights: string[];
  included: string[];
  whatToBring: string[];
  photos: TripPhoto[];
  /** Optional manual override so Aymen can archive a trip early before its date passes */
  forceArchived?: boolean;
}

export type ActiveView = 'atlas' | 'stories' | 'trips' | 'about';
