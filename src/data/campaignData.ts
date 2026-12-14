export type PlatformKey = 'linkedin' | 'instagram' | 'facebook' | 'twitter';

export type PosterFormatId =
  | 'ig-square'
  | 'ig-portrait'
  | 'ig-story'
  | 'li-fb-feed'
  | 'x-landscape';

export type PosterTheme =
  | 'press-minimal'
  | 'gallery-white'
  | 'editorial-split'
  | 'luminous-pr';

export interface PosterFormat {
  id: PosterFormatId;
  label: string;
  shortLabel: string;
  platforms: string;
  width: number;
  height: number;
  ratioLabel: string;
}

export interface PhotoAsset {
  id: string;
  filename: string;
  src: string;
  label: string;
  orientation: 'landscape' | 'portrait';
  defaultFocalX: number;
  defaultFocalY: number;
}

export interface PlatformCopy {
  caption: string;
  hashtags: string[];
  bestTime: string;
}

export interface ScheduledPost {
  id: string; // e.g., 'd01-am', 'repo-01', or 'collage-01'
  week: 0 | 1 | 2; // 0 = Unscheduled Repo
  dayNumber: number; // 1..14 for scheduled, 0 for repo
  slot: 'AM' | 'PM' | 'REPO';
  slotTimeLabel: string;
  dateISO: string;
  dateDisplay: string;
  weekday: string;
  pillar: string;
  photoId: string;
  bonusPhotoId?: string;
  defaultTheme: PosterTheme;
  defaultCollageLayout?: 'single' | 'collage-2' | 'collage-3' | 'collage-4';
  defaultCollagePhotoIds?: string[];
  poster: {
    headline: string;
    subtitle: string;
    eventTag: string;
    website: string;
  };
  platforms: Record<PlatformKey, PlatformCopy>;
}

export const BRAND_INFO = {
  name: 'Infinio Technology Solutions',
  shortName: 'INFINIO',
  tagline: 'Custom Software, AI Automation & Corporate Training',
  website: 'infinioai.com',
  email: 'info@infinio.co.in',
  phone: '+91 95260 29828',
  event: 'GITEX GLOBAL 2026 • DUBAI',
};

export const POSTER_FORMATS: PosterFormat[] = [
  {
    id: 'ig-square',
    label: 'Instagram & Facebook Square',
    shortLabel: 'IG / FB 1:1',
    platforms: 'Instagram • Facebook • LinkedIn',
    width: 1080,
    height: 1080,
    ratioLabel: '1:1',
  },
  {
    id: 'ig-portrait',
    label: 'Instagram Portrait Feed',
    shortLabel: 'IG Portrait 4:5',
    platforms: 'Instagram Feed • LinkedIn Carousel',
    width: 1080,
    height: 1350,
    ratioLabel: '4:5',
  },
  {
    id: 'ig-story',
    label: 'Instagram Story / Reel Cover',
    shortLabel: 'Story 9:16',
    platforms: 'IG Story • FB Story • WhatsApp Status',
    width: 1080,
    height: 1920,
    ratioLabel: '9:16',
  },
  {
    id: 'li-fb-feed',
    label: 'LinkedIn & Facebook Banner',
    shortLabel: 'LinkedIn 1.91:1',
    platforms: 'LinkedIn Post • Facebook Link/Feed',
    width: 1200,
    height: 630,
    ratioLabel: '1.91:1',
  },
  {
    id: 'x-landscape',
    label: 'X / Twitter Widescreen',
    shortLabel: 'X / Twitter 16:9',
    platforms: 'X (Twitter) • Press Release Header',
    width: 1600,
    height: 900,
    ratioLabel: '16:9',
  },
];

