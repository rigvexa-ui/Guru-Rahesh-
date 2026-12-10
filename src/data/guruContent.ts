export const SOURCE_YOUTUBE = {
  id: 'bcjvRNoHfKM',
  shortUrl: 'https://youtube.com/shorts/bcjvRNoHfKM?si=YlBFdmeT0grkodzw',
  heroAutoplayEmbedUrl:
    'https://www.youtube.com/embed/bcjvRNoHfKM?autoplay=1&mute=1&loop=1&playlist=bcjvRNoHfKM&start=22&playsinline=1&rel=0&modestbranding=1&controls=0&enablejsapi=1',
  lightboxEmbedUrl:
    'https://www.youtube.com/embed/bcjvRNoHfKM?autoplay=1&loop=1&playlist=bcjvRNoHfKM&playsinline=1&rel=0&modestbranding=1&enablejsapi=1',
  embedUrl:
    'https://www.youtube.com/embed/bcjvRNoHfKM?loop=1&playlist=bcjvRNoHfKM&playsinline=1&rel=0&modestbranding=1',
};

// Exclusive high-resolution frames extracted directly from the attached YouTube Short (bcjvRNoHfKM)
export const SHORTS_FRAMES = {
  lotusRadiance: '/src/assets/images/shorts/maxresdefault.jpg',
  lotusAwakening: '/src/assets/images/shorts/maxres1.jpg',
  goldenHalo: '/src/assets/images/shorts/maxres2.jpg',
  villageBlessing: '/src/assets/images/shorts/maxres3.jpg',
  portraitLotus: '/src/assets/images/shorts/oar2.jpg',
};

export interface HeroSceneMarker {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  timestamp: string;
  startSeconds: number;
  image: string;
  quoteExcerpt: string;
}

export const HERO_SCENE_MARKERS: HeroSceneMarker[] = [
  {
    id: 'scene-blessing',
    index: '01',
    title: 'Guru Rahesh’s Blessing',
    subtitle: 'Short Blessing Scene · Nilavilakku Light',
    timestamp: '00:22',
    startSeconds: 22,
    image: SHORTS_FRAMES.villageBlessing,
    quoteExcerpt:
      'May the quiet flame of clarity bless your home, soften every burden, and open your inner sight.',
  },
  {
    id: 'scene-lotus',
    index: '02',
    title: 'The Golden Lotus of Clarity',
    subtitle: 'Short Opening · Dawn Palm Grove',
    timestamp: '00:00',
    startSeconds: 0,
    image: SHORTS_FRAMES.lotusAwakening,
    quoteExcerpt:
      'When awareness blooms in the palm of stillness, darkness dissolves on its own.',
  },
  {
    id: 'scene-halo',
    index: '03',
    title: 'Radiance Beyond the Veil',
    subtitle: 'Short Aura Sequence · Golden Halo',
    timestamp: '00:12',
    startSeconds: 12,
    image: SHORTS_FRAMES.goldenHalo,
    quoteExcerpt:
      'A Guru removes the veil of ignorance so you may see the living light again.',
  },
];

export interface WisdomQuote {
  id: string;
  number: string;
  text: string;
  context: string;
  discourse: string;
  vfxTone: 'amber' | 'dawn' | 'ember';
  backdrop: string;
}

export const GURU_QUOTES: WisdomQuote[] = [
  {
    id: 'q1',
    number: '01',
    text: 'A true Guru does not hand you new beliefs; he removes the veil of ignorance and restores your own sight.',
    context: 'Opening Teaching · The Allegory of Vision',
    discourse: 'Kerala Dawn Discourse',
    vfxTone: 'amber',
    backdrop: SHORTS_FRAMES.lotusRadiance,
  },
  {
    id: 'q2',
    number: '02',
    text: 'Carry the golden lotus of stillness in your open palm—wherever you walk, light will arrive before your footsteps.',
    context: 'Awakening Inner Light',
    discourse: 'Palm Grove Reflection',
    vfxTone: 'dawn',
    backdrop: SHORTS_FRAMES.goldenHalo,
  },
  {
    id: 'q3',
    number: '03',
    text: 'Do not ask which wall a person stands behind. Look with clear eyes until you recognize the same breath within us all.',
    context: 'Humanism Beyond Division',
    discourse: 'Village Nilavilakku Gathering',
    vfxTone: 'ember',
    backdrop: SHORTS_FRAMES.villageBlessing,
  },
  {
    id: 'q4',
    number: '04',
    text: 'The deepest blindness is not the absence of light in the eyes, but the refusal of the mind to release inherited anger.',
    context: 'Awakening Conscience',
    discourse: 'Mirror of Stillness',
    vfxTone: 'amber',
    backdrop: SHORTS_FRAMES.lotusAwakening,
  },
  {
    id: 'q5',
    number: '05',
    text: 'Knowledge gathered in memory fades in crisis. Only awareness tested in compassion becomes living wisdom.',
    context: 'Compassion in Action',
    discourse: 'Evening Lamp Satsang',
    vfxTone: 'dawn',
    backdrop: SHORTS_FRAMES.villageBlessing,
  },
  {
    id: 'q6',
    number: '06',
    text: 'Before you try to illuminate the world, sit quietly with your own inner flame until restlessness settles into grace.',
    context: 'Daily Contemplation',
    discourse: 'Dawn Meditation Transmission',
    vfxTone: 'ember',
    backdrop: SHORTS_FRAMES.lotusRadiance,
  },
];

