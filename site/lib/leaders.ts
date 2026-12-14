import type { PublicLeader } from '@/lib/api';
import { church } from '@/lib/church';

type Poster = { src: string; /** Tailwind aspect class matching the artwork, so nothing is cropped. */ aspect: string };

/**
 * Official leadership posters supplied by the church (name and title are part of the artwork).
 * These win over a photo uploaded in Canaan, so the site always shows the approved picture.
 * To let Canaan's photo show again for someone, remove their line here.
 * Keys are matched word by word against the leader's name; the key with the most matching words wins
 * (so "Grace Bagonza" beats "Grace" for Mrs Grace Bagonza).
 */
const officialPortraits: Record<string, Poster> = {
  Grace: { src: '/leader-grace-poster.jpg', aspect: 'aspect-[1199/1312]' },
  Kennedy: { src: '/leader-kennedy-apostle-poster-2.jpg', aspect: 'aspect-[1199/1312]' },
  Sandra: { src: '/leader-sandra-poster-2.jpg', aspect: 'aspect-[2/3]' },
  'Sydney Ndugga': { src: '/leader-sydney-poster.jpg', aspect: 'aspect-[2/3]' },
  'Grace Bagonza': { src: '/leader-grace-bagonza-poster.jpg', aspect: 'aspect-[2/3]' },
  'Derrick Bagonza': { src: '/leader-derrick-poster-2.jpg', aspect: 'aspect-[2/3]' },
  // Canaan's department list spells these "Andrew Lian" and "Mrs. Zaake Lillian", so both spellings match.
  'Andrew Liam': { src: '/leader-andrew-poster.jpg', aspect: 'aspect-[2/3]' },
  'Andrew Lian': { src: '/leader-andrew-poster.jpg', aspect: 'aspect-[2/3]' },
  Serumaga: { src: '/leader-lilian-poster.jpg', aspect: 'aspect-[2/3]' },
  Zake: { src: '/leader-lilian-poster.jpg', aspect: 'aspect-[2/3]' },
  Zaake: { src: '/leader-lilian-poster.jpg', aspect: 'aspect-[2/3]' },
  'Joy Namayanja': { src: '/leader-joy-namayanja-poster.webp', aspect: 'aspect-[2/3]' },
  'Faith Karungi': { src: '/leader-faith-karungi-poster.webp', aspect: 'aspect-[2/3]' },
  'Fiona Mukisa': { src: '/leader-fiona-mukisa-poster.webp', aspect: 'aspect-[2/3]' },
};

const bioFallbacks: Record<string, string> = {
  'Joy Namayanja': 'Supporting the day-to-day work of the church and helping its ministries stay organized.',
  'Faith Karungi': 'Leading the intercession team in prayer for the church, its families, and the wider community.',
  'Fiona Mukisa': 'Teaching our children the Word of God and helping them grow in faith every Sunday.',
  Grace:
    'A woman of deep faith and prayer, passionate about seeing lives transformed by the gospel of Christ.',
  Kennedy:
    'A devoted servant of God, committed to teaching the Word and leading the church in worship and mission.',
  Sandra:
    'Caring for the giving of God’s people with faithfulness and transparency.',
  'Sydney Ndugga':
    'Carrying the gospel into neighborhoods and nations, and walking with every new believer.',
  'Grace Bagonza':
    'Making everyone who walks through our doors feel welcomed and cared for.',
  'Derrick Bagonza':
    'Bringing every service and prayer gathering to members at home and around the world.',
  'Andrew Liam': 'Making sure every word, song and prayer is clearly heard and beautifully seen.',
  'Andrew Lian': 'Making sure every word, song and prayer is clearly heard and beautifully seen.',
  Serumaga: 'Supporting our pastors’ ministry and members around the world with care and order.',
  Zake: 'Supporting our pastors’ ministry and members around the world with care and order.',
  Zaake: 'Supporting our pastors’ ministry and members around the world with care and order.',
};

export type LeaderSocial = { kind: 'youtube' | 'tiktok' | 'whatsapp'; href: string; label: string };

const socialLinks: Record<string, LeaderSocial[]> = {
  Grace: [
    { kind: 'youtube', href: church.youtube, label: `YouTube ${church.youtubeLabel}` },
    { kind: 'tiktok', href: church.tiktok, label: `TikTok ${church.tiktokLabel}` },
  ],
  // Pastor Grace's links only; Mrs Grace Bagonza has none (most specific key wins).
  'Grace Bagonza': [],
  Kennedy: [
    { kind: 'youtube', href: church.youtube, label: `YouTube ${church.youtubeLabel}` },
    { kind: 'whatsapp', href: church.whatsapp, label: 'WhatsApp the church' },
  ],
};

