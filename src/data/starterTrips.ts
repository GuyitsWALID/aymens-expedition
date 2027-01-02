import type { OrganizedTrip } from '../types/atlas';

/** Local calendar date as ISO YYYY-MM-DD (avoids UTC midnight off-by-one shifts). */
export function getTodayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** A trip stays active as a Next Trip through its endDate (inclusive) unless manually archived. */
export function isTripUpcoming(trip: OrganizedTrip, todayIso: string): boolean {
  if (trip.forceArchived) return false;
  if (!trip.endDate) return false;
  return trip.endDate >= todayIso;
}

export function splitTripsByDate(trips: OrganizedTrip[], todayIso: string) {
  const upcoming = trips
    .filter((t) => isTripUpcoming(t, todayIso))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const previous = trips
    .filter((t) => !isTripUpcoming(t, todayIso))
    .sort((a, b) => b.endDate.localeCompare(a.endDate));
  return { upcoming, previous };
}

export function formatTripDateRange(startIso: string, endIso: string): string {
  if (!startIso) return 'Dates TBA';
  const parse = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  };
  const s = parse(startIso);
  const e = parse(endIso || startIso);
  if (!s) return startIso;
  const monthShort = (dt: Date) =>
    dt.toLocaleDateString('en-US', { month: 'short' });
  if (!e || startIso === endIso) {
    return `${monthShort(s)} ${s.getDate()}, ${s.getFullYear()}`;
  }
  if (s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth()) {
    return `${monthShort(s)} ${s.getDate()}–${e.getDate()}, ${s.getFullYear()}`;
  }
  if (s.getFullYear() === e.getFullYear()) {
    return `${monthShort(s)} ${s.getDate()} – ${monthShort(e)} ${e.getDate()}, ${s.getFullYear()}`;
  }
  return `${monthShort(s)} ${s.getDate()}, ${s.getFullYear()} – ${monthShort(e)} ${e.getDate()}, ${e.getFullYear()}`;
}

export function getCountdownLabel(trip: OrganizedTrip, todayIso: string): string {
  if (trip.forceArchived || !trip.endDate || trip.endDate < todayIso) {
    return 'Completed';
  }
  if (trip.startDate <= todayIso && trip.endDate >= todayIso) {
    return 'Happening Now';
  }
  const [ty, tm, td] = todayIso.split('-').map(Number);
  const [sy, sm, sd] = trip.startDate.split('-').map(Number);
  const todayMs = Date.UTC(ty, tm - 1, td);
  const startMs = Date.UTC(sy, sm - 1, sd);
  const diffDays = Math.round((startMs - todayMs) / 86_400_000);
  if (diffDays <= 0) return 'Starting Today';
  if (diffDays === 1) return 'Starts Tomorrow';
  return `In ${diffDays} days`;
}

/**
 * Real organized trips grounded directly in @aymen_survival and @ethiopian_adventure_tour
 * Instagram trip dispatches and curated group photography.
 */