export interface TeachingPillar {
  id: string;
  number: string;
  title: string;
  discipline: string;
  duration: string;
  summary: string;
  fullTeaching: string[];
  dailyPractice: string;
  image: string;
}

export const TEACHING_PILLARS: TeachingPillar[] = [
  {
    id: 'veil-of-blindness',
    number: '01',
    title: 'Seeing Beyond Collective Blindness',
    discipline: 'Discernment',
    duration: '18 min study',
    summary:
      'Recognizing how conditioned fear and dogma narrow perception, and cultivating the courage to witness reality clearly.',
    fullTeaching: [
      'Whenever we mistake inherited habit for living truth, we walk in darkness even at noon. Guru Rahesh teaches direct seeing—pausing before judgment and releasing borrowed hostility.',
      'Clarity begins the moment you dare to question what you were told to fear and meet each human being with open eyes.',
    ],
    dailyPractice:
      'Spend ten quiet minutes at dawn observing thoughts without labeling them; notice where reaction ends and clear sight begins.',
    image: SHORTS_FRAMES.lotusRadiance,
  },
  {
    id: 'golden-lotus',
    number: '02',
    title: 'The Blooming Lotus of Stillness',
    discipline: 'Dhyana & Presence',
    duration: '24 min study',
    summary:
      'Holding steady inner radiance amidst noise, just as a lotus opens untouched in morning mist.',
    fullTeaching: [
      'In the featured Short, light gathers effortlessly over an open hand. Nothing is grasped, yet everything is illuminated.',
      'Through rhythmic breath awareness and silent sitting, scattered urgency settles into an unshakable, luminous calm.',
    ],
    dailyPractice:
      'Sit upright with open palms resting gently on your knees for twelve slow breaths at sunrise, feeling warmth settle in the chest.',
    image: SHORTS_FRAMES.goldenHalo,
  },
  {
    id: 'village-compassion',
    number: '03',
    title: 'Compassion Beside the Lamp',
    discipline: 'Living Service',
    duration: '15 min study',
    summary:
      'Bringing contemplative grace out of solitude and into everyday village and family life beside the Nilavilakku flame.',
    fullTeaching: [
      'True realization is never aloof. As seen among the gathered elders and children in the Short, wisdom is verified by the gentleness it radiates toward neighbors.',
      'Practice listening wholly—without preparing a defense—during one difficult conversation each week.',
    ],
    dailyPractice:
      'Offer one quiet act of kindness each day without seeking recognition or praise.',
    image: SHORTS_FRAMES.villageBlessing,
  },
  {
    id: 'spatial-presence',
    number: '04',
    title: 'Sacred Architecture of Attention',
    discipline: 'VR & Sensory Stillness',
    duration: '20 min study',
    summary:
      'Entering intentional 360-degree meditative spaces that mirror the golden halo and temple lamp to anchor daily focus.',
    fullTeaching: [
      'Atmosphere shapes awareness. Whether walking beneath Kerala palms at sunrise or stepping into our 360-degree VR Sanctuary from anywhere on earth, sacred proportion quiets the mind.',
      'Train attention to notice light, breath, and silence as doorways back to the present moment.',
    ],
    dailyPractice:
      'Spend five minutes inside the 3D VR Sanctuary with harmonic resonance enabled before starting your day.',
    image: SHORTS_FRAMES.lotusAwakening,
  },
];

export interface FilmArchiveItem {
  id: string;
  title: string;
  format: string;
  duration: string;
  startSeconds: number;
  caption: string;
  thumbnail: string;
  sourceLabel: string;
  featured?: boolean;
}