/** Shown when Canaan has no entry for them yet (or the leaders list can't be reached). */
const builtInLeaders: PublicLeader[] = [
  { id: 'builtin-grace', name: 'Pastor Grace Hiire', role: 'Senior Pastor', photoUrl: null, bio: null, sortOrder: 1 },
  { id: 'builtin-kennedy', name: 'Apostle Kennedy Hiire', role: 'Apostle', photoUrl: null, bio: null, sortOrder: 2 },
  { id: 'builtin-sandra', name: 'Sandra Namuswe', role: 'Head of Finance', photoUrl: null, bio: null, sortOrder: 50 },
  { id: 'builtin-sydney', name: 'Sydney Ndugga', role: 'Head, Evangelism and Missions', photoUrl: null, bio: null, sortOrder: 51 },
  { id: 'builtin-grace-bagonza', name: 'Mrs Grace Bagonza', role: 'Head of Ushering and Protocol', photoUrl: null, bio: null, sortOrder: 52 },
  { id: 'builtin-derrick', name: 'Bagonza Derrick', role: 'Head of Media', photoUrl: null, bio: null, sortOrder: 53 },
  { id: 'builtin-andrew', name: 'Andrew Liam', role: 'Head of Sound and Lighting', photoUrl: null, bio: null, sortOrder: 54 },
  { id: 'builtin-lilian', name: 'Lilian Serumaga-Zake', role: 'Pastoral PA, International', photoUrl: null, bio: null, sortOrder: 55 },
  { id: 'builtin-joy', name: 'Joy Namayanja', role: 'Church Administration', photoUrl: null, bio: null, sortOrder: 56 },
  { id: 'builtin-faith', name: 'Faith Karungi', role: 'Head of Intercession', photoUrl: null, bio: null, sortOrder: 57 },
  { id: 'builtin-fiona', name: 'Fiona Mutale Mukisa', role: 'Sunday School Teacher', photoUrl: null, bio: null, sortOrder: 58 },
];

/** Which built-in leader each name belongs to (same word-by-word rule as the posters). */
const builtInKeys: Record<string, string> = {
  Grace: 'builtin-grace',
  Kennedy: 'builtin-kennedy',
  Sandra: 'builtin-sandra',
  'Sydney Ndugga': 'builtin-sydney',
  'Grace Bagonza': 'builtin-grace-bagonza',
  'Derrick Bagonza': 'builtin-derrick',
  'Andrew Liam': 'builtin-andrew',
  'Andrew Lian': 'builtin-andrew',
  Serumaga: 'builtin-lilian',
  Zake: 'builtin-lilian',
  Zaake: 'builtin-lilian',
  'Joy Namayanja': 'builtin-joy',
  'Faith Karungi': 'builtin-faith',
  'Fiona Mukisa': 'builtin-fiona',
};

/**
 * Correct titles the church has confirmed, applied over whatever Canaan has stored
 * (so the site is right even before Canaan's leader entry is updated).
 */
const titleCorrections: Record<string, { name: string; role: string; fixBio: [RegExp, string] }> = {
  Kennedy: { name: 'Apostle Kennedy Hiire', role: 'Apostle', fixBio: [/\bPastor Kennedy\b/g, 'Apostle Kennedy'] },
};

const words = (text: string) => text.toLowerCase().replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean);

/** Every word of the key must appear in the name (any order); the most specific matching key wins. */
function match<T>(name: string, table: Record<string, T>): T | undefined {
  const nameWords = new Set(words(name));
  let best: { size: number; value: T } | undefined;
  for (const [key, value] of Object.entries(table)) {
    const keyWords = words(key);
    if (keyWords.every((word) => nameWords.has(word)) && (!best || keyWords.length > best.size)) {
      best = { size: keyWords.length, value };
    }
  }
  return best?.value;
}

export function leaderPhotoUrl(leader: Pick<PublicLeader, 'name' | 'photoUrl'>) {
  return match(leader.name, officialPortraits)?.src || leader.photoUrl || null;
}

/** Aspect class for a leader's poster (falls back to the original poster shape). */
export function posterAspect(leader: Pick<PublicLeader, 'name'>) {
  return match(leader.name, officialPortraits)?.aspect || 'aspect-[1199/1312]';
}

/** True when the photo is a church poster that already shows the name and title. */
export function hasPoster(leader: Pick<PublicLeader, 'name'>) {
  return Boolean(match(leader.name, officialPortraits));
}

export function leaderBio(leader: Pick<PublicLeader, 'name' | 'bio'>) {
  return leader.bio || match(leader.name, bioFallbacks) || null;
}

export function leaderSocials(leader: Pick<PublicLeader, 'name'>) {
  return match(leader.name, socialLinks) || [];
}

function correctTitle(leader: PublicLeader): PublicLeader {
  const fix = match(leader.name, titleCorrections);
  if (!fix) return leader;
  return { ...leader, name: fix.name, role: fix.role, bio: leader.bio ? leader.bio.replace(fix.fixBio[0], fix.fixBio[1]) : leader.bio };
}

/** Canaan's list, plus any built-in leader it doesn't have yet (matched by first name). */
export function withBuiltInLeaders(cmsLeaders: PublicLeader[]) {
  const leaders = cmsLeaders.map(correctTitle);
  const present = new Set(leaders.map((leader) => match(leader.name, builtInKeys)).filter(Boolean));
  const missing = builtInLeaders.filter((fallback) => !present.has(fallback.id));
  return [...leaders, ...missing].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function isPastor(leader: Pick<PublicLeader, 'role' | 'name'>) {
  // \b keeps "Pastoral PA" in the team, not with the pastors.
  return /\bpastor\b|\bapostle\b/i.test(leader.role) || /^(Pastor|Apostle)\b/i.test(leader.name);
}