export const STARTER_TRIPS: OrganizedTrip[] = [
  // ACTIVE UPCOMING NEXT TRIP (auto-archives into Previous Trips once endDate passes)
  {
    id: 'trip-danakil-jan-2027',
    title: 'Afar Danakil Depression — 3 Days Escape',
    editionBadge: 'January Group Escape',
    destinationLabel: 'Dallol · Lake Asale · Lake Afdera · Erta Ale',
    destinationId: 'dallol-danakil-depression',
    startDate: '2027-01-16',
    endDate: '2027-01-18',
    durationLabel: '3 Days · 2 Nights',
    departureCity: 'Addis Ababa / Semera 4×4 Convoy',
    priceLabel: 'Group & Private Rates · DM / WhatsApp',
    spotsLabel: 'Small Group · Limited 4×4 Seats',
    bannerUrl: '/ig/dallol-danakil/dallol-sulfur-panorama.jpg',
    instagramPostUrl: 'https://www.instagram.com/p/DhZmLDDjC7N/',
    summary:
      'Cross one of the most otherworldly landscapes on Earth with Aymen and our 4×4 Land Cruiser crew. Walk neon sulfur terraces at Dallol, float effortlessly in hypersaline Lake Afdera, watch sunset reflections across Lake Asale, and sleep under Afar desert stars by Erta Ale.',
    highlights: [
      'Dallol hydrothermal sulfur pools & salt canyons',
      'Sunset reflection walk across Lake Asale salt flats',
      'Weightless float in hypersaline Lake Afdera',
      'Erta Ale volcanic ridge & starlit desert camp',
    ],
    included: [
      '4×4 Toyota Land Cruiser convoy transport & experienced desert drivers',
      'All park entrance permits, Afar local guides & scout escorts',
      '2 nights expedition camping with mattresses, sleeping mats & setup',
      'Freshly cooked expedition meals & chilled drinking water throughout',
      'Guided photography stops with Aymen & crew',
    ],
    whatToBring: [
      'Breathable cotton / linen clothes & wide-brim sun hat',
      'Sturdy closed-toe trekking shoes (essential on sharp salt crust & lava rock)',
      'Headlamp or flashlight with spare batteries for Erta Ale night trek',
      'Swimwear & quick-dry towel for Lake Afdera salt lake',
      'High-SPF sunscreen, sunglasses, lip balm & reusable water bottle',
      'Light windbreaker / fleece for breezy desert nights & power bank',
    ],
    photos: [
      {
        id: 't-jan-1',
        url: '/ig/dallol-danakil/dallol-sulfur-panorama.jpg',
        caption: 'Neon yellow and emerald geothermal fields across Dallol',
      },
      {
        id: 't-jan-2',
        url: '/ig/trips/danakil-landcruiser-convoy.jpg',
        caption: 'Our 4×4 Land Cruiser expedition convoy crossing Afar',
      },
      {
        id: 't-jan-3',
        url: '/ig/trips/danakil-salt-pool-float.jpg',
        caption: 'Floating in the crystalline turquoise salt pools of Lake Asale',
      },
      {
        id: 't-jan-4',
        url: '/ig/trips/danakil-4x4-rooftop-crew.jpg',
        caption: 'Golden-hour views from the roof of the expedition cruiser',
      },
      {
        id: 't-jan-5',
        url: '/ig/dallol-danakil/erta-ale-horizon-dusk.jpg',
        caption: 'Desert horizon turning amber at dusk near Erta Ale',
      },
    ],
  },

  // PREVIOUS ORGANIZED TRIP FOLDERS (Real past departures from Aymen's IG)
  {
    id: 'trip-past-danakil-newyear',
    title: 'Danakil Depression — New Year Edition',
    editionBadge: 'New Year Edition',
    destinationLabel: 'Dallol · Lake Asale · Lake Afdera · Afar',
    destinationId: 'dallol-danakil-depression',
    startDate: '2026-12-31',
    endDate: '2027-01-01',
    durationLabel: '3 Days Escape',
    departureCity: 'Addis Ababa · Afar Convoy',
    bannerUrl: '/ig/trips/danakil-sunset-group.jpg',
    instagramPostUrl: 'https://www.instagram.com/p/DhM6m0pCJov/',
    summary:
      'Ringed in the New Year across Ethiopia’s Afar salt flats with an unforgettable group crew — sunrise salt mirrors, desert palm lunches, Lake Afdera swims, and nonstop laughter.',
    highlights: [
      'New Year sunrise over Lake Asale salt flats',
      'Group swim in buoyant Lake Afdera',
      'Oasis lunch under Afar palms with the full 4×4 crew',
    ],
    included: [
      '4×4 Land Cruiser transport & local Afar scouts',
      'All desert meals, water & camping gear',
      'Dallol, Lake Asale & Lake Afdera permits',
    ],
    whatToBring: [
      'Trekking shoes, sunglasses & sun hat',
      'Swimwear & quick-dry towel',
      'Headlamp & portable charger',
    ],
    photos: [
      { id: 'pd-1', url: '/ig/trips/danakil-sunset-group.jpg', caption: 'Golden Afar sunset jump with the New Year crew' },
      { id: 'pd-2', url: '/ig/trips/danakil-4x4-rooftop-crew.jpg', caption: 'Cruising the desert on the Land Cruiser roof' },
      { id: 'pd-3', url: '/ig/trips/danakil-salt-pool-float.jpg', caption: 'Crystalline salt pool dip at Lake Asale' },
      { id: 'pd-4', url: '/ig/trips/danakil-oasis-lunch.jpg', caption: 'Shaded group lunch under Afar desert palms' },
      { id: 'pd-5', url: '/ig/trips/danakil-afdera-crew.jpg', caption: 'Floating together in turquoise Lake Afdera' },
      { id: 'pd-6', url: '/ig/trips/danakil-asale-dusk-group.jpg', caption: 'Pastel twilight across the endless salt mirror' },
      { id: 'pd-7', url: '/ig/trips/danakil-landcruiser-convoy.jpg', caption: '4×4 expedition convoy stretching across the Rift' },
      { id: 'pd-8', url: '/ig/dallol-danakil/dallol-emerald-pools.jpg', caption: 'Acidic emerald mineral pools at Dallol' },
      { id: 'pd-9', url: '/ig/dallol-danakil/lake-asale-sunrise-4x4.jpg', caption: 'First light across Lake Asale' },
    ],
  },
  {
    id: 'trip-past-wenchi-dec',
    title: 'Wenchi Crater Lake — 2 Days Escape',
    editionBadge: 'Weekend Escape',
    destinationLabel: 'Wenchi Crater Lake · Oromia (2,880m)',
    destinationId: 'wenchi-crater-lake',
    startDate: '2026-12-26',
    endDate: '2026-12-27',
    durationLabel: '2 Days · 1 Night',
    departureCity: 'Addis Ababa',
    bannerUrl: '/ig/trips/wenchi-campfire-circle.jpg',
    instagramPostUrl: 'https://www.instagram.com/p/DgC5J3OkZuL/',
    summary:
      'Highland mist, horseback trails down into an extinct volcano, wooden boat crossings, natural hot springs, and string-lit campfires cooking together beneath the Wenchi stars.',
    highlights: [
      'Guided descent into Wenchi volcanic crater & suspension bridge',
      'Campfire dinner & late-night stories under fairy lights',
      'Waterfall hike & lakeside horseback meadows',
    ],
    included: [
      'Round-trip transport from Addis Ababa',
      'Crater entry fees, local Wenchi guides & boat crossing',
      'Campfire dinner, breakfast & camping gear',
    ],
    whatToBring: [
      'Warm jacket & beanie for cool 2,880m nights',
      'Comfortable hiking shoes & light rain layer',
      'Reusable bottle & camera',
    ],
    photos: [
      { id: 'pw-1', url: '/ig/trips/wenchi-campfire-circle.jpg', caption: 'String-lit campfire circle after sunset in Wenchi' },
      { id: 'pw-2', url: '/ig/trips/wenchi-camp-cooking.jpg', caption: 'Group outdoor cooking around the glowing embers' },
      { id: 'pw-3', url: '/ig/trips/wenchi-arch-guests.jpg', caption: 'Smiles under the Wenchi rim arch overlooking the crater' },
      { id: 'pw-4', url: '/ig/trips/wenchi-waterfall-crew.jpg', caption: 'Hiking crew at the emerald canyon waterfall' },
      { id: 'pw-5', url: '/ig/wenchi/wenchi-suspension-bridge.jpg', caption: 'Crossing the valley suspension bridge through green canopy' },
      { id: 'pw-6', url: '/ig/wenchi/wenchi-horseback-meadow.jpg', caption: 'Horseback pastures along the volcanic lake edge' },
      { id: 'pw-7', url: '/ig/wenchi/wenchi-glamping-dome.jpg', caption: 'Crater-edge eco domes facing the misty hills' },
      { id: 'pw-8', url: '/ig/wenchi/wenchi-campfire-night.jpg', caption: 'Warm highland firelight at camp' },
    ],
  },
  {
    id: 'trip-past-borana-dec',
    title: 'Borana Wildlife Safari & El-Soda Crater',
    editionBadge: 'Deep South Safari',
    destinationLabel: 'Borana NP · El-Soda Salt Crater · Yabello',
    destinationId: 'borana-el-soda',
    startDate: '2026-12-25',
    endDate: '2026-12-27',
    durationLabel: '3 Days · 2 Nights',
    departureCity: 'Addis Ababa → Yabello',
    bannerUrl: '/ig/borana/el-soda-crater-lake.jpg',
    instagramPostUrl: 'https://www.instagram.com/p/DhPc8mMkcje/',
    summary:
      'Three unforgettable days in Ethiopia’s deep south: tracking Grevy’s zebras across Borana savanna, standing above the black salt crater of El-Soda, sharing fresh buna with Borana elders, and visiting towering open-chimney termite mounds.',
    highlights: [
      'Borana National Park wildlife safari (Grevy’s & Burchell’s zebras)',
      'El-Soda volcanic “Salt House” crater rim walk',
      'Coffee & cultural exchange with Borana Oromo elders',
    ],
    included: [
      'Expedition vehicle & fuel from Addis Ababa',
      '2 nights lodge accommodation in Yabello',
      'Park fees, local Borana community guides & safari drives',
    ],
    whatToBring: [
      'Neutral earth-tone clothes for safari walks',
      'Binoculars, camera & sun protection',
      'Comfortable walking shoes & light evening jacket',
    ],
    photos: [
      { id: 'pb-1', url: '/ig/trips/borana-elsoda-crew.jpg', caption: 'Crew smiles high on the rim of El-Soda crater' },
      { id: 'pb-2', url: '/ig/borana/el-soda-crater-lake.jpg', caption: 'Looking down into the dark mineral brine of El-Soda' },
      { id: 'pb-3', url: '/ig/borana/borana-zebra-savanna.jpg', caption: 'Wild zebras roaming Borana National Park grasslands' },
      { id: 'pb-4', url: '/ig/borana/borana-walking-safari.jpg', caption: 'On foot with rangers across golden acacia plains' },
      { id: 'pb-5', url: '/ig/borana/borana-elder-portrait.jpg', caption: 'Warm hospitality with Borana elders' },
      { id: 'pb-6', url: '/ig/borana/borana-roasted-coffee.jpg', caption: 'Freshly roasted traditional buna beans in the village' },
      { id: 'pb-7', url: '/ig/borana/borana-termite-mound.jpg', caption: 'Giant open-chimney termite spires of southern Oromia' },
      { id: 'pb-8', url: '/ig/aymen/elsoda-fistbump-smile.jpg', caption: 'Fist-bump above the Salt House rim' },
    ],
  },
  {
    id: 'trip-past-bale-dec',
    title: 'Bale Mountains — “One Park, Many Worlds”',
    editionBadge: 'Highland Trek',
    destinationLabel: 'Sanetti Plateau · Tulu Dimtu (4,377m) · Harenna Forest',
    destinationId: 'bale-mountains',
    startDate: '2026-12-18',
    endDate: '2026-12-20',
    durationLabel: '3 Days Escape',
    departureCity: 'Addis Ababa → Dinsho',
    bannerUrl: '/ig/trips/bale-crew-group-selfie.jpg',
    instagramPostUrl: 'https://www.instagram.com/p/DcDlpgfiIZr/',
    summary:
      'From 4,377m on Tulu Dimtu—Ethiopia’s second-highest peak—down into the mossy waterfalls of Harenna Cloud Forest and misty Gushrale spires with an unstoppable hiking crew.',
    highlights: [
      'Summit Tulu Dimtu (4,377m) across the Sanetti Plateau',
      'Harenna cloud forest waterfall hike & Gushrale peak',
      'Highland campfire nights in Dinsho',
    ],
    included: [
      'Group minibus / 4×4 transport from Addis Ababa',
      'Bale Mountains National Park fees & certified scouts',
      '2 nights accommodation / camping & mountain meals',
    ],
    whatToBring: [
      'Thermal base layer, puffer jacket, gloves & warm beanie',
      'Waterproof hiking boots & extra wool socks',
      'Rain poncho, lip balm & personal water flask',
    ],
    photos: [
      { id: 'pbm-1', url: '/ig/trips/bale-crew-group-selfie.jpg', caption: 'All smiles with our Bale Mountains hiking crew' },
      { id: 'pbm-2', url: '/ig/bale/tulu-dimtu-4377m.jpg', caption: 'Reaching Tulu Dimtu at 4,377 meters above sea level' },
      { id: 'pbm-3', url: '/ig/bale/gushrale-peak-mist.jpg', caption: 'Volcanic spire of Gushrale rising through highland mist' },
      { id: 'pbm-4', url: '/ig/bale/sanetti-plateau-road.jpg', caption: 'High-altitude red road across Africa’s largest Afro-alpine plateau' },
      { id: 'pbm-5', url: '/ig/bale/harenna-forest-waterfall.jpg', caption: 'Hidden waterfalls deep inside Harenna cloud forest' },
      { id: 'pbm-6', url: '/ig/bale/bale-campfire-night.jpg', caption: 'Mountain bonfire warming up the crisp Bale evening' },
      { id: 'pbm-7', url: '/ig/bale/bale-highland-meadow.jpg', caption: 'Emerald valleys stretching toward the southern escarpment' },
      { id: 'pbm-8', url: '/ig/trips/bale-trail-kids.jpg', caption: 'Friendly moments along the Dinsho highland trails' },
    ],
  },
  {
    id: 'trip-past-arbaminch-dec',
    title: 'Arba Minch & Dorze Village — 3 Days Escape',
    editionBadge: 'Southern Heritage',
    destinationLabel: 'Dorze Village · Lake Chamo · Forty Springs',
    destinationId: 'arbaminch-dorze',
    startDate: '2026-12-04',
    endDate: '2026-12-06',
    durationLabel: '3 Days Escape',
    departureCity: 'Addis Ababa → Arba Minch',
    bannerUrl: '/ig/trips/dorze-traditional-guests.jpg',
    instagramPostUrl: 'https://www.instagram.com/p/DcrH6z-EUmQ/',
    summary:
      'Boat safari across Lake Chamo’s crocodile market, lush jungle trails through Forty Springs, and vibrant woven bamboo culture, kocho feasts, and evening bonfires up in Dorze Village.',
    highlights: [
      'Dorze Village woven bamboo houses, traditional textiles & kocho tasting',
      'Lake Chamo boat cruise past giant Nile crocodiles & hippos',
      'Forty Springs rainforest walk in Nechisar',
    ],
    included: [
      'Transport, 2 nights lodge stay & Lake Chamo boat charter',
      'Dorze Village cultural visit, kocho feast & bonfire night',
      'Forty Springs park fees & local guides',
    ],
    whatToBring: [
      'Light breathable tropical wear + sweater for highland Dorze evening',
      'Walking shoes, mosquito repellent & sunglasses',
      'Camera & power bank',
    ],
    photos: [
      { id: 'pa-1', url: '/ig/trips/dorze-traditional-guests.jpg', caption: 'Welcomed in vibrant handwoven Dorze textiles' },
      { id: 'pa-2', url: '/ig/trips/arbaminch-river-group.jpg', caption: 'Following crystal forest streams at Forty Springs' },
      { id: 'pa-3', url: '/ig/trips/arbaminch-forest-crew.jpg', caption: 'Crew break under the Arba Minch jungle canopy' },
      { id: 'pa-4', url: '/ig/arbaminch-dorze/dorze-bamboo-houses.jpg', caption: 'Iconic elephant-shaped bamboo huts of the Gamo Highlands' },
      { id: 'pa-5', url: '/ig/arbaminch-dorze/dorze-kocho-feast.jpg', caption: 'Freshly baked false-banana kocho with local honey & spices' },
      { id: 'pa-6', url: '/ig/arbaminch-dorze/dorze-bonfire-night.jpg', caption: 'Traditional music and dancing around the Dorze fire' },
      { id: 'pa-7', url: '/ig/arbaminch-dorze/lake-chamo-boat.jpg', caption: 'Cruising Lake Chamo beneath Rift Valley hills' },
      { id: 'pa-8', url: '/ig/arbaminch-dorze/lake-chamo-crocodile.jpg', caption: 'Spotting giant Nile crocodiles along the shore' },
    ],
  },
  {
    id: 'trip-past-langano-nov',
    title: 'Lake Langano & Abijatta-Shalla Camping',
    editionBadge: 'Lakeside Camp',
    destinationLabel: 'Lake Langano · Abijatta-Shalla NP · Rift Valley',
    destinationId: 'langano-abijatta-shalla',
    startDate: '2026-10-31',
    endDate: '2026-11-01',
    durationLabel: '2 Days · 1 Night',
    departureCity: 'Addis Ababa',
    bannerUrl: '/ig/trips/langano-sunset-chairs.jpg',
    instagramPostUrl: 'https://www.instagram.com/p/DPeXEzYCMYq/',
    summary:
      'A sun-soaked Rift Valley weekend kayaking across warm copper-gold Lake Langano, watching flaming sunsets over volcanic Lake Shalla, spotting ostriches & gazelles, and camping right on the beach.',
    highlights: [
      'Kayaking & swimming on Lake Langano’s mineral-warm beach',
      'Abijatta-Shalla NP safari: ostriches, Grant’s gazelles & hot springs',
      'Lakeside sunset chairs, bonfire & tented night under stars',
    ],
    included: [
      'Round-trip transport from Addis Ababa',
      'Beachfront camping tents, mats & evening bonfire',
      'Abijatta-Shalla park entry & guided walk',
    ],
    whatToBring: [
      'Swimwear, flip-flops & beach towel',
      'Light evening hoodie & insect repellent',
      'Sunscreen, hat & reusable bottle',
    ],
    photos: [
      { id: 'pl-1', url: '/ig/trips/langano-sunset-chairs.jpg', caption: 'Watching the Rift Valley sun melt into Lake Langano' },
      { id: 'pl-2', url: '/ig/trips/langano-night-campfire.jpg', caption: 'Lakeside tents, glowing campfire & night music' },
      { id: 'pl-3', url: '/ig/langano/langano-kayaking.jpg', caption: 'Paddling out across Lake Langano’s calm morning water' },
      { id: 'pl-4', url: '/ig/langano/langano-beach-crew.jpg', caption: 'Relaxed crew moments right on the shoreline' },
      { id: 'pl-5', url: '/ig/langano/lake-shalla-sunset.jpg', caption: 'Blazing sunset over deep volcanic Lake Shalla' },
      { id: 'pl-6', url: '/ig/langano/abijatta-shalla-ostrich.jpg', caption: 'Wild Ethiopian ostriches roaming Abijatta-Shalla plains' },
      { id: 'pl-7', url: '/ig/langano/abijatta-shalla-gazelles.jpg', caption: 'Graceful gazelles grazing along the acacia savanna' },
      { id: 'pl-8', url: '/ig/langano/shalla-hotspring-walk.jpg', caption: 'Steaming shoreline hot springs beside Lake Shalla' },
    ],
  },
];
