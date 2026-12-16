export interface BioLinkItem {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
  variant: 'orange' | 'white';
  icon: 'play' | 'flame' | 'user' | 'zap';
}

export interface EpisodeItem {
  videoId: string;
  title: string;
  publishedLabel: string;
  url: string;
  thumbnailUrl: string;
  fallbackImage: string;
  summary: string;
}

export const PROFILE = {
  handle: '@coachedbyjackrivers',
  name: 'Jack Rivers',
  brand: 'Coached By Jack Rivers',
  headline: 'Train Hybrid. Get Lean.',
  bio: 'Private 1-1 coaching, free fat-loss tools, and the 10-Week Running & Gym Plan.',
  avatar: '/src/assets/images/jack_coach_avatar_1797359233486.jpg',
  youtubeChannelUrl: 'https://www.youtube.com/@coachedbyjackrivers',
  instagramUrl: 'https://www.instagram.com/coachedbyjackrivers/',
  bookCallUrl: 'https://calendly.com/jack-coachedbyjackrivers/free-blueprint-call',
  leadMagnetGuideUrl: 'https://10weekhybridplan.netlify.app/',
};

export const PRIMARY_LINKS: BioLinkItem[] = [
  {
    id: 'youtube',
    title: 'My YouTube Channel',
    href: 'https://www.youtube.com/@coachedbyjackrivers',
    variant: 'orange',
    icon: 'play',
  },
  {
    id: 'calculator',
    title: 'Get Lean For FREE',
    subtitle: 'Goal Weight Calculator & Rapid Fat Loss Blueprint',
    href: 'https://calculator.coachedbyjackrivers.com',
    variant: 'white',
    icon: 'flame',
  },
  {
    id: 'coaching',
    title: '1-1 Coaching',
    subtitle: 'More info about coaching',
    href: 'https://www.coachedbyjackrivers.com/coaching',
    variant: 'orange',
    icon: 'user',
  },
  {
    id: 'hybrid-plan',
    title: '10 Week Running & Gym Plan',
    subtitle: 'Smash your 5, 10 or half marathon PB whilst getting in SICK shape',
    href: 'https://cbjr10weekplan.netlify.app',
    variant: 'white',
    icon: 'zap',
  },
];

export const FALLBACK_EPISODES: EpisodeItem[] = [
  {
    videoId: 'YU0lEsI7x5I',
    title: 'How to ACTUALLY Do Body Recomposition',
    publishedLabel: 'Dec 9, 2026',
    url: 'https://www.youtube.com/watch?v=YU0lEsI7x5I',
    thumbnailUrl: '/api/youtube-thumbnail/YU0lEsI7x5I',
    fallbackImage: '/src/assets/images/yt_YU0lEsI7x5I.jpg',
    summary: 'How to structure calories, protein, and lifting progression to drop fat while building muscle.',
  },
  {
    videoId: 'JmL1b32Oevo',
    title: "Hybrid Training Won't Get You In Shape (the truth)",
    publishedLabel: 'Dec 2, 2026',
    url: 'https://www.youtube.com/watch?v=JmL1b32Oevo',
    thumbnailUrl: '/api/youtube-thumbnail/JmL1b32Oevo',
    fallbackImage: '/src/assets/images/yt_JmL1b32Oevo.jpg',
    summary: 'Why random 5Ks plus unstructured gym sessions stall results—and how to periodise 2 lifts + 2 runs.',
  },
  {
    videoId: 'VXGC1q_kxRM',
    title: 'Getting Lean Is Hard (until you do this)',
    publishedLabel: 'Nov 25, 2026',
    url: 'https://www.youtube.com/watch?v=VXGC1q_kxRM',
    thumbnailUrl: '/api/youtube-thumbnail/VXGC1q_kxRM',
    fallbackImage: '/src/assets/images/yt_VXGC1q_kxRM.jpg',
    summary: 'Practical daily adherence habits and target-setting that take the guesswork out of getting lean.',
  },
];