export const FILM_ARCHIVE: FilmArchiveItem[] = [
  {
    id: 'attached-short-main',
    title: 'Guru Rahesh — Full Teaching Short (16:9 Cinema)',
    format: 'YouTube Short · Full Stream',
    duration: '00:58',
    startSeconds: 0,
    caption:
      'Complete playback of the attached Guru Rahesh YouTube Short featuring the golden lotus awakening, radiant halo, and village blessing.',
    thumbnail: SHORTS_FRAMES.lotusRadiance,
    sourceLabel: 'YouTube Short · bcjvRNoHfKM',
    featured: true,
  },
  {
    id: 'short-scene-1',
    title: 'Scene I — Golden Lotus Awakening',
    format: 'Short Frame · 00:00',
    duration: '00:14',
    startSeconds: 0,
    caption:
      'Opening moment from the Short as Guru Rahesh smiles beneath morning palms with the radiant lotus rising above his palm.',
    thumbnail: SHORTS_FRAMES.lotusAwakening,
    sourceLabel: 'Short Frame · bcjvRNoHfKM',
  },
  {
    id: 'short-scene-2',
    title: 'Scene II — Aura of Inner Light',
    format: 'Short Frame · 00:14',
    duration: '00:14',
    startSeconds: 14,
    caption:
      'Golden particles swirl between the lotus and halo in the central VFX sequence of the attached Short.',
    thumbnail: SHORTS_FRAMES.goldenHalo,
    sourceLabel: 'Short Frame · bcjvRNoHfKM',
  },
  {
    id: 'short-scene-3',
    title: 'Scene III — Blessing Beside the Nilavilakku',
    format: 'Short Frame · 00:28',
    duration: '00:18',
    startSeconds: 28,
    caption:
      'Guru Rahesh shares golden light before villagers and a lit Kerala brass lamp in the closing passage of the Short.',
    thumbnail: SHORTS_FRAMES.villageBlessing,
    sourceLabel: 'Short Frame · bcjvRNoHfKM',
  },
  {
    id: 'short-scene-4',
    title: 'Portrait Study — Radiant Lotus & Halo',
    format: 'Short Vertical Frame',
    duration: '00:58',
    startSeconds: 8,
    caption:
      'Original high-resolution portrait capture from the Short highlighting Guru Rahesh’s expression and golden aura.',
    thumbnail: SHORTS_FRAMES.portraitLotus,
    sourceLabel: 'Short Capture · bcjvRNoHfKM',
  },
];

export type ScheduleCategory = 'All' | 'Discourses' | 'Silence Retreats' | 'VR Satsangs';

export interface ScheduleSession {
  id: string;
  date: string;
  day: string;
  time: string;
  title: string;
  category: Exclude<ScheduleCategory, 'All'>;
  location: string;
  mode: 'In-Person & Livestream' | 'Residential Retreat' | '360° VR Sanctuary';
  seatsLeft: number;
  summary: string;
}

export const SCHEDULE_SESSIONS: ScheduleSession[] = [
  {
    id: 'sch-01',
    date: 'Dec 14, 2026',
    day: 'Monday',
    time: '06:00 – 07:30 IST',
    title: 'Dawn Discourse: Removing the Veil of Ignorance',
    category: 'Discourses',
    location: 'Malabar Palm Sanctuary, Kerala',
    mode: 'In-Person & Livestream',
    seatsLeft: 18,
    summary:
      'Opening commentary on inner sight and stillness drawn directly from the featured Short.',
  },
  {
    id: 'sch-02',
    date: 'Dec 17, 2026',
    day: 'Thursday',
    time: '19:30 – 20:45 IST',
    title: '360° VR Guided Meditation & Golden Lotus Focus',
    category: 'VR Satsangs',
    location: 'Global Virtual Sanctum',
    mode: '360° VR Sanctuary',
    seatsLeft: 64,
    summary:
      'Live spatial breathwork and golden light contemplation accessible on desktop, mobile, and VR headsets.',
  },
  {
    id: 'sch-03',
    date: 'Dec 21, 2026',
    day: 'Monday',
    time: '18:00 – 19:30 IST',
    title: 'Nilavilakku Evening Satsang: Compassion Over Division',
    category: 'Discourses',
    location: 'Kochi Heritage Courtyard, Kerala',
    mode: 'In-Person & Livestream',
    seatsLeft: 11,
    summary:
      'Candlelit Q&A with Guru Rahesh on meeting conflict with steadiness, clarity, and shared humanity.',
  },
  {
    id: 'sch-04',
    date: 'Dec 26 – 28, 2026',
    day: 'Sat – Mon',
    time: '05:30 – 20:00 IST',
    title: 'Three-Day Western Ghats Silence Immersion',
    category: 'Silence Retreats',
    location: 'Munnar Highland Sanctuary, Kerala',
    mode: 'Residential Retreat',
    seatsLeft: 7,
    summary:
      'Guided dawn walks in the mist, noble silence, temple lamp meditation, and evening wisdom dialogues.',
  },
  {
    id: 'sch-05',
    date: 'Jan 03, 2027',
    day: 'Sunday',
    time: '20:00 – 21:15 IST',
    title: 'New Year VR Sanctuary: Setting the Inner Compass',
    category: 'VR Satsangs',
    location: 'Global Virtual Sanctum',
    mode: '360° VR Sanctuary',
    seatsLeft: 82,
    summary:
      'Collective spatial meditation and spoken wisdom transmissions to begin the year with clarity.',
  },
  {
    id: 'sch-06',
    date: 'Jan 10 – 12, 2027',
    day: 'Sun – Tue',
    time: '06:00 – 19:30 IST',
    title: 'Living Wisdom: Stillness, Light & Everyday Grace',
    category: 'Silence Retreats',
    location: 'Thiruvananthapuram Pavilion, Kerala',
    mode: 'Residential Retreat',
    seatsLeft: 14,
    summary:
      'Exploring sacred sound, silent sitting, and compassionate community presence.',
  },
];

export const HERO_METRICS = [
  { value: '16:9', label: 'Live Teaching Short Cinema' },
  { value: '360°', label: 'Interactive VR Sanctuary' },
  { value: '120K+', label: 'Global Seekers Reached' },
  { value: 'Weekly', label: 'Live Kerala & VR Satsangs' },
];