export const PHOTO_LIBRARY: PhotoAsset[] = [
  { id: 'p01', filename: '20261207_090353.jpg', src: '/photos/20261207_090353.jpg', label: 'The GITEX Summit Main Screen', orientation: 'landscape', defaultFocalX: 0.52, defaultFocalY: 0.35 },
  { id: 'p02', filename: '20261207_090356.jpg', src: '/photos/20261207_090356.jpg', label: 'Global Leaders Networking Floor', orientation: 'landscape', defaultFocalX: 0.42, defaultFocalY: 0.42 },
  { id: 'p03', filename: '20261207_090358.jpg', src: '/photos/20261207_090358.jpg', label: 'Packed GITEX Summit Auditorium', orientation: 'landscape', defaultFocalX: 0.38, defaultFocalY: 0.4 },
  { id: 'p04', filename: '20261207_090401.jpg', src: '/photos/20261207_090401.jpg', label: 'GITEX Global Hall & Laser Lights', orientation: 'landscape', defaultFocalX: 0.58, defaultFocalY: 0.42 },
  { id: 'p05', filename: '20261207_090428.jpg', src: '/photos/20261207_090428.jpg', label: 'Infinio at GITEX Backdrop (Portrait)', orientation: 'portrait', defaultFocalX: 0.48, defaultFocalY: 0.16 },
  { id: 'p06', filename: '20261207_091526.jpg', src: '/photos/20261207_091526.jpg', label: 'The GITEX Summit Arena Wide', orientation: 'landscape', defaultFocalX: 0.52, defaultFocalY: 0.45 },
  { id: 'p07', filename: '20261207_092034.jpg', src: '/photos/20261207_092034.jpg', label: 'Executive VIP Lounge Portrait', orientation: 'portrait', defaultFocalX: 0.48, defaultFocalY: 0.26 },
  { id: 'p08', filename: '20261207_092835.jpg', src: '/photos/20261207_092835.jpg', label: 'GITEX × AI Everything Stage', orientation: 'landscape', defaultFocalX: 0.48, defaultFocalY: 0.42 },
  { id: 'p09', filename: '20261207_100343.jpg', src: '/photos/20261207_100343.jpg', label: 'Global Keynote Speaker Screen', orientation: 'landscape', defaultFocalX: 0.54, defaultFocalY: 0.38 },
  { id: 'p10', filename: '20261207_142105.jpg', src: '/photos/20261207_142105.jpg', label: 'Live Strategy Session at GITEX', orientation: 'landscape', defaultFocalX: 0.42, defaultFocalY: 0.36 },
  { id: 'p11', filename: '20261207_145037.jpg', src: '/photos/20261207_145037.jpg', label: 'Executive Panel on Main Stage', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.42 },
  { id: 'p12', filename: '20261207_171248.jpg', src: '/photos/20261207_171248.jpg', label: 'Leadership Group at GITEX Media Wall', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.3 },
  { id: 'p13', filename: '20261208_125516.jpg', src: '/photos/20261208_125516.jpg', label: 'Dubai Exhibition Centre Entrance', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'p14', filename: '20261208_142953.jpg', src: '/photos/20261208_142953.jpg', label: 'International Connection — France Pavilion', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.25 },
  { id: 'p15', filename: '20261208_155907.jpg', src: '/photos/20261208_155907.jpg', label: 'Inside Joby Electric Air Taxi', orientation: 'portrait', defaultFocalX: 0.52, defaultFocalY: 0.22 },
  { id: 'p16', filename: '20261208_160103.jpg', src: '/photos/20261208_160103.jpg', label: 'Iconic GITEX Dubai GLOBAL Entrance', orientation: 'landscape', defaultFocalX: 0.48, defaultFocalY: 0.42 },
  { id: 'p17', filename: '20261210_185420.jpg', src: '/photos/20261210_185420.jpg', label: 'Enterprise SaaS & Zoho Pavilion', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.42 },
  { id: 'p18', filename: '20261210_191817.jpg', src: '/photos/20261210_191817.jpg', label: 'Next-Gen Connected Supercar (1)', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.26 },
  { id: 'p19', filename: '20261210_191915.jpg', src: '/photos/20261210_191915.jpg', label: 'Next-Gen Connected Supercar (2)', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.26 },
  { id: 'p20', filename: '20261210_193734.jpg', src: '/photos/20261210_193734.jpg', label: 'Oracle Cloud Enterprise Pavilion', orientation: 'landscape', defaultFocalX: 0.52, defaultFocalY: 0.42 },
  { id: 'p21', filename: '20261210_194220.jpg', src: '/photos/20261210_194220.jpg', label: 'G42 AI Stage Presentation', orientation: 'landscape', defaultFocalX: 0.48, defaultFocalY: 0.42 },
  { id: 'p22', filename: '20261211_120115.jpg', src: '/photos/20261211_120115.jpg', label: 'Futuristic Innovation Tunnel', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.3 },
  { id: 'p23', filename: '20261211_132228.jpg', src: '/photos/20261211_132228.jpg', label: 'eVTOL Flying Car Showcase', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.26 },
  { id: 'p24', filename: '20261211_132824.jpg', src: '/photos/20261211_132824.jpg', label: 'Futuristic AI & Robotics Arena', orientation: 'landscape', defaultFocalX: 0.45, defaultFocalY: 0.36 },
  { id: 'p25', filename: 'IMG-20261207-WA0009.jpg', src: '/photos/IMG-20261207-WA0009.jpg', label: 'Infinio Team Live at GITEX Lounge', orientation: 'landscape', defaultFocalX: 0.4, defaultFocalY: 0.46 },
  { id: 'p26', filename: 'IMG-20261207-WA0071.jpg', src: '/photos/IMG-20261207-WA0071.jpg', label: 'Fireside Keynote at GITEX Summit', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.42 },
  { id: 'p27', filename: 'IMG-20261207-WA0082.jpg', src: '/photos/IMG-20261207-WA0082.jpg', label: 'GITEX Global Media Wall (Alternate)', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.3 },
  { id: 'p28', filename: 'IMG-20261209-WA0036.jpg', src: '/photos/IMG-20261209-WA0036.jpg', label: 'Infinio Leadership Duo at GITEX', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.28 },
  { id: 'p29', filename: 'IMG-20261211-WA0069.jpg', src: '/photos/IMG-20261211-WA0069.jpg', label: 'Smart Innovation & Connected Tech', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'p30', filename: 'IMG-20261212-WA0103.jpg', src: '/photos/IMG-20261212-WA0103.jpg', label: 'Humanoid AI Robots on Floor (Wide)', orientation: 'landscape', defaultFocalX: 0.58, defaultFocalY: 0.35 },
  { id: 'p31', filename: 'IMG-20261212-WA0104.jpg', src: '/photos/IMG-20261212-WA0104.jpg', label: 'Humanoid AI Robots on Floor (Portrait)', orientation: 'portrait', defaultFocalX: 0.52, defaultFocalY: 0.25 },
  // Curated Google Photos Album Additions (Unscheduled PR Poster Repo)
  { id: 'v01', filename: 'vault_01.jpg', src: '/photos/vault_01.jpg', label: 'COK to Dubai Global Flight Map', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.48 },
  { id: 'v02', filename: 'vault_02.jpg', src: '/photos/vault_02.jpg', label: 'Dubai International Flags Avenue at Night', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v03', filename: 'vault_03.jpg', src: '/photos/vault_03.jpg', label: 'Infinio Leadership Duo — Downtown Dubai Skyline', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.55 },
  { id: 'v04', filename: 'vault_04.jpg', src: '/photos/vault_04.jpg', label: 'Dubai Fountain & Skyline Night Panorama', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v05', filename: 'vault_05.jpg', src: '/photos/vault_05.jpg', label: 'Infinio Leadership at Dubai Fountain', orientation: 'landscape', defaultFocalX: 0.42, defaultFocalY: 0.48 },
  { id: 'v06', filename: 'vault_06.jpg', src: '/photos/vault_06.jpg', label: 'Illuminated Architectural Light Tunnel — Dubai', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v07', filename: 'vault_07.jpg', src: '/photos/vault_07.jpg', label: 'Burj Khalifa Night Silhouette', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.35 },
  { id: 'v08', filename: 'vault_08.jpg', src: '/photos/vault_08.jpg', label: 'Downtown Dubai Futuristic Skyline Plaza', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v09', filename: 'vault_09.jpg', src: '/photos/vault_09.jpg', label: 'Infinio Leadership with Burj Khalifa Backdrop', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v10', filename: 'vault_10.jpg', src: '/photos/vault_10.jpg', label: 'Infinio Team of 3 in Dubai', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.38 },
  { id: 'v11', filename: 'vault_11.jpg', src: '/photos/vault_11.jpg', label: 'Infinio Team at Dubai Waterfront', orientation: 'landscape', defaultFocalX: 0.48, defaultFocalY: 0.38 },
  { id: 'v12', filename: 'vault_12.jpg', src: '/photos/vault_12.jpg', label: 'Executive Portrait at Dubai Marina Waterfront', orientation: 'landscape', defaultFocalX: 0.48, defaultFocalY: 0.38 },
  { id: 'v13', filename: 'vault_13.jpg', src: '/photos/vault_13.jpg', label: 'Evolve Tech Pavilion at GITEX Global 2026', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.3 },
  { id: 'v14', filename: 'vault_14.jpg', src: '/photos/vault_14.jpg', label: 'GITEX Global Dubai 2026 Stage & Crowd', orientation: 'portrait', defaultFocalX: 0.48, defaultFocalY: 0.4 },
  { id: 'v15', filename: 'vault_15.jpg', src: '/photos/vault_15.jpg', label: 'Inside The GITEX Summit Glowing Lounge', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.4 },
  { id: 'v16', filename: 'vault_16.jpg', src: '/photos/vault_16.jpg', label: 'GITEX Summit Main-Stage Innovation Showcase', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.42 },
  { id: 'v17', filename: 'vault_17.jpg', src: '/photos/vault_17.jpg', label: 'Infinio Leadership on Flight to Dubai', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.35 },
  { id: 'v18', filename: 'vault_18.jpg', src: '/photos/vault_18.jpg', label: 'Dubai Waterfront Night Portrait', orientation: 'landscape', defaultFocalX: 0.45, defaultFocalY: 0.35 },
  { id: 'v19', filename: 'vault_19.jpg', src: '/photos/vault_19.jpg', label: 'Golden Reflections — Downtown Dubai', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v20', filename: 'vault_20.jpg', src: '/photos/vault_20.jpg', label: 'Executive Portrait at Dubai Promenade', orientation: 'landscape', defaultFocalX: 0.42, defaultFocalY: 0.38 },
  { id: 'v21', filename: 'vault_21.jpg', src: '/photos/vault_21.jpg', label: 'Dramatic Dubai Fountain Panorama', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v22', filename: 'vault_22.jpg', src: '/photos/vault_22.jpg', label: 'Burj Khalifa Plaza Night Portrait', orientation: 'landscape', defaultFocalX: 0.45, defaultFocalY: 0.35 },
  { id: 'v23', filename: 'vault_23.jpg', src: '/photos/vault_23.jpg', label: 'Executive in Illuminated Light Tunnel', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.42 },
  { id: 'v24', filename: 'vault_24.jpg', src: '/photos/vault_24.jpg', label: 'Electric Blue Illuminated Burj Khalifa', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.35 },
  { id: 'v25', filename: 'vault_25.jpg', src: '/photos/vault_25.jpg', label: 'Dubai Mall & Illuminated Skyline Waterfront', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v26', filename: 'vault_26.jpg', src: '/photos/vault_26.jpg', label: 'Modern Architectural Plaza — Dubai Night', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v27', filename: 'vault_27.jpg', src: '/photos/vault_27.jpg', label: 'Futuristic Digital LED Atrium', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v28', filename: 'vault_28.jpg', src: '/photos/vault_28.jpg', label: 'Dubai Promenade & Skyline Lights', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v29', filename: 'vault_29.jpg', src: '/photos/vault_29.jpg', label: 'Grand Burj Khalifa Upward Architecture', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.38 },
  { id: 'v30', filename: 'vault_30.jpg', src: '/photos/vault_30.jpg', label: 'Executive Portrait at Burj Khalifa Gardens', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v31', filename: 'vault_31.jpg', src: '/photos/vault_31.jpg', label: 'Infinio Team of 3 Night Portrait', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.35 },
  { id: 'v32', filename: 'vault_32.jpg', src: '/photos/vault_32.jpg', label: 'Geometric Glass Tower Architecture — Dubai', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.42 },
  { id: 'v33', filename: 'vault_33.jpg', src: '/photos/vault_33.jpg', label: 'Infinio Team of 3 — Sunny Dubai Day', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.35 },
  { id: 'v34', filename: 'vault_34.jpg', src: '/photos/vault_34.jpg', label: 'Team of 3 at Modern Dubai Glass Facade', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.55 },
  { id: 'v35', filename: 'vault_35.jpg', src: '/photos/vault_35.jpg', label: 'Executive Portrait at Dubai Creek', orientation: 'landscape', defaultFocalX: 0.48, defaultFocalY: 0.38 },
  { id: 'v36', filename: 'vault_36.jpg', src: '/photos/vault_36.jpg', label: 'Minimalist Modern Architecture Courtyard', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v37', filename: 'vault_37.jpg', src: '/photos/vault_37.jpg', label: 'Executive Portrait with Dubai Creek Towers', orientation: 'landscape', defaultFocalX: 0.48, defaultFocalY: 0.38 },
  { id: 'v38', filename: 'vault_38.jpg', src: '/photos/vault_38.jpg', label: 'Business Call Live from Dubai Waterfront', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.35 },
  { id: 'v39', filename: 'vault_39.jpg', src: '/photos/vault_39.jpg', label: 'Traditional Abra & Modern Dubai Creek', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.48 },
  { id: 'v40', filename: 'vault_40.jpg', src: '/photos/vault_40.jpg', label: 'Modern Digital Exhibition Gallery Space', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v41', filename: 'vault_41.jpg', src: '/photos/vault_41.jpg', label: 'Dubai Future Architecture & Skyline Sculpture', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.42 },
  { id: 'v42', filename: 'vault_42.jpg', src: '/photos/vault_42.jpg', label: 'The GITEX Summit Giant Stage Screen', orientation: 'landscape', defaultFocalX: 0.52, defaultFocalY: 0.4 },
  { id: 'v43', filename: 'vault_43.jpg', src: '/photos/vault_43.jpg', label: 'Packed GITEX Summit Crowd & Laser Beams', orientation: 'landscape', defaultFocalX: 0.5, defaultFocalY: 0.42 },
  { id: 'v44', filename: 'vault_44.jpg', src: '/photos/vault_44.jpg', label: 'Executive at GITEX Global Dubai 2026 Banner', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.28 },
  { id: 'v45', filename: 'vault_45.jpg', src: '/photos/vault_45.jpg', label: 'Wide Dramatic GITEX Summit Arena & Lights', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v46', filename: 'vault_46.jpg', src: '/photos/vault_46.jpg', label: 'Vibrant GITEX Summit Stage Diagonal View', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.45 },
  { id: 'v47', filename: 'vault_47.jpg', src: '/photos/vault_47.jpg', label: 'Executive Seated at GITEX Global 2026 Wall', orientation: 'landscape', defaultFocalX: 0.45, defaultFocalY: 0.35 },
  { id: 'v48', filename: 'vault_48.jpg', src: '/photos/vault_48.jpg', label: 'Live Inside GITEX Summit Illuminated Hall', orientation: 'landscape', defaultFocalX: 0.48, defaultFocalY: 0.42 },
  { id: 'v49', filename: 'vault_49.jpg', src: '/photos/vault_49.jpg', label: 'Executive Under GITEX Summit Laser Beams', orientation: 'portrait', defaultFocalX: 0.5, defaultFocalY: 0.45 },
];

interface RawPostSeed {
  day: number;
  slot: 'AM' | 'PM';
  dateISO: string;
  dateDisplay: string;
  weekday: string;
  pillar: string;
  photoId: string;
  bonusPhotoId?: string;
  theme: PosterTheme;
  headline: string;
  subtitle: string;
  liLead: string;
  igLead: string;
  fbLead: string;
  xLead: string;
  tags: string[];
}

function makePost(s: RawPostSeed): ScheduledPost {
  const week: 1 | 2 = s.day <= 7 ? 1 : 2;
  const isAM = s.slot === 'AM';
  const timeLabel = isAM ? '10:00 AM GST' : '06:30 PM GST';
  return {
    id: `d${String(s.day).padStart(2, '0')}-${s.slot.toLowerCase()}`,
    week,
    dayNumber: s.day,
    slot: s.slot,
    slotTimeLabel: timeLabel,
    dateISO: s.dateISO,
    dateDisplay: s.dateDisplay,
    weekday: s.weekday,
    pillar: s.pillar,
    photoId: s.photoId,
    bonusPhotoId: s.bonusPhotoId,
    defaultTheme: s.theme,
    poster: {
      headline: s.headline,
      subtitle: s.subtitle,
      eventTag: 'GITEX GLOBAL 2026 • DUBAI',
      website: 'infinioai.com',
    },
    platforms: {
      linkedin: {
        bestTime: isAM ? '09:30 AM GST / 11:00 AM IST' : '05:30 PM GST / 07:00 PM IST',
        caption: `${s.liLead}\n\nAt Infinio Technology Solutions, we turn global technology momentum into practical enterprise impact — across custom software engineering, AI workflow automation, corporate AI training, and digital growth.\n\nExplore how we build for 2027: https://infinioai.com/`,
        hashtags: ['#GITEXGlobal2026', '#Infinio', ...s.tags],
      },
      instagram: {
        bestTime: isAM ? '11:00 AM GST / 12:30 PM IST' : '07:00 PM GST / 08:30 PM IST',
        caption: `${s.igLead}\n\nCustom Software • AI Automation • Corporate Training\n👉 infinioai.com (Link in bio)`,
        hashtags: ['#GITEX2026', '#InfinioAI', '#DubaiTech', ...s.tags.slice(0, 3)],
      },
      facebook: {
        bestTime: isAM ? '12:30 PM GST / 02:00 PM IST' : '06:30 PM GST / 08:00 PM IST',
        caption: `${s.fbLead}\n\nDiscover our solutions and platforms (DAOZ360, Infinitask, Infinio LMS) at https://infinioai.com/`,
        hashtags: ['#InfinioTechnologySolutions', '#GITEXGlobal2026', ...s.tags.slice(0, 2)],
      },
      twitter: {
        bestTime: isAM ? '10:30 AM GST / 12:00 PM IST' : '06:00 PM GST / 07:30 PM IST',
        caption: `${s.xLead}\n\n→ https://infinioai.com/`,
        hashtags: ['#GITEX2026', '#InfinioAI', s.tags[0] || '#EnterpriseAI'],
      },
    },
  };
}

const SEEDS: RawPostSeed[] = [
  // ===================== WEEK 1: DEC 14 – DEC 20, 2026 =====================
  {
    day: 1, slot: 'AM', dateISO: '2026-12-14', dateDisplay: 'Dec 14', weekday: 'Mon',
    pillar: 'PR Announcement', photoId: 'p01', theme: 'press-minimal',
    headline: 'On the Global Stage.',
    subtitle: 'Infinio at The GITEX Summit, Dubai',
    liLead: 'Infinio Technology Solutions proudly joined 6,000+ global tech innovators and policymakers at The GITEX Summit & GITEX Global 2026 in Dubai — exploring “The Global Reset 2027 — Through a New Lens.”',
    igLead: 'Dubai. Innovation. The Global Reset 2027. ✨\nInfinio Technology Solutions on the global stage at The GITEX Summit 2026.',
    fbLead: 'We are proud to share highlights from Infinio Technology Solutions’ participation at GITEX Global 2026 in Dubai — the world’s largest convergence of technology and AI leadership.',
    xLead: 'Infinio Technology Solutions at The GITEX Summit 2026 in Dubai. Bringing “The Global Reset 2027” from the main stage straight to enterprise execution.',
    tags: ['#TheGlobalReset2027', '#EnterpriseAI', '#DigitalTransformation'],
  },
  {
    day: 1, slot: 'PM', dateISO: '2026-12-14', dateDisplay: 'Dec 14', weekday: 'Mon',
    pillar: 'Summit Momentum', photoId: 'p03', bonusPhotoId: 'p02', theme: 'luminous-pr',
    headline: 'Inside The Global Reset.',
    subtitle: '6,000+ innovators. 120+ nations. One vision.',
    liLead: 'Standing room only inside The GITEX Summit auditorium in Dubai. Delegations from 120+ countries gathered to define the next chapter of sovereign AI, enterprise cloud, and intelligent automation.',
    igLead: 'Electric energy inside The GITEX Summit hall in Dubai. ⚡ Over 120 countries, one shared mission: building smarter for 2027.',
    fbLead: 'Inside the packed auditorium of The GITEX Summit 2026! Our team absorbed global insights on AI, cloud infrastructure, and enterprise transformation.',
    xLead: 'Packed halls and bold conversations at #TheGITEXSummit Dubai. 120+ nations charting the future of intelligent enterprise.',
    tags: ['#GITEXSummit', '#GlobalTech', '#FutureOfWork'],
  },
  {
    day: 2, slot: 'AM', dateISO: '2026-12-15', dateDisplay: 'Dec 15', weekday: 'Tue',
    pillar: 'Brand Presence', photoId: 'p16', theme: 'gallery-white',
    headline: 'Infinio × GITEX Dubai.',
    subtitle: 'Representing intelligent software worldwide',
    liLead: 'Arriving at the iconic GITEX Global Dubai 2026 venue — proud to represent Infinio Technology Solutions and our decade-long track record of 300+ delivered projects for 100+ organisations.',
    igLead: 'Making our mark at GITEX Global Dubai 2026. 🌍✨ Proudly representing Infinio Technology Solutions on the world’s premier tech stage.',
    fbLead: 'A proud milestone for Infinio Technology Solutions at the iconic entrance of GITEX Global Dubai 2026!',
    xLead: 'Infinio × GITEX Global Dubai 2026. Representing custom software engineering, AI automation & corporate training on the global stage.',
    tags: ['#Dubai', '#TechLeadership', '#SoftwareEngineering'],
  },
  {
    day: 2, slot: 'PM', dateISO: '2026-12-15', dateDisplay: 'Dec 15', weekday: 'Tue',
    pillar: 'Leadership Spotlight', photoId: 'p05', theme: 'editorial-split',
    headline: 'Led by Vision.',
    subtitle: 'Building future-ready enterprises for 2027',
    liLead: 'Great technology starts with clear leadership. On the ground at GITEX Global 2026, our leadership focused on one question: how do we make enterprise AI and custom software effortlessly practical for growing businesses?',
    igLead: 'On the ground in Dubai — turning bold vision into scalable software & AI automation. 💡🚀',
    fbLead: 'Infinio leadership on the floor of GITEX Global 2026, connecting global technology breakthroughs with practical business value.',
    xLead: 'Leadership on the ground at #GITEXGlobal2026. Turning global vision into measurable software & AI ROI.',
    tags: ['#Leadership', '#B2BTech', '#Innovation'],
  },
  {
    day: 3, slot: 'AM', dateISO: '2026-12-16', dateDisplay: 'Dec 16', weekday: 'Wed',
    pillar: 'AI Automation PR', photoId: 'p08', theme: 'press-minimal',
    headline: 'AI Everything. Built Real.',
    subtitle: 'Practical AI workflow automation by Infinio',
    liLead: '“Find Your New World with GITEX × AI Everything.” From Dubai to India and Singapore, AI is now the operating layer of modern business. Infinio helps organisations automate real workflows and train teams on AI & Microsoft 365 Copilot.',
    igLead: 'GITEX × AI Everything. 🤖⚡ We help ambitious businesses move past the buzzwords into real AI workflow automation.',
    fbLead: 'The defining headline at GITEX Global 2026: AI Everything! Learn how Infinio integrates practical AI automation into your daily business operations.',
    xLead: 'GITEX × AI Everything. The real 2027 advantage isn’t just talking about AI — it’s automating core workflows with Infinio.',
    tags: ['#AIEverything', '#AIAutomation', '#MicrosoftCopilot'],
  },
  {
    day: 3, slot: 'PM', dateISO: '2026-12-16', dateDisplay: 'Dec 16', weekday: 'Wed',
    pillar: 'AI Ecosystem', photoId: 'p21', theme: 'luminous-pr',
    headline: 'Scaling the AI Economy.',
    subtitle: 'Turning AI strategy into daily ROI',
    liLead: 'Exploring the region’s largest AI infrastructure showcases at GITEX Global 2026 — including G42’s enterprise intelligence stage. Our focus at Infinio is making that same AI power accessible and custom-fitted for every client.',
    igLead: 'Immersed in the global AI ecosystem at GITEX Dubai. 🚀 Ready to scale AI inside your organisation?',
    fbLead: 'Exploring enterprise AI at scale during GITEX Global 2026 in Dubai — bringing fresh strategies back to Infinio clients.',
    xLead: 'Immersed in the scaling AI economy at #GITEXGlobal2026. Practical AI transformation starts with the right engineering partner.',
    tags: ['#AIInfrastructure', '#AITransformation', '#TechInnovation'],
  },
  {
    day: 4, slot: 'AM', dateISO: '2026-12-17', dateDisplay: 'Dec 17', weekday: 'Thu',
    pillar: 'Global Alliances', photoId: 'p12', bonusPhotoId: 'p27', theme: 'gallery-white',
    headline: 'Global Connections.',
    subtitle: 'Forging tech alliances at GITEX 2026',
    liLead: 'The true power of GITEX Global lies in the alliances formed face-to-face. Proud moments connecting with international founders, enterprise leaders, and strategic partners at the GITEX Global media wall.',
    igLead: 'Stronger together on the global stage. 🤝✨ Meaningful partnerships forged at GITEX Global 2026.',
    fbLead: 'Building lasting international relationships at GITEX Global 2026 in Dubai — thank you to everyone who connected with our team!',
    xLead: 'Global alliances forged at #GITEXGlobal2026. Great software is built on great partnerships.',
    tags: ['#GlobalPartnerships', '#Networking', '#TechLeaders'],
  },
  {
    day: 4, slot: 'PM', dateISO: '2026-12-17', dateDisplay: 'Dec 17', weekday: 'Thu',
    pillar: 'International Reach', photoId: 'p14', theme: 'editorial-split',
    headline: 'Innovation Without Borders.',
    subtitle: 'Cross-border tech dialogues in Dubai',
    liLead: 'From the France Pavilion to regional tech hubs, GITEX Global 2026 brought together brilliant minds across continents to exchange ideas on smart energy, AI engineering, and digital transformation.',
    igLead: 'Cross-border innovation at the international pavilions of GITEX Global 2026. 🌍🤝',
    fbLead: 'Exchanging perspectives with international tech pioneers across global pavilions at GITEX Dubai 2026.',
    xLead: 'Innovation knows no borders. Inspiring cross-border tech conversations across the international pavilions at #GITEX2026.',
    tags: ['#GlobalTech', '#SmartTech', '#Collaboration'],
  },
  {
    day: 5, slot: 'AM', dateISO: '2026-12-18', dateDisplay: 'Dec 18', weekday: 'Fri',
    pillar: 'Future Mobility', photoId: 'p15', theme: 'press-minimal',
    headline: 'The Future Takes Flight.',
    subtitle: 'Experiencing electric air taxis in Dubai',
    liLead: 'Stepping inside the Joby Aviation electric air taxi at GITEX Global 2026 — a tangible reminder that bold engineering turns yesterday’s science fiction into today’s reality. That same bold spirit drives every product we engineer at Infinio.',
    igLead: 'Inside the future of urban mobility! 🚁⚡ Experiencing the electric air taxi showcase at GITEX Global Dubai 2026.',
    fbLead: 'A thrilling glimpse into tomorrow — stepping inside the electric air taxi showcase at GITEX Global 2026!',
    xLead: 'Inside the electric air taxi at #GITEXGlobal2026. Proof that bold engineering reshapes entire industries.',
    tags: ['#FutureMobility', '#AirTaxi', '#NextGenTech'],
  },
  {
    day: 5, slot: 'PM', dateISO: '2026-12-18', dateDisplay: 'Dec 18', weekday: 'Fri',
    pillar: 'Engineering Vision', photoId: 'p23', theme: 'gallery-white',
    headline: 'Bold Ideas. Real Tech.',
    subtitle: 'Inspired by pioneers at Expo City Dubai',
    liLead: 'Autonomous mobility, eVTOL aviation, and real-time AI telemetry — GITEX Global 2026 at Expo City Dubai showcased what happens when visionary design meets disciplined software engineering.',
    igLead: 'Next-gen autonomous flight at GITEX Global 2026! 🚀 Inspired to build even bolder digital solutions in 2027.',
    fbLead: 'Exploring cutting-edge autonomous mobility showcases at Expo City Dubai during GITEX Global 2026.',
    xLead: 'From autonomous eVTOLs to intelligent enterprise apps — great engineering turns bold ideas into reality.',
    tags: ['#ExpoCityDubai', '#DeepTech', '#FutureReady'],
  },
  {
    day: 6, slot: 'AM', dateISO: '2026-12-19', dateDisplay: 'Dec 19', weekday: 'Sat',
    pillar: 'Executive Insights', photoId: 'p07', theme: 'editorial-split',
    headline: 'Conversations That Matter.',
    subtitle: 'Executive dialogues at GITEX Global',
    liLead: 'Inside the executive lounge at GITEX Global 2026 — deep conversations with decision-makers navigating cloud modernization, workflow automation, and enterprise upskilling for 2027.',
    igLead: 'Behind every breakthrough project is a great conversation. 🤝 Live from the GITEX Global 2026 VIP lounge.',
    fbLead: 'Meaningful executive conversations at GITEX Global 2026 — listening closely to what modern businesses need most in 2027.',
    xLead: 'Listening, learning, and collaborating with global leaders in the #GITEXGlobal2026 executive lounge.',
    tags: ['#ExecutiveLeadership', '#DigitalStrategy', '#DubaiBusiness'],
  },
  {
    day: 6, slot: 'PM', dateISO: '2026-12-19', dateDisplay: 'Dec 19', weekday: 'Sat',
    pillar: 'Event Atmosphere', photoId: 'p06', theme: 'press-minimal',
    headline: 'Where Leaders Convene.',
    subtitle: 'Bringing global insights to our clients',
    liLead: 'A panoramic look at The GITEX Summit arena in Dubai — where technology visionaries, investors, and enterprise architects mapped out the priorities of the next decade.',
    igLead: 'The scale, the energy, the vision of The GITEX Summit 2026. ✨ Bringing every insight back to our clients.',
    fbLead: 'Inside the breathtaking arena of The GITEX Summit 2026 in Dubai — an unforgettable week of innovation.',
    xLead: 'The scale of #TheGITEXSummit 2026 in Dubai. Bringing world-class technology perspectives home to Infinio clients.',
    tags: ['#GITEXSummit', '#TechEvents', '#GlobalVision'],
  },
  {
    day: 7, slot: 'AM', dateISO: '2026-12-20', dateDisplay: 'Dec 20', weekday: 'Sun',
    pillar: 'Execution Culture', photoId: 'p25', theme: 'luminous-pr',
    headline: 'Insights Into Execution.',
    subtitle: 'Turning summit ideas into client roadmaps',
    liLead: 'Inspiration only counts when you ship. Right from the floor of The GITEX Summit, our team was already translating emerging AI and software patterns into actionable architectures for our clients.',
    igLead: 'Laptop open, ideas flowing — live from The GITEX Summit floor! 💻⚡ Turning global inspiration into shipped software.',
    fbLead: 'Even between keynotes at The GITEX Summit, our team was hard at work translating fresh ideas into client solutions!',
    xLead: 'Insights mean nothing without execution. Building live from #TheGITEXSummit floor.',
    tags: ['#Execution', '#CustomSoftware', '#AgileDelivery'],
  },
  {
    day: 7, slot: 'PM', dateISO: '2026-12-20', dateDisplay: 'Dec 20', weekday: 'Sun',
    pillar: 'Track Record', photoId: 'p10', theme: 'gallery-white',
    headline: 'Always Building.',
    subtitle: '300+ projects. 100+ organisations.',
    liLead: 'Since 2016, Infinio Technology Solutions has delivered 300+ web, mobile, and automation projects for 100+ organisations — combining global perspective from events like GITEX with hands-on engineering precision.',
    igLead: '300+ projects delivered. 100+ organisations empowered. Always building what’s next. 🚀💻',
    fbLead: 'A decade of engineering excellence: 300+ projects delivered, 100+ organisations served, and 10,000+ professionals trained.',
    xLead: '300+ projects delivered. 100+ organisations served. 10,000+ trained. Always building at Infinio.',
    tags: ['#InfinioTrackRecord', '#WebAndMobile', '#TechPartner'],
  },

  // ===================== WEEK 2: DEC 21 – DEC 27, 2026 =====================
  {
    day: 8, slot: 'AM', dateISO: '2026-12-21', dateDisplay: 'Dec 21', weekday: 'Mon',
    pillar: 'Enterprise Cloud', photoId: 'p20', theme: 'gallery-white',
    headline: 'Enterprise Engineering.',
    subtitle: 'Scalable web, mobile & cloud systems',
    liLead: 'Exploring enterprise cloud and database ecosystems at GITEX Global 2026, including the Oracle pavilion. At Infinio, we architect secure, high-availability web apps, mobile platforms, and custom CRMs built to scale.',
    igLead: 'Enterprise-grade thinking at GITEX Global 2026. 🛠️ Custom web, mobile & cloud platforms engineered by Infinio.',
    fbLead: 'Benchmarking with the world’s top enterprise cloud leaders at GITEX Global 2026 to deliver resilient software for our clients.',
    xLead: 'Enterprise-grade reliability meets agile delivery. Custom web, mobile & cloud engineering by Infinio.',
    tags: ['#EnterpriseCloud', '#SoftwareArchitecture', '#ScalableTech'],
  },
  {
    day: 8, slot: 'PM', dateISO: '2026-12-21', dateDisplay: 'Dec 21', weekday: 'Mon',
    pillar: 'Business Systems', photoId: 'p17', theme: 'press-minimal',
    headline: 'Connected Systems.',
    subtitle: 'CRM, ERP & workflow integrations',
    liLead: 'Modern businesses outgrow disconnected spreadsheets fast. Exploring enterprise SaaS ecosystems at GITEX Global 2026 reinforced why Infinio’s custom CRM portals, API integrations, and workflow automation save teams hundreds of hours.',
    igLead: 'Seamless workflows. Connected business systems. ⚡ Let Infinio unify your software stack for 2027.',
    fbLead: 'Discover how Infinio connects your CRM, operations, and AI workflows into one streamlined digital ecosystem.',
    xLead: 'Stop wrestling disconnected tools. Infinio builds custom CRM portals & AI workflow integrations that actually scale.',
    tags: ['#SaaS', '#CRM', '#WorkflowAutomation'],
  },
  {
    day: 9, slot: 'AM', dateISO: '2026-12-22', dateDisplay: 'Dec 22', weekday: 'Tue',
    pillar: '2027 Vision', photoId: 'p22', theme: 'press-minimal',
    headline: 'Stepping Into 2027.',
    subtitle: 'Future-proofing modern organisations',
    liLead: 'Walking through the future-tech corridors of GITEX Global 2026 in Dubai — a visual reminder of how rapidly intelligent automation is transforming every sector. Is your technology roadmap ready for 2027?',
    igLead: 'Stepping boldly into 2027. ✨🚀 Let Infinio be your partner in intelligent digital transformation.',
    fbLead: 'Stepping into 2027 with fresh momentum from GITEX Global Dubai! Let’s build your next digital breakthrough.',
    xLead: 'Stepping into 2027 with clarity and momentum. Is your software & AI roadmap ready?',
    tags: ['#FutureReady', '#2027Roadmap', '#DigitalTransformation'],
  },
  {
    day: 9, slot: 'PM', dateISO: '2026-12-22', dateDisplay: 'Dec 22', weekday: 'Tue',
    pillar: 'Proprietary Platforms', photoId: 'p24', theme: 'luminous-pr',
    headline: 'Intelligent Platforms.',
    subtitle: 'DAOZ360 • Infinitask • Infinio LMS',
    liLead: 'Amidst the futuristic digital showcases of GITEX Global 2026, we’re proud of the proprietary platforms we’ve engineered in-house: DAOZ360, Infinitask, and Infinio LMS — built to power operations and corporate learning at scale.',
    igLead: 'Engineered in-house for modern teams: DAOZ360 • Infinitask • Infinio LMS. 🛠️⚡',
    fbLead: 'Explore Infinio’s proprietary software platforms — DAOZ360, Infinitask, and Infinio LMS — built for operational excellence.',
    xLead: 'Not just services — proven products. Discover DAOZ360, Infinitask & Infinio LMS by Infinio Technology Solutions.',
    tags: ['#DAOZ360', '#Infinitask', '#InfinioLMS'],
  },
  {
    day: 10, slot: 'AM', dateISO: '2026-12-23', dateDisplay: 'Dec 23', weekday: 'Wed',
    pillar: 'Human + AI Training', photoId: 'p30', bonusPhotoId: 'p31', theme: 'editorial-split',
    headline: 'Human + AI Synergy.',
    subtitle: 'Corporate AI & Copilot training by Infinio',
    liLead: 'Humanoid robots stole the spotlight at GITEX Global 2026 — yet the most decisive competitive advantage remains empowered human teams. Infinio’s instructor-led Corporate AI, Microsoft 365 Copilot, Excel & Power BI training equips your workforce for the AI era.',
    igLead: 'Face-to-face with humanoid AI at GITEX Global 2026! 🤖🤝 Technology leads best when people are trained to master it.',
    fbLead: 'Robotics and AI are advancing fast — empower your team with Infinio’s practical Corporate AI, Copilot & Power BI training.',
    xLead: 'Robots made headlines at #GITEX2026 — but upskilled teams win the market. Explore Infinio’s Corporate AI & Copilot training.',
    tags: ['#CorporateTraining', '#Robotics', '#MicrosoftCopilot'],
  },
  {
    day: 10, slot: 'PM', dateISO: '2026-12-23', dateDisplay: 'Dec 23', weekday: 'Wed',
    pillar: 'Learning Impact', photoId: 'p09', theme: 'press-minimal',
    headline: 'Learning Never Stops.',
    subtitle: '10,000+ professionals trained since 2016',
    liLead: 'Listening to global AI pioneers on the main keynote screen at GITEX Global 2026. Continuous learning is in Infinio’s DNA — with over 10,000 students and corporate professionals trained across AI, analytics, and modern software engineering.',
    igLead: '10,000+ professionals trained and counting. 🎓⚡ Practical, hands-on tech & AI training by Infinio.',
    fbLead: 'With 10,000+ professionals trained since 2016, Infinio helps teams turn emerging tech into everyday productivity.',
    xLead: '10,000+ students & corporate professionals trained in AI, Power BI, Excel & software dev. Upskill with Infinio.',
    tags: ['#Upskilling', '#PowerBI', '#TechEducation'],
  },
  {
    day: 11, slot: 'AM', dateISO: '2026-12-24', dateDisplay: 'Dec 24', weekday: 'Thu',
    pillar: 'Performance Craft', photoId: 'p18', theme: 'gallery-white',
    headline: 'Engineered for Speed.',
    subtitle: 'High-performance software built to lead',
    liLead: 'Precision engineering turns heads — whether in connected mobility on the GITEX floor or in mission-critical enterprise software. At Infinio, we obsess over speed, reliability, and clean user experience.',
    igLead: 'Precision. Speed. Performance. ⚡ Bringing supercar-grade craftsmanship to custom software engineering.',
    fbLead: 'High-performance engineering in every detail — discover custom web & mobile apps crafted by Infinio Technology Solutions.',
    xLead: 'Speed, precision, and reliability — how we engineer custom web & mobile applications at Infinio.',
    tags: ['#Performance', '#AppDevelopment', '#TechCraft'],
  },
  {
    day: 11, slot: 'PM', dateISO: '2026-12-24', dateDisplay: 'Dec 24', weekday: 'Thu',
    pillar: 'Digital Growth', photoId: 'p19', theme: 'editorial-split',
    headline: 'Accelerate Your Brand.',
    subtitle: 'SEO, paid media & measurable growth',
    liLead: 'Building a great product is half the journey — getting it seen by the right audience is the multiplier. Infinio’s Digital Growth practice pairs SEO, Google & Meta ads, and social strategy with transparent ROI tracking.',
    igLead: 'Ready to accelerate your brand’s digital growth in 2027? 🚀 SEO • Social Media • Paid Ads by Infinio.',
    fbLead: 'Put your brand in the fast lane with Infinio’s data-driven Digital Marketing, SEO, and performance ad campaigns.',
    xLead: 'Great products deserve great visibility. Accelerate your brand with Infinio’s SEO, social & performance marketing.',
    tags: ['#DigitalMarketing', '#SEO', '#BrandGrowth'],
  },
  {
    day: 12, slot: 'AM', dateISO: '2026-12-25', dateDisplay: 'Dec 25', weekday: 'Fri',
    pillar: 'Thought Leadership', photoId: 'p11', theme: 'press-minimal',
    headline: 'New Intelligence Order.',
    subtitle: 'Global perspectives for modern leaders',
    liLead: 'Keynote panels at GITEX Global 2026 highlighted a clear shift: digital sovereignty, responsible AI governance, and agile enterprise platforms will define market leaders in 2027.',
    igLead: 'Strategic insights from the global leadership panels at GITEX Dubai 2026. 🌍✨',
    fbLead: 'Sharing executive takeaways from the main-stage leadership panels at GITEX Global 2026 in Dubai.',
    xLead: 'Key takeaway from #GITEXGlobal2026 leadership panels: responsible AI + agile custom software will define 2027 winners.',
    tags: ['#ThoughtLeadership', '#ResponsibleAI', '#EnterpriseStrategy'],
  },
  {
    day: 12, slot: 'PM', dateISO: '2026-12-25', dateDisplay: 'Dec 25', weekday: 'Fri',
    pillar: 'Practical AI', photoId: 'p26', theme: 'luminous-pr',
    headline: 'Clarity Over Hype.',
    subtitle: 'Practical AI transformation that delivers',
    liLead: 'One of our favourite fireside insights from The GITEX Summit: the winning enterprises aren’t chasing every AI trend — they’re automating high-friction workflows with clear, measurable outcomes.',
    igLead: 'Clarity over hype. 💡 Practical AI automation engineered for real-world business results.',
    fbLead: 'Cut through the AI noise — partner with Infinio for clear, practical, ROI-focused automation.',
    xLead: 'Clarity over hype. Practical AI workflow automation designed for measurable ROI.',
    tags: ['#PracticalAI', '#BusinessAutomation', '#ROI'],
  },
  {
    day: 13, slot: 'AM', dateISO: '2026-12-26', dateDisplay: 'Dec 26', weekday: 'Sat',
    pillar: 'Global Credibility', photoId: 'p13', theme: 'gallery-white',
    headline: 'Global Reach. Real Trust.',
    subtitle: 'Your partner in software, AI & training',
    liLead: 'From our engineering & training studios in India to global stages like Dubai Exhibition Centre at Expo City, Infinio Technology Solutions partners with ambitious organisations worldwide.',
    igLead: 'From Cochin to Dubai and beyond — trusted by 100+ organisations worldwide. 🌍🤝',
    fbLead: 'Representing Infinio Technology Solutions at Dubai Exhibition Centre, Expo City — delivering world-class tech globally.',
    xLead: 'Global perspective, dedicated execution. Trusted by 100+ organisations across software, AI & training.',
    tags: ['#GlobalDelivery', '#ExpoCityDubai', '#TrustedPartner'],
  },
  {
    day: 13, slot: 'PM', dateISO: '2026-12-26', dateDisplay: 'Dec 26', weekday: 'Sat',
    pillar: 'Product Design', photoId: 'p29', theme: 'press-minimal',
    headline: 'Tech With Purpose.',
    subtitle: 'Intuitive digital products people love',
    liLead: 'Every showcase across GITEX Global 2026 proved that human-centred design wins. At Infinio, we craft clean, intuitive interfaces across web apps, mobile apps, and learning portals.',
    igLead: 'Technology designed around people. ✨ Clean, intuitive digital products built by Infinio.',
    fbLead: 'Smart, human-centred technology — see how Infinio designs web, mobile, and learning experiences people love using.',
    xLead: 'Great technology feels effortless. Human-centred software & product design by Infinio.',
    tags: ['#ProductDesign', '#UX', '#Innovation'],
  },
  {
    day: 14, slot: 'AM', dateISO: '2026-12-27', dateDisplay: 'Dec 27', weekday: 'Sun',
    pillar: 'Campaign Finale', photoId: 'p04', theme: 'luminous-pr',
    headline: 'Thank You, GITEX Dubai.',
    subtitle: 'An unforgettable milestone for Infinio',
    liLead: 'What an extraordinary milestone! Thank you to the organisers, global speakers, partners, and every innovator who made GITEX Global 2026 in Dubai unforgettable for Infinio Technology Solutions.',
    igLead: 'Thank you, Dubai! ✨🌍 An unforgettable GITEX Global 2026 — and we’re just getting started for 2027.',
    fbLead: 'Thank you, GITEX Global 2026! Grateful for the inspiration, connections, and momentum we’re carrying into 2027.',
    xLead: 'Thank you, #GITEXGlobal2026 Dubai! Grateful for the connections, insights & energy we’re bringing into 2027.',
    tags: ['#ThankYouDubai', '#Milestone', '#GITEXGlobal'],
  },
  {
    day: 14, slot: 'PM', dateISO: '2026-12-27', dateDisplay: 'Dec 27', weekday: 'Sun',
    pillar: '2027 Consultation CTA', photoId: 'p28', theme: 'gallery-white',
    headline: 'Ready for 2027 Together.',
    subtitle: 'info@infinio.co.in • +91 95260 29828',
    liLead: 'Ready to accelerate your 2027 roadmap? Whether you need Custom Software, AI Workflow Automation, Corporate AI & Copilot Training, or Digital Growth — our leadership team is ready to partner with you.\n\n📩 info@infinio.co.in | 📞 +91 95260 29828',
    igLead: 'Let’s make 2027 your strongest digital year yet! 🚀✨\n📩 info@infinio.co.in | 📞 +91 95260 29828',
    fbLead: 'Looking for a trusted technology partner for 2027? Reach out to Infinio Technology Solutions at info@infinio.co.in or +91 95260 29828.',
    xLead: 'Ready to build your 2027 software, AI & training roadmap? Let’s talk: info@infinio.co.in | +91 95260 29828',
    tags: ['#PartnerWithInfinio', '#2027Strategy', '#BookACall'],
  },
];

export const SCHEDULED_POSTS: ScheduledPost[] = SEEDS.map(makePost);

interface RepoSeed {
  num: number;
  pillar: string;
  photoId: string;
  theme: PosterTheme;
  headline: string;
  subtitle: string;
  liLead: string;
  igLead: string;
  fbLead: string;
  xLead: string;
  tags: string[];
}

function makeRepoPost(r: RepoSeed): ScheduledPost {
  return {
    id: `repo-${String(r.num).padStart(2, '0')}`,
    week: 0,
    dayNumber: 0,
    slot: 'REPO',
    slotTimeLabel: 'Unscheduled Repo',
    dateISO: 'UNSCHEDULED',
    dateDisplay: `Repo #${String(r.num).padStart(2, '0')}`,
    weekday: 'Vault',
    pillar: r.pillar,
    photoId: r.photoId,
    defaultTheme: r.theme,
    poster: {
      headline: r.headline,
      subtitle: r.subtitle,
      eventTag: 'GITEX GLOBAL 2026 • DUBAI',
      website: 'infinioai.com',
    },
    platforms: {
      linkedin: {
        bestTime: 'Flexible — Assign Date Later',
        caption: `${r.liLead}\n\nInfinio Technology Solutions empowers organisations with custom software development, AI workflow automation, corporate AI training, and digital growth.\n\nExplore more: https://infinioai.com/`,
        hashtags: ['#GITEXGlobal2026', '#Infinio', ...r.tags],
      },
      instagram: {
        bestTime: 'Flexible — Assign Date Later',
        caption: `${r.igLead}\n\nCustom Software • AI Automation • Corporate Training\n👉 infinioai.com`,
        hashtags: ['#GITEX2026', '#InfinioAI', '#Dubai', ...r.tags.slice(0, 3)],
      },
      facebook: {
        bestTime: 'Flexible — Assign Date Later',
        caption: `${r.fbLead}\n\nVisit us at https://infinioai.com/`,
        hashtags: ['#InfinioTechnologySolutions', '#GITEXGlobal2026', ...r.tags.slice(0, 2)],
      },
      twitter: {
        bestTime: 'Flexible — Assign Date Later',
        caption: `${r.xLead}\n\n→ https://infinioai.com/`,
        hashtags: ['#GITEX2026', '#InfinioAI', r.tags[0] || '#DubaiTech'],
      },
    },
  };
}

const REPO_SEEDS: RepoSeed[] = [
  {
    num: 1, pillar: 'Global Journey', photoId: 'v01', theme: 'press-minimal',
    headline: 'Cochin to Dubai.',
    subtitle: 'Global engineering. Borderless delivery.',
    liLead: 'From our engineering & training studios at Cochin International Airport Aero Park straight to GITEX Global 2026 in Dubai — Infinio Technology Solutions builds world-class software & AI for clients across continents.',
    igLead: 'COK ✈️ DXB. Carrying a decade of software & AI innovation from Cochin straight to GITEX Global Dubai 2026! 🌍⚡',
    fbLead: 'From Cochin to Dubai — Infinio Technology Solutions takes Indian tech innovation to the global stage at GITEX 2026!',
    xLead: 'COK → DXB. Taking Infinio’s custom software, AI automation & corporate training to the world stage at #GITEXGlobal2026.',
    tags: ['#GlobalDelivery', '#CochinToDubai', '#TechInnovation'],
  },
  {
    num: 2, pillar: 'Global Presence', photoId: 'v02', theme: 'luminous-pr',
    headline: 'Among Global Nations.',
    subtitle: 'Standing proud at GITEX Dubai 2026',
    liLead: 'Walking down the illuminated avenue of international flags in Dubai — a proud moment representing Indian software engineering, AI automation, and enterprise training alongside innovators from 120+ countries.',
    igLead: 'Under the flags of the world in Dubai. 🌍✨ Proudly representing Infinio Technology Solutions at GITEX Global 2026.',
    fbLead: 'Standing among 120+ nations in Dubai for GITEX Global 2026 — proud moments for Team Infinio!',
    xLead: '120+ nations gathered in Dubai for #GITEXGlobal2026. Proud to represent Infinio on the global stage.',
    tags: ['#GlobalStage', '#Dubai', '#DigitalTransformation'],
  },
  {
    num: 3, pillar: 'Leadership Duo', photoId: 'v03', theme: 'editorial-split',
    headline: 'Leadership in Sync.',
    subtitle: 'Charting Infinio’s 2027 global roadmap',
    liLead: 'Evening reflections along the Downtown Dubai skyline after a packed day at GITEX Global 2026 — aligning our leadership vision around enterprise AI automation, scalable products, and international partnerships.',
    igLead: 'Downtown Dubai nights & bold 2027 plans. ✨🚀 Infinio leadership charting what’s next.',
    fbLead: 'Reflecting on an inspiring week at GITEX Global 2026 against the iconic Downtown Dubai skyline!',
    xLead: 'Downtown Dubai nights after a landmark #GITEXGlobal2026. Aligning Infinio’s 2027 vision.',
    tags: ['#Leadership', '#DowntownDubai', '#2027Vision'],
  },
  {
    num: 4, pillar: 'Dubai Inspiration', photoId: 'v04', theme: 'press-minimal',
    headline: 'Where Ambition Rises.',
    subtitle: 'Inspired by Dubai’s relentless innovation',
    liLead: 'Dubai’s skyline is a living testament to bold execution. At Infinio Technology Solutions, we bring that same relentless ambition to every custom web platform, mobile app, and AI workflow we build.',
    igLead: 'Where bold vision meets world-class execution. ✨ Dubai nights during GITEX Global 2026.',
    fbLead: 'The breathtaking energy of Downtown Dubai — fueling fresh inspiration for our 2027 technology roadmap!',
    xLead: 'Dubai reminds you what bold execution looks like. Bringing that exact energy to every Infinio client in 2027.',
    tags: ['#DubaiSkyline', '#Ambition', '#Innovation'],
  },
  {
    num: 5, pillar: 'Executive Reflection', photoId: 'v05', theme: 'gallery-white',
    headline: 'Momentum in Motion.',
    subtitle: 'Carrying GITEX energy into 2027',
    liLead: 'Taking a moment by the Dubai Fountain to reflect on the partnerships, AI breakthroughs, and enterprise opportunities sparked during GITEX Global 2026.',
    igLead: 'Momentum in motion. ✨ From the Dubai Fountain to the future of intelligent software.',
    fbLead: 'Grateful for an unforgettable week of innovation and global connections in Dubai!',
    xLead: 'Momentum in motion from #Dubai. Ready to turn #GITEX2026 insights into 2027 client wins.',
    tags: ['#DubaiFountain', '#Momentum', '#TechLeadership'],
  },
  {
    num: 6, pillar: 'Design & Craft', photoId: 'v06', theme: 'luminous-pr',
    headline: 'Illuminating What’s Next.',
    subtitle: 'Modern software crafted with clarity',
    liLead: 'Great digital experiences feel luminous, intuitive, and effortless. Whether building custom apps, DAOZ360, Infinitask, or Infinio LMS, we engineer technology that lights the path forward.',
    igLead: 'Walking into a brighter digital future. ✨💡 Custom software & AI automation by Infinio.',
    fbLead: 'Illuminating the path to 2027 with smarter software, AI automation, and corporate training!',
    xLead: 'Illuminating what’s next for enterprise software & AI in 2027.',
    tags: ['#FutureTech', '#ProductCraft', '#InfinioLMS'],
  },
  {
    num: 7, pillar: 'Sky-High Standards', photoId: 'v07', theme: 'press-minimal',
    headline: 'Built to Reach Higher.',
    subtitle: 'Enterprise software engineered without limits',
    liLead: 'Looking up at the Burj Khalifa — a global icon of engineering without limits. At Infinio, we hold every software architecture, AI automation pipeline, and training cohort to the same sky-high standard.',
    igLead: 'Aim higher. Build bolder. ✨🏙️ Engineering without limits at Infinio Technology Solutions.',
    fbLead: 'Sky-high engineering standards inspired by Dubai’s iconic Burj Khalifa!',
    xLead: 'Engineering without limits. Sky-high standards for custom software & enterprise AI.',
    tags: ['#BurjKhalifa', '#EngineeringExcellence', '#ScaleUp'],
  },
  {
    num: 8, pillar: 'Future Cities', photoId: 'v08', theme: 'gallery-white',
    headline: 'Designed for Tomorrow.',
    subtitle: 'Digital infrastructure for modern businesses',
    liLead: 'Cities built for tomorrow run on intelligent software today. Infinio partners with forward-thinking organisations to modernise legacy systems, automate workflows with AI, and accelerate digital growth.',
    igLead: 'Built for tomorrow. ✨ Modern digital ecosystems engineered by Infinio.',
    fbLead: 'Modernising businesses for the 2027 digital economy — discover Infinio Technology Solutions.',
    xLead: 'Forward-thinking organisations run on intelligent software. Modernise for 2027 with Infinio.',
    tags: ['#SmartBusiness', '#CloudEngineering', '#DigitalGrowth'],
  },
  {
    num: 9, pillar: 'Executive Brand', photoId: 'v09', theme: 'editorial-split',
    headline: 'Vision Meets Execution.',
    subtitle: 'Infinio leadership in Dubai for GITEX 2026',
    liLead: 'Standing beneath the Burj Khalifa during GITEX Global 2026 — proud of how far Infinio Technology Solutions has come since 2016: 300+ projects delivered, 100+ organisations served, and 10,000+ trained.',
    igLead: 'Vision meets execution under the Dubai sky. ✨🚀 10 years of building what matters.',
    fbLead: 'Proud moments in Dubai celebrating a decade of software, AI, and training excellence at Infinio!',
    xLead: 'Vision meets execution. 300+ projects, 100+ organisations, 10,000+ trained since 2016.',
    tags: ['#BurjKhalifa', '#InfinioLeadership', '#Milestone'],
  },
  {
    num: 10, pillar: 'Team & Culture', photoId: 'v10', theme: 'gallery-white',
    headline: 'The Team Behind Infinio.',
    subtitle: 'United in Dubai for GITEX Global 2026',
    liLead: 'Great technology is always built by great people. Team Infinio together in Dubai during GITEX Global 2026 — energized, aligned, and ready to deliver breakthrough software and AI solutions in 2027.',
    igLead: 'The people behind the technology! 🤝✨ Team Infinio together in Dubai for GITEX 2026.',
    fbLead: 'Meet the team driving innovation at Infinio Technology Solutions — captured together in Dubai!',
    xLead: 'Great software starts with a great team. Team Infinio together in Dubai for #GITEXGlobal2026.',
    tags: ['#TeamInfinio', '#CompanyCulture', '#PeopleFirst'],
  },
  {
    num: 11, pillar: 'Team Collaboration', photoId: 'v11', theme: 'editorial-split',
    headline: 'Stronger Together.',
    subtitle: 'Collaboration that powers 300+ projects',
    liLead: 'Between summit sessions and client meetings across Dubai, our team took a moment to celebrate the collaborative spirit that has powered 300+ successful software and training engagements.',
    igLead: 'Stronger together in Dubai! 🚀✨ Collaboration is the heart of everything we build at Infinio.',
    fbLead: 'Team Infinio on the move in Dubai — bringing fresh global perspectives back to every client project!',
    xLead: 'Stronger together. The collaborative team behind 300+ delivered software & AI projects.',
    tags: ['#Teamwork', '#Infinio', '#TechTeam'],
  },
  {
    num: 12, pillar: 'Global Outlook', photoId: 'v12', theme: 'gallery-white',
    headline: 'Fresh Global Horizon.',
    subtitle: 'Expanding Infinio’s international footprint',
    liLead: 'Looking out across Dubai’s waterfront with a clear horizon for 2027 — expanding Infinio’s footprint across custom software engineering, AI workflow automation, and corporate upskilling.',
    igLead: 'Clear skies and bold horizons for 2027. 🌊✨ Expanding global partnerships from Dubai.',
    fbLead: 'New horizons ahead! Infinio Technology Solutions is expanding global software & AI partnerships for 2027.',
    xLead: 'Clear horizons for 2027. Expanding Infinio’s global software, AI & corporate training footprint.',
    tags: ['#GlobalGrowth', '#DubaiMarina', '#EnterpriseTech'],
  },
  {
    num: 13, pillar: 'Ecosystem Spotlight', photoId: 'v13', theme: 'editorial-split',
    headline: 'Evolving Enterprise Tech.',
    subtitle: 'Exploring next-gen showcases at GITEX 2026',
    liLead: 'Exploring cutting-edge enterprise transformation pavilions across GITEX Global 2026 — bringing proven modern architectures and practical AI playbooks directly to Infinio’s clients.',
    igLead: 'Always evolving. Always learning. ⚡ Exploring enterprise showcases on the GITEX Global 2026 floor.',
    fbLead: 'Discovering the latest enterprise tech innovations at GITEX Global 2026 in Dubai!',
    xLead: 'Always evolving. Bringing the sharpest enterprise tech insights from #GITEX2026 straight to our clients.',
    tags: ['#EnterpriseTech', '#TechEvolution', '#GITEXFloor'],
  },
  {
    num: 14, pillar: 'GITEX Main Stage', photoId: 'v14', theme: 'press-minimal',
    headline: 'Front Row to the Future.',
    subtitle: 'Live at GITEX Global Dubai 2026',
    liLead: 'Front row at GITEX Global Dubai 2026 alongside global tech titans Intel, Microsoft, Huawei, AWS, and Snowflake — staying ahead of the curve so our clients always build with tomorrow’s tools today.',
    igLead: 'Front row to the future of tech! ⚡🌍 Live from the GITEX Global Dubai 2026 main hall.',
    fbLead: 'Front-row seats to global innovation at GITEX Global Dubai 2026!',
    xLead: 'Front row to the future at #GITEXGlobal2026 Dubai. Bringing tomorrow’s enterprise tech to our clients today.',
    tags: ['#FrontRowTech', '#EnterpriseAI', '#DubaiEvents'],
  },
  {
    num: 15, pillar: 'Summit Energy', photoId: 'v15', theme: 'luminous-pr',
    headline: 'Inside the Innovation Hub.',
    subtitle: 'Where ideas become enterprise software',
    liLead: 'The atmosphere inside The GITEX Summit lounge — where founders, architects, and AI leaders traded real-world playbooks on scaling intelligent automation across teams.',
    igLead: 'Neon lights, big ideas, unstoppable energy inside The GITEX Summit hall! ⚡✨',
    fbLead: 'Inside the vibrant GITEX Summit hall in Dubai — soaking in the future of AI and software!',
    xLead: 'Inside the innovation hub at #TheGITEXSummit 2026. Turning global ideas into shipped software.',
    tags: ['#GITEXSummit', '#InnovationHub', '#AIWorkflows'],
  },
  {
    num: 16, pillar: 'Tech Innovation', photoId: 'v16', theme: 'press-minimal',
    headline: 'Reimagining What’s Possible.',
    subtitle: 'Main-stage breakthroughs at GITEX 2026',
    liLead: 'From nostalgic hardware milestones to next-generation autonomous AI — GITEX Global 2026 celebrated how far technology has evolved and how fast 2027 will move. Ready to evolve with us?',
    igLead: 'From retro tech roots to AI-powered futures. 🚀✨ Main-stage moments from The GITEX Summit 2026.',
    fbLead: 'Celebrating the rapid evolution of technology on the main stage of The GITEX Summit 2026!',
    xLead: 'Reimagining what’s possible on the main stage of #TheGITEXSummit 2026. Build what’s next with Infinio.',
    tags: ['#TechEvolution', '#FutureOfTech', '#BuildWithInfinio'],
  },
];

// Additional 33 curated single PR posters from Google Photos album (vault_17..vault_49)
const EXTRA_SINGLE_SPECS: [number, string, string, PosterTheme, string, string][] = [
  [17, 'Global Journey', 'v17', 'editorial-split', 'En Route to Innovation.', 'Infinio leadership flying to GITEX Dubai 2026'],
  [18, 'Dubai Nights', 'v18', 'press-minimal', 'City of the Future.', 'Evening perspectives from Downtown Dubai'],
  [19, 'Golden Reflections', 'v19', 'press-minimal', 'Clarity Meets Vision.', 'Inspired by Dubai’s iconic architectural skyline'],
  [20, 'Executive Presence', 'v20', 'gallery-white', 'Leading With Purpose.', 'Infinio leadership on the ground in Dubai'],
  [21, 'Dubai Showcase', 'v21', 'luminous-pr', 'Where Bold Ideas Flow.', 'Celebrating a landmark week at GITEX 2026'],
  [22, 'Executive Night', 'v22', 'editorial-split', 'Standing Tall for 2027.', 'Infinio leadership beneath the Dubai skyline'],
  [23, 'Forward Path', 'v23', 'luminous-pr', 'Walking Into Tomorrow.', 'Guiding enterprises through AI transformation'],
  [24, 'Infinio Blue', 'v24', 'press-minimal', 'Electric Ambition.', 'Reaching new heights in software & AI'],
  [25, 'Urban Scale', 'v25', 'gallery-white', 'Scale Without Limits.', 'Enterprise web, mobile & cloud engineering'],
  [26, 'Modern Spaces', 'v26', 'press-minimal', 'Built for Modern Teams.', 'DAOZ360 • Infinitask • Infinio LMS'],
  [27, 'Digital Experience', 'v27', 'luminous-pr', 'Immersive Digital Craft.', 'Designing products users love every day'],
  [28, 'Night Energy', 'v28', 'press-minimal', 'Always Moving Forward.', 'Performance-driven digital growth for 2027'],
  [29, 'Engineering Peak', 'v29', 'editorial-split', 'Precision at Every Level.', '300+ projects delivered with zero compromise'],
  [30, 'Dubai Gardens', 'v30', 'gallery-white', 'Grounded Vision.', 'Sustainable, scalable enterprise technology'],
  [31, 'Team Night', 'v31', 'editorial-split', 'One Team. One Mission.', 'Infinio leadership united in Dubai'],
  [32, 'Smart Geometry', 'v32', 'gallery-white', 'Clean Architecture.', 'Structured systems built for long-term ROI'],
  [33, 'Team Sunlight', 'v33', 'gallery-white', 'Bright Minds. Bold Goals.', 'Team Infinio exploring Dubai during GITEX'],
  [34, 'Modern Culture', 'v34', 'editorial-split', 'People Power Innovation.', '10,000+ professionals trained since 2016'],
  [35, 'Creek Horizon', 'v35', 'gallery-white', 'New Frontiers Ahead.', 'Expanding Infinio’s global enterprise reach'],
  [36, 'Minimalist Craft', 'v36', 'gallery-white', 'Simplicity Scales Best.', 'Clean UX & intelligent workflow automation'],
  [37, 'Dubai Creek', 'v37', 'editorial-split', 'Bridging Vision & Code.', 'Custom software tailored to your business'],
  [38, 'Always Connected', 'v38', 'editorial-split', 'Client-First. Always.', 'Staying connected with teams worldwide from Dubai'],
  [39, 'Heritage & Future', 'v39', 'press-minimal', 'Tradition Meets Tech.', 'Where timeless trust meets modern AI'],
  [40, 'Creative Spaces', 'v40', 'luminous-pr', 'Curated Digital Worlds.', 'Thoughtful software design by Infinio'],
  [41, 'Iconic Future', 'v41', 'gallery-white', 'Shaping Tomorrow’s Skyline.', 'Future-ready software & AI for 2027'],
  [42, 'Summit Spotlight', 'v42', 'press-minimal', 'The GITEX Summit 2026.', 'Infinio in the room with global tech leaders'],
  [43, 'Global Energy', 'v43', 'luminous-pr', '6,000+ Innovators Strong.', 'Live energy from the GITEX Summit floor'],
  [44, 'GITEX Official', 'v44', 'editorial-split', 'Proudly at GITEX 2026.', 'Infinio Technology Solutions in Dubai'],
  [45, 'Summit Arena', 'v45', 'press-minimal', 'Inside Global Innovation.', 'Bringing Dubai’s biggest AI insights home'],
  [46, 'Main Stage', 'v46', 'luminous-pr', 'Through a New Lens.', 'The Global Reset 2027 — powered by AI'],
  [47, 'Executive Lounge', 'v47', 'editorial-split', 'Strategic Partnerships.', 'Executive dialogues at GITEX Global 2026'],
  [48, 'Live at GITEX', 'v48', 'press-minimal', 'In the Heart of AI.', 'Connecting software, automation & training'],
  [49, 'Laser Spotlight', 'v49', 'luminous-pr', 'Energised for 2027.', 'Ready to accelerate your digital roadmap'],
];

const EXTRA_REPO_POSTS: ScheduledPost[] = EXTRA_SINGLE_SPECS.map(
  ([num, pillar, photoId, theme, headline, subtitle]) =>
    makeRepoPost({
      num,
      pillar,
      photoId,
      theme,
      headline,
      subtitle,
      liLead: `${headline} ${subtitle}. Captured during Infinio Technology Solutions’ participation at GITEX Global 2026 in Dubai — where we connected with global innovators to bring practical AI automation, custom software, and corporate training to ambitious businesses.`,
      igLead: `${headline} ✨\n${subtitle} — Infinio Technology Solutions at GITEX Global 2026, Dubai.`,
      fbLead: `${headline} — ${subtitle}. Highlights from Infinio Technology Solutions in Dubai for GITEX Global 2026!`,
      xLead: `${headline} ${subtitle} — Infinio Technology Solutions at #GITEXGlobal2026.`,
      tags: ['#DubaiTech', '#EnterpriseAI', '#CustomSoftware'],
    })
);

interface CollageSeed {
  num: number;
  layout: 'collage-2' | 'collage-3' | 'collage-4';
  photoIds: string[];
  theme: PosterTheme;
  pillar: string;
  headline: string;
  subtitle: string;
  lead: string;
}

const COLLAGE_SEEDS: CollageSeed[] = [
  {
    num: 1, layout: 'collage-4', photoIds: ['v14', 'v42', 'v45', 'v16'],
    theme: 'luminous-pr', pillar: '4-Photo Collage',
    headline: 'The GITEX Summit Highlights.',
    subtitle: '4 unforgettable moments from Dubai’s biggest AI stage',
    lead: 'Four unforgettable frames from The GITEX Summit 2026 in Dubai — where Infinio Technology Solutions joined global tech leaders exploring The Global Reset 2027.',
  },
  {
    num: 2, layout: 'collage-3', photoIds: ['v03', 'v09', 'v44'],
    theme: 'gallery-white', pillar: '3-Photo Collage',
    headline: 'Infinio Leadership in Dubai.',
    subtitle: 'Representing intelligent software & AI on the global stage',
    lead: 'From The GITEX Summit stage to Downtown Dubai — Infinio Technology Solutions leadership representing 10 years of custom software, AI automation & corporate training.',
  },
  {
    num: 3, layout: 'collage-4', photoIds: ['v10', 'v11', 'v31', 'v33'],
    theme: 'gallery-white', pillar: '4-Photo Collage',
    headline: 'Team Infinio in Dubai.',
    subtitle: 'The people behind 300+ delivered projects',
    lead: 'Great software is built by great teams. Moments with Team Infinio together in Dubai during GITEX Global 2026 — energized and aligned for 2027.',
  },
  {
    num: 4, layout: 'collage-4', photoIds: ['v04', 'v07', 'v24', 'v26'],
    theme: 'press-minimal', pillar: '4-Photo Collage',
    headline: 'Dubai Nights & Ambition.',
    subtitle: 'Sky-high engineering standards inspired by Dubai',
    lead: 'Dubai’s illuminated skyline reflects everything we stand for at Infinio Technology Solutions: bold ambition, clean architecture, and flawless execution.',
  },
  {
    num: 5, layout: 'collage-3', photoIds: ['v01', 'v17', 'v02'],
    theme: 'luminous-pr', pillar: '3-Photo Collage',
    headline: 'From Cochin to Dubai.',
    subtitle: 'Local engineering roots. Global enterprise delivery.',
    lead: 'COK → DXB. Carrying Infinio’s engineering and corporate training excellence from Cochin straight to GITEX Global 2026 alongside 120+ nations.',
  },
  {
    num: 6, layout: 'collage-4', photoIds: ['v15', 'v43', 'v46', 'v48'],
    theme: 'luminous-pr', pillar: '4-Photo Collage',
    headline: 'Inside The GITEX Arena.',
    subtitle: 'Energy, scale & global intelligence at DWTC',
    lead: 'Inside the electric atmosphere of The GITEX Summit arena — capturing the global AI & enterprise momentum we’re bringing back to our clients.',
  },
  {
    num: 7, layout: 'collage-4', photoIds: ['p15', 'p23', 'p30', 'p18'],
    theme: 'gallery-white', pillar: '4-Photo Collage',
    headline: 'Future Mobility & Robotics.',
    subtitle: 'Air taxis, humanoid AI & connected tech at GITEX 2026',
    lead: 'From electric air taxis and eVTOL aviation to humanoid AI robots — GITEX Global 2026 showcased tomorrow’s breakthroughs live on the exhibition floor.',
  },
  {
    num: 8, layout: 'collage-4', photoIds: ['p08', 'p21', 'p20', 'v13'],
    theme: 'press-minimal', pillar: '4-Photo Collage',
    headline: 'AI Everything & Cloud.',
    subtitle: 'Practical enterprise AI automation by Infinio',
    lead: 'GITEX × AI Everything, G42, Oracle, and global cloud ecosystems — inspiring how Infinio engineers practical AI workflow automation and custom software.',
  },
  {
    num: 9, layout: 'collage-3', photoIds: ['v12', 'v35', 'v37'],
    theme: 'gallery-white', pillar: '3-Photo Collage',
    headline: 'Global Horizons for 2027.',
    subtitle: 'Expanding partnerships across Dubai & beyond',
    lead: 'Clear horizons along Dubai’s waterfront as Infinio Technology Solutions expands international partnerships in software development, AI automation & corporate training.',
  },
  {
    num: 10, layout: 'collage-2', photoIds: ['v06', 'v23'],
    theme: 'luminous-pr', pillar: '2-Photo Collage',
    headline: 'Illuminating What’s Next.',
    subtitle: 'Intuitive digital transformation for modern teams',
    lead: 'Lighting the path into 2027 — turning complex workflows into clean, automated digital experiences with Infinio.',
  },
  {
    num: 11, layout: 'collage-3', photoIds: ['p12', 'p14', 'v47'],
    theme: 'gallery-white', pillar: '3-Photo Collage',
    headline: 'Global Alliances at GITEX.',
    subtitle: 'Meaningful conversations with international leaders',
    lead: 'Partnerships built face-to-face on the global stage — connecting with founders, tech leaders, and international pavilions at GITEX Global 2026.',
  },
  {
    num: 12, layout: 'collage-4', photoIds: ['v08', 'v32', 'v41', 'v25'],
    theme: 'press-minimal', pillar: '4-Photo Collage',
    headline: 'Architecture of Tomorrow.',
    subtitle: 'Scalable digital foundations built by Infinio',
    lead: 'Iconic structures require resilient foundations — just like enterprise web apps, mobile platforms, DAOZ360, Infinitask, and Infinio LMS.',
  },
];

export const COLLAGE_POSTS: ScheduledPost[] = COLLAGE_SEEDS.map((c) => ({
  id: `collage-${String(c.num).padStart(2, '0')}`,
  week: 0,
  dayNumber: 0,
  slot: 'REPO',
  slotTimeLabel: 'Unscheduled Collage',
  dateISO: 'UNSCHEDULED',
  dateDisplay: `Collage #${String(c.num).padStart(2, '0')}`,
  weekday: 'Collage',
  pillar: c.pillar,
  photoId: c.photoIds[0],
  defaultTheme: c.theme,
  defaultCollageLayout: c.layout,
  defaultCollagePhotoIds: c.photoIds,
  poster: {
    headline: c.headline,
    subtitle: c.subtitle,
    eventTag: 'GITEX GLOBAL 2026 • DUBAI',
    website: 'infinioai.com',
  },
  platforms: {
    linkedin: {
      bestTime: 'Flexible — Assign Date Later',
      caption: `${c.lead}\n\nDiscover Custom Software, AI Workflow Automation & Corporate AI Training at https://infinioai.com/`,
      hashtags: ['#GITEXGlobal2026', '#Infinio', '#DubaiTech', '#EnterpriseAI'],
    },
    instagram: {
      bestTime: 'Flexible — Assign Date Later',
      caption: `${c.headline} ✨\n${c.lead}\n\n👉 infinioai.com`,
      hashtags: ['#GITEX2026', '#InfinioAI', '#Dubai', '#TechInnovation'],
    },
    facebook: {
      bestTime: 'Flexible — Assign Date Later',
      caption: `${c.lead}\n\nExplore our platforms & services at https://infinioai.com/`,
      hashtags: ['#InfinioTechnologySolutions', '#GITEXGlobal2026', '#Dubai'],
    },
    twitter: {
      bestTime: 'Flexible — Assign Date Later',
      caption: `${c.headline} ${c.subtitle} — Infinio at #GITEXGlobal2026 → https://infinioai.com/`,
      hashtags: ['#GITEX2026', '#InfinioAI', '#EnterpriseAI'],
    },
  },
}));

export const VAULT_POSTS: ScheduledPost[] = [
  ...COLLAGE_POSTS,
  ...REPO_SEEDS.map(makeRepoPost),
  ...EXTRA_REPO_POSTS,
];
export const ALL_POSTS: ScheduledPost[] = [...SCHEDULED_POSTS, ...VAULT_POSTS];
