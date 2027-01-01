import type { Destination, TripFormatInfo } from '../types/atlas';
import { ETHIOPIA_GPS_LANDMARKS } from './ethiopiaGeo';

export const AYMEN_PROFILE = {
  fullName: 'Aymen Mohammed',
  creatorHandle: '@aymen_survival',
  companyName: 'Ethiopian Adventure — Tour and Travel',
  companyHandle: '@ethiopian_adventure_tour',
  tagline: 'A journey of sharing adventure to the world.',
  roleLabel: 'Ethiopian Tour Guide · Adventure Storyteller · Video Editor',
  baseCity: 'Addis Ababa, Ethiopia',
  whatsappNumberDisplay: '+251 916 497 076',
  whatsappUrl: 'https://wa.me/251916497076',
  telegramHandle: '@aymensurvival',
  telegramUrl: 'https://t.me/aymensurvival',
  links: {
    tiktokPersonal: 'https://www.tiktok.com/@aymen_survival',
    tiktokCompany: 'https://www.tiktok.com/@ethiopian_adventure_tour',
    instagramPersonal: 'https://www.instagram.com/aymen_survival/',
    instagramCompany: 'https://www.instagram.com/ethiopian_adventure_tour/',
    youtube: 'https://www.youtube.com/@aymensurvival',
    hotspot: 'https://hotspot.et/business/BIZ_58A011E11B/',
    yebuna: 'https://ye-buna.com/aymensurvival',
  },
  // Strictly verified public metrics from Dec 31, 2026 audit (no fabricated IG stats)
  verifiedStats: [
    { label: 'Personal TikTok', value: '9.3K+', sub: '332.9K+ likes · 244 videos' },
    { label: 'Company TikTok', value: '4K+', sub: '85.1K+ likes · 236 videos' },
    { label: 'Combined Dispatches', value: '480+', sub: '418K+ total likes across Ethiopia' },
    { label: 'HotSpot Guide Rating', value: '5.0 ★', sub: 'Verified guide · Addis Ababa' },
  ],
};

export function buildWhatsAppLink(message: string): string {
  return `${AYMEN_PROFILE.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export const TRIP_FORMATS: TripFormatInfo[] = [
  {
    id: 'private',
    title: 'Private Journeys',
    tagline: 'Your pace, your curiosity, your route.',
    description:
      'Designed for solo travelers, couples, photographers, and filmmakers who want unhurried access to Ethiopia — with me guiding every step from Addis Ababa to the northern highlands or eastern valleys.',
    idealFor: 'Solo explorers, couples, documentary & photo creators',
    sampleRoutes: [
      'Historic North Loop (Bahir Dar · Gondar · Lalibela)',
      'Harar Old Walled City & Eastern Heritage',
      'Addis Ababa Piassa & Highland Cultural Immersion',
    ],
  },
  {
    id: 'group',
    title: 'Group Expeditions',
    tagline: 'Shared dust, shared laughter, unforgettable crews.',
    description:
      'High-camaraderie small-group trips across Ethiopia’s wildest landscapes — from standing shoulder-to-shoulder on Dallol’s sulfur flats to watching sunset over Lake Tana together.',
    idealFor: 'Friends, backpackers, diaspora crews & solo travelers joining a group',
    sampleRoutes: [
      'Danakil Depression & Dallol Expedition (Sample — Request Next Dates)',
      'Northern Castles & Rock-Hewn Churches Circuit',
      'Weekend Highland & Crater Lake Escapes from Addis',
    ],
  },
  {
    id: 'custom',
    title: 'Custom Routes',
    tagline: 'Tell me what calls to you in Ethiopia — we build the map.',
    description:
      'Whether you want to link Dallol’s desert heat with Lalibela’s cool stone trenches or carve out a multi-week expedition across Simien, Bale, or Omo Valley, I plan every mile locally.',
    idealFor: 'Multi-region itineraries, special dates & off-the-beaten-track goals',
    sampleRoutes: [
      'Full Ethiopia Cross-Country (Custom Duration)',
      'Festival & Living Heritage Calendar Journeys',
      'Adventure + Video Storytelling Field Trips',
    ],
  },
  {
    id: 'companies',
    title: 'Company & Team Trips',
    tagline: 'Take your organization out of the office and into Ethiopia.',
    description:
      'Curated retreats, team-building hikes, and multi-day cultural excursions for Addis Ababa companies, NGOs, and visiting international teams — logistics handled directly by Ethiopian Adventure Tour.',
    idealFor: 'Companies, NGOs, startups & institutional teams',
    sampleRoutes: [
      'Highland Retreat & Day Expeditions from Addis Ababa',
      'Lake Tana & Bahir Dar Executive Escape',
      'Custom Multi-Day Team Adventure Programs',
    ],
  },
];

// Real-world WGS84 GPS coordinates for each of Aymen's 6 verified stops
const addisPos = ETHIOPIA_GPS_LANDMARKS.addisAbaba;
const bahirDarPos = ETHIOPIA_GPS_LANDMARKS.bahirDar;
const gondarPos = ETHIOPIA_GPS_LANDMARKS.gondar;
const lalibelaPos = ETHIOPIA_GPS_LANDMARKS.lalibela;
const dallolPos = ETHIOPIA_GPS_LANDMARKS.dallol;
const hararPos = ETHIOPIA_GPS_LANDMARKS.harar;

export const STARTER_DESTINATIONS: Destination[] = [
  {
    id: 'addis-ababa-piassa',
    order: 1,
    title: 'Addis Ababa & Piassa',
    shortName: 'Addis Ababa',
    region: 'Central Highlands · Home Base',
    stamp: '🇪🇹 ADDIS ABABA, PIASSA',
    lat: addisPos.lat,
    lon: addisPos.lon,
    coordinatesLabel: '9.03°N, 38.75°E',
    elevation: '2,355m',
    seasonLabel: 'Mar 2026 · Ramadan',
    readingTime: '3 min read',
    pillar: 'Culture & Faith',
    pinIcon: 'compass',
    mood: 'highland-basalt',
    hoverHook: 'Eucalyptus air, home base in the highlands, and Day 1 of Ramadan at Al-Noor Mosque.',
    storyTitle: 'Home Base in the Mist: Piassa & Day 1 of Ramadan',
    storySubtitle:
      'Every expedition starts from Addis Ababa — at 2,355 meters, where eucalyptus smoke meets the evening call to prayer.',
    storyParagraphs: [
      'People always ask where an Ethiopian journey truly begins. For me, it is never at an airport terminal — it is up in the highland air of Addis Ababa, looking down across the hills as the morning haze lifts over tin roofs and eucalyptus trees.',
      'This March, I took my camera into the heart of Piassa for Day 1 of Ramadan, stepping through Sheikh Mohammed Umer Gate #4 at Al-Noor (Benin) Mosque. The streets around Piassa carry a rhythm you only feel when you slow down and walk them on foot — shopkeepers greeting neighbors, warm light spilling across the courtyard, and the quiet unity of the first fast.',
      'Because Addis Ababa is my home base, I love showing visitors the city beyond a quick layover: early highland overlooks where you can stretch your arms wide over the whole valley, neighborhood coffee rituals, and living heritage corners where Ethiopia’s warmth hits you before you even pack for the road north.',
    ],
    fieldNotes: [
      { label: 'Verified Landmark', value: 'Al-Noor (Benin) Mosque, Piassa · Highland Overlook' },
      { label: 'Best Light', value: 'Early highland mist (06:30) or warm dusk around Piassa' },
      { label: 'Guide Tip', value: 'Dress respectfully when visiting historic mosques & churches; bring a light layer for 2,355m evenings.' },
      { label: 'Role in Route', value: 'Base camp for all Ethiopian Adventure Tour departures' },
    ],
    photos: [
      {
        id: 'addis-1',
        url: '/images/addis-piassa-hero.jpg',
        caption: 'First light across the Piassa quarter and the warm stone gates of Al-Noor (Benin) Mosque.',
        locationNote: 'Piassa, Addis Ababa · 2,355m',
      },
      {
        id: 'addis-2',
        url: '/images/addis-piassa-2.jpg',
        caption: 'Looking out from the eucalyptus-scented hills above Addis before rolling north on the road.',
        locationNote: 'Addis Highland Ridge, Ethiopia',
      },
    ],
    hoverPhotoId: 'addis-1',
    videos: [
      {
        id: 'vid-addis-ramadan',
        title: 'Day 1 of Ramadan — Piassa, Al-Noor (Benin) Mosque',
        url: 'https://www.youtube.com/watch?v=xKWHzdgztTY',
        platform: 'youtube',
        duration: '0:47',
        viewsNote: '705+ views · Verified YouTube Short',
        note: 'Filmed on location in Piassa, Addis Ababa (Mar 2026).',
      },
    ],
    featuredInTours: true,
    tourNote:
      'Start your trip in Addis Ababa with a half-day or full-day insider walk through Piassa, local coffee houses, and the highland hills — ideal for private travelers or company day escapes.',
    tourSuggestedDuration: '1–2 Days · Customizable',
    verificationNote: 'Grounded in Aymen’s verified HotSpot base & Mar 2026 Piassa YouTube Short.',
  },
  {
    id: 'bahir-dar-lake-tana',
    order: 2,
    title: 'Bahir Dar & Lake Tana',
    shortName: 'Bahir Dar',
    region: 'Amhara Region · Blue Nile Source',
    stamp: '🇪🇹 VISIT BAHIRDAR, ETHIOPIA',
    lat: bahirDarPos.lat,
    lon: bahirDarPos.lon,
    coordinatesLabel: '11.59°N, 37.39°E',
    elevation: '1,800m',
    seasonLabel: 'Jan 2026',
    readingTime: '3 min read',
    pillar: 'Visit Ethiopia',
    pinIcon: 'waves',
    mood: 'golden-lake',
    hoverHook: 'Golden-hour walks beneath Bahir Dar’s towering palm avenues along Lake Tana.',
    storyTitle: 'Golden Palms & The Birthplace of the Blue Nile',
    storySubtitle:
      'When you drop down from the chilly central plateau to Lake Tana, the whole tempo of Ethiopia exhales.',
    storyParagraphs: [
      'Bahir Dar hits differently the moment the sun starts leaning toward Lake Tana. Wide, clean boulevards lined with towering royal palms catch that liquid amber light, breezes roll off Ethiopia’s largest lake, and everyone spills outside to walk by the water.',
      'When I filmed my "VISIT BAHIRDAR" city dispatch in January, I wanted people watching from around the world to feel that exact effortless energy — no stiff brochure voiceover, just walking down the palm avenues in golden hour as bikes glide past and the sky turns deep lake-teal.',
      'From the lakefront, wooden boats cross toward centuries-old island monasteries tucked under coffee forests, while just outside town the Blue Nile gathers its strength and plunges forward on its long road north. It is the gentlest gateway into the Historic North.',
    ],
    fieldNotes: [
      { label: 'Signature Moment', value: 'Golden-hour walk down the palm-lined Lake Tana boulevards' },
      { label: 'Elevation & Feel', value: '1,800m · Warm lakeside breeze, relaxed sunset tempo' },
      { label: 'Nearby Icons', value: 'Lake Tana island monasteries & Blue Nile Falls (Tis Abay)' },
      { label: 'Guide Tip', value: 'Catch the earliest boat onto Lake Tana before midday winds pick up.' },
    ],
    photos: [
      {
        id: 'bahirdar-1',
        url: '/images/bahir-dar-hero.jpg',
        caption: 'Amber late-afternoon sunlight spilling down Bahir Dar’s iconic palm-lined avenues.',
        locationNote: 'Bahir Dar Boulevard · Lake Tana Shore',
      },
      {
        id: 'bahirdar-2',
        url: '/images/bahir-dar-2.jpg',
        caption: 'Still twilight reflections across Lake Tana as traditional reed boats return to shore.',
        locationNote: 'Lake Tana, Amhara · 1,800m',
      },
    ],
    hoverPhotoId: 'bahirdar-1',
    videos: [
      {
        id: 'vid-bahirdar-city',
        title: 'VISIT BAHIRDAR, ETHIOPIA — City Details',
        url: 'https://www.youtube.com/watch?v=JyrZUDBdt-s',
        platform: 'youtube',
        duration: '0:30',
        viewsNote: 'Verified YouTube Short · @aymensurvival',
        note: 'Golden-hour palm boulevard dispatch filmed in Bahir Dar (Jan 2026).',
      },
    ],
    featuredInTours: true,
    tourNote:
      'Combine Lake Tana monastery boat crossings, Blue Nile Falls, and sunset lakeside walks — popular for Private, Group, and Company retreats.',
    tourSuggestedDuration: '2–3 Days · Customizable',
    verificationNote: 'Grounded in Aymen’s verified Jan 2026 Bahir Dar YouTube Short.',
  },
  {
    id: 'gondar-fasil-ghebbi',
    order: 3,
    title: 'Gondar & Fasilides Castle',
    shortName: 'Gondar',
    region: 'Amhara Region · Imperial North',
    stamp: '🇪🇹 VISIT GONDER, ETHIOPIA',
    lat: gondarPos.lat,
    lon: gondarPos.lon,
    coordinatesLabel: '12.61°N, 37.47°E',
    elevation: '2,133m',
    seasonLabel: 'Jan 2026',
    readingTime: '4 min read',
    pillar: 'Visit Ethiopia',
    pinIcon: 'castle',
    mood: 'twilight-gold',
    hoverHook: 'Golden night monuments, Emperor Tewodros II, and the basalt towers of Fasil Ghebbi.',
    storyTitle: 'Royal Stone Under Indigo Skies: Inside Gondar',
    storySubtitle:
      'By day, 17th-century volcanic basalt castles; by night, gilded monuments glowing against the highland dark.',
    storyParagraphs: [
      'Most outsiders still blink twice when they see castles rising out of the northern Ethiopian highlands. In Gondar, history is not tucked behind glass — it sits right in the center of town behind high crenellated walls built under Emperor Fasilides in the 1600s.',
      'When night falls over Gondar, the whole city turns cinematic. Walking out past the glowing golden statue of Emperor Tewodros II against a deep indigo highland sky was the opening shot of my Gondar reel — the video that travelers from everywhere kept sharing and asking me about.',
      'Step inside the Royal Enclosure (Fasil Ghebbi) the next morning and you can trace the craftsmanship of banqueting halls, arched towers, and quiet stone courtyards shaded by old olive trees. Pair Gondar with a push north toward the Simien escarpment, and you understand why this city was once the beating heart of an empire.',
    ],
    fieldNotes: [
      { label: 'Featured Icons', value: 'Fasilides Castle (Fasil Ghebbi) & Emperor Tewodros II Monument' },
      { label: 'Best Atmosphere', value: 'Blue hour & illuminated night streets, then early morning in the Royal Enclosure' },
      { label: 'Elevation', value: '2,133m · Crisp mountain nights' },
      { label: 'Natural Pairing', value: 'Gateway north to the Simien Mountains trekking trail' },
    ],
    photos: [
      {
        id: 'gondar-1',
        url: '/images/gondar-hero.jpg',
        caption: 'Fasilides Castle catching warm amber light against the deepening Gondar twilight.',
        locationNote: 'Fasil Ghebbi, Gondar · 2,133m',
      },
      {
        id: 'gondar-2',
        url: '/images/gondar-2.jpg',
        caption: 'Ancient basalt arches and weathered battlements inside the 17th-century Royal Enclosure.',
        locationNote: 'Imperial Compound, Gondar',
      },
    ],
    hoverPhotoId: 'gondar-1',
    videos: [
      {
        id: 'vid-gondar-fasilides',
        title: 'VISIT GONDER, ETHIOPIA — Details of Fasilides Castle',
        url: 'https://www.youtube.com/watch?v=-Ff3waRKDxw',
        platform: 'youtube',
        duration: '0:25',
        viewsNote: '1,236+ views · Top Verified YouTube Short',
        note: 'Emperor Tewodros II night monument & Fasilides Castle dispatch (Jan 2026).',
      },
    ],
    featuredInTours: true,
    tourNote:
      'Explore Fasil Ghebbi, Debre Berhan Selassie, and Gondar’s lively evening avenues — easily paired with a Simien Mountains trek via Ethiopian Adventure Tour.',
    tourSuggestedDuration: '2–3 Days · Customizable',
    verificationNote: 'Grounded in Aymen’s verified Jan 2026 Gondar / Fasilides YouTube Short.',
  },
  {
    id: 'lalibela-rock-churches',
    order: 4,
    title: 'Lalibela Rock-Hewn Sanctuary',
    shortName: 'Lalibela',
    region: 'Amhara Region · Lasta Mountains',
    stamp: '🇪🇹 VISIT LALIBELA, ETHIOPIA',
    lat: lalibelaPos.lat,
    lon: lalibelaPos.lon,
    coordinatesLabel: '12.03°N, 39.05°E',
    elevation: '2,500m',
    seasonLabel: 'Highland Dry Season',
    readingTime: '4 min read',
    pillar: 'Culture & Faith',
    pinIcon: 'landmark',
    mood: 'rose-sandstone',
    hoverHook: 'Standing beneath rose-pink volcanic tuff walls carved straight downward into living rock.',
    storyTitle: 'Carved From the Mountain Down: Quiet Awe in Lalibela',
    storySubtitle:
      'You do not climb up to Lalibela’s churches — you descend into rose volcanic trenches where eight centuries of prayer still echo.',
    storyParagraphs: [
      'Even after guiding across Ethiopia again and again, Lalibela still stops me mid-stride. Every time I slip my daypack over my shoulders, descend into the cool stone trenches, and tilt my head upward along the rose-pink volcanic tuff walls, all the noise of the road falls away.',
      'These eleven monolithic sanctuaries were not stacked block by block — artisans chiseled straight down into solid living volcanic rock, carving Aksumite window reliefs, sunken courtyards, drainage channels, and narrow connecting tunnels out of the Lasta mountainside.',
      'Come just after dawn, when incense curls softly out of stone doorways and white cotton shamma shawls catch the first warm highland sun along the cliff rim. Lalibela is not a museum ruin; it is a living sacred heart that asks you to listen as much as you look.',
    ],
    fieldNotes: [
      { label: 'Architectural Wonder', value: 'Monolithic churches chiseled directly out of rose volcanic tuff' },
      { label: 'Altitude', value: '2,500m in the Lasta Mountains — cool dawn air, warm afternoon sun' },
      { label: 'Respectful Visiting', value: 'Remove shoes before entering sanctuaries; slip-on trail shoes help!' },
      { label: 'Best Hour', value: 'Early morning chants & golden late-afternoon light on Bete Giyorgis' },
    ],
    photos: [
      {
        id: 'lalibela-1',
        url: '/images/lalibela-hero.jpg',
        caption: 'Warm highland sun skimming the cruciform roof and monolithic rose-tuff walls of Bete Giyorgis.',
        locationNote: 'Lalibela Sanctuary · 2,500m',
      },
      {
        id: 'lalibela-2',
        url: '/images/lalibela-2.jpg',
        caption: 'Stepped relief bands and ancient Aksumite-style window openings carved from living rock.',
        locationNote: 'Sunken Stone Courtyard, Lalibela',
      },
    ],
    hoverPhotoId: 'lalibela-1',
    videos: [
      {
        id: 'vid-lalibela-tiktok',
        title: 'Explore More Highland Heritage Dispatches on TikTok',
        url: 'https://www.tiktok.com/@aymen_survival',
        platform: 'tiktok',
        viewsNote: '244+ Ethiopia dispatches · @aymen_survival',
        note: 'Follow Aymen’s live short-form video diary across Lalibela and the Historic North.',
      },
    ],
    featuredInTours: true,
    tourNote:
      'Walk the complete Northern & Southern church clusters with a local guide who explains the living stories, hidden tunnels, and mountain trails surrounding Lalibela.',
    tourSuggestedDuration: '2–3 Days · Customizable',
    verificationNote: 'Anchored in Aymen’s verified Lalibela rock-hewn sanctuary photograph on YouTube.',
  },
  {
    id: 'dallol-danakil-depression',
    order: 5,
    title: 'Dallol & Danakil Depression',
    shortName: 'Dallol',
    region: 'Afar Region · Extreme Northeast',
    stamp: '🇪🇹 DANAKIL · DALLOL, ETHIOPIA',
    lat: dallolPos.lat,
    lon: dallolPos.lon,
    coordinatesLabel: '14.24°N, 40.30°E',
    elevation: '−125m',
    seasonLabel: 'Expedition Season (Nov–Mar)',
    readingTime: '5 min read',
    pillar: 'Wild Terrain',
    pinIcon: 'flame',
    mood: 'volcanic-sulfur',
    hoverHook: '125 meters below sea level — leading crews across neon sulfur pools and burnt-orange salt crust.',
    storyTitle: 'Another Planet on Earth: Crossing Dallol’s Sulfur Crust',
    storySubtitle:
      'Heat shimmering off endless salt flats, neon-yellow hydrothermal terraces, and a crew grinning in disbelief.',
    storyParagraphs: [
      'If you ever want to know what it feels like to step off planet Earth without leaving Ethiopia, ride northeast with me down into the Afar Depression. As the road drops from the cool northern highlands all the way to 125 meters below sea level, the air changes first — dry, mineral, electric.',
      'Out on the Dallol hydrothermal fields, the ground itself looks hand-painted by fire: crunchy iron-oxide rust ledges, acid-emerald pools, and bright sulfur-yellow chimneys hissing gently under a wide desert sky. Every single traveler in our group goes completely silent for ten seconds — and then breaks out laughing at how surreal it is.',
      'This is true expedition territory where local knowledge, timing, hydration, and Afar community coordination matter more than anywhere else. Watching our mixed crew of international and local adventurers huddle together for a wide-angle grin across that burnt-orange salt crust is why I do this job.',
    ],
    fieldNotes: [
      { label: 'Extreme Geography', value: '−125m below sea level · One of Earth’s lowest, hottest hydrothermal fields' },
      { label: 'Survival Kit', value: '3–4L water/day, sturdy closed trail shoes (acid crust!), wide-brim hat & electrolytes' },
      { label: 'Best Window', value: 'November to March for manageable expedition temperatures; sunrise entry onto Dallol' },
      { label: 'Expedition Pairing', value: 'Often paired with Erta Ale volcanic ridge & Lake Asale salt caravans' },
    ],
    photos: [
      {
        id: 'dallol-1',
        url: '/images/dallol-hero.jpg',
        caption: 'Burnt-orange iron oxide crust and neon-yellow sulfur mineral terraces glowing under the Afar sun.',
        locationNote: 'Dallol Hydrothermal Field · −125m',
      },
      {
        id: 'dallol-2',
        url: '/images/dallol-2.jpg',
        caption: 'Endless polygonal salt flats stretching across Lake Asale at the golden edge of the Danakil.',
        locationNote: 'Danakil Salt Flats, Afar Region',
      },
    ],
    hoverPhotoId: 'dallol-1',
    videos: [
      {
        id: 'vid-dallol-company',
        title: 'Danakil & Wild Ethiopia Reels — Ethiopian Adventure Tour',
        url: 'https://www.tiktok.com/@ethiopian_adventure_tour',
        platform: 'tiktok',
        viewsNote: '236+ expedition videos · @ethiopian_adventure_tour',
        note: 'See real group departures and road energy led by Aymen across Afar & Ethiopia.',
      },
    ],
    featuredInTours: true,
    tourNote:
      'Danakil & Dallol is our flagship adventure expedition — available for small Group departures or Private 4×4 convoys with full local logistics, permits, and Afar guides.',
    tourSuggestedDuration: '3–4 Days · Customizable',
    verificationNote: 'Anchored in Aymen’s verified Dallol group-leading expedition portrait on Telegram.',
  },
  {
    id: 'harar-jugol-night',
    order: 6,
    title: 'Harar Jugol & Living Heritage',
    shortName: 'Harar',
    region: 'Harari Region · Eastern Ethiopia',
    stamp: '🇪🇹 VISIT HARAR, ETHIOPIA',
    lat: hararPos.lat,
    lon: hararPos.lon,
    coordinatesLabel: '9.31°N, 42.12°E',
    elevation: '1,885m',
    seasonLabel: 'Cultural Nights',
    readingTime: '4 min read',
    pillar: 'Crew Stories',
    pinIcon: 'sparkles',
    mood: 'lantern-ochre',
    hoverHook: 'Warm ochre alleyways, radiant Harari ceremonial dress, and dusk lantern hospitality.',
    storyTitle: 'Lantern Alleys & Living Color Inside Harar Jugol',
    storySubtitle:
      'Three hundred sixty-eight narrow lanes inside ancient stone walls, scented with roasted eastern coffee and alive with celebration.',
    storyParagraphs: [
      'Eastern Ethiopia carries a warmth and color palette all its own. Inside the historic walled city of Harar Jugol, narrow ochre and lime-washed alleys twist past carved wooden doorways, spice stalls, and small neighborhood shrines where centuries of trade and Islamic scholarship shaped an unmistakable culture.',
      'Some of my favorite moments on the road happen after dusk, when the walls glow amber beneath warm streetlamps and the community gathers in celebration. Sharing smiles in a crisp white jalabiya beside women dressed in radiant emerald, crimson, cobalt, and gold Harari ceremonial attire reminds you immediately that Ethiopia’s greatest wonder is never just its landscapes — it is its people.',
      'Stay into the evening for freshly roasted Harari coffee brewed with care, wander the market lanes with an unhurried local introduction, and experience a city that feels intimate, poetic, and utterly unforgettable.',
    ],
    fieldNotes: [
      { label: 'Cultural Heart', value: 'UNESCO-listed Jugol walled maze · 82 historic mosques & vibrant spice markets' },
      { label: 'Hospitality Ritual', value: 'World-renowned Harar coffee & warm evening community gatherings' },
      { label: 'Elevation', value: '1,885m · Pleasant eastern highland evenings' },
      { label: 'Editorial Note', value: 'Confirm exact annual festival calendar dates directly with Aymen before booking' },
    ],
    photos: [
      {
        id: 'harar-1',
        url: '/images/harar-hero.jpg',
        caption: 'Warm lantern light illuminating a painted stone alleyway inside the ancient walls of Harar Jugol.',
        locationNote: 'Harar Jugol Old Walled City · 1,885m',
      },
      {
        id: 'harar-2',
        url: '/images/harar-2.jpg',
        caption: 'Woven ceremonial baskets, spice aromatics, and vibrant Eastern Ethiopian craftsmanship at twilight.',
        locationNote: 'Harari Cultural Quarter, Eastern Ethiopia',
      },
    ],
    hoverPhotoId: 'harar-1',
    videos: [
      {
        id: 'vid-harar-ig',
        title: 'Behind-the-Scenes Cultural Stories on Instagram',
        url: 'https://www.instagram.com/aymen_survival/',
        platform: 'instagram',
        viewsNote: 'Live stories & DM hub · @aymen_survival',
        note: 'Follow Aymen’s Instagram stories for real-time eastern road dispatches & festival moments.',
      },
    ],
    featuredInTours: true,
    tourNote:
      'Experience Harar’s old walled lanes, eastern coffee heritage, and Dire Dawa / Awash overland connections on a Private or Custom cultural journey.',
    tourSuggestedDuration: '2–3 Days · Customizable',
    verificationNote: 'Anchored in Aymen’s verified Harari ceremonial night photograph on HotSpot.',
  },
];
