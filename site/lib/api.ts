import { publicServiceTimeSchema } from './serviceTime';
import { z } from 'zod';
import {
  announcementSchema,
  eventSchema,
  pageBodySchema,
  sermonSchema,
} from '@shared/validations/cms.ts';
import { publishedSermonRows } from '@shared/sermons.ts';
import { PASTOR_MESSAGES, newestFirst, pastorSermons, uploadDayFromHtml } from '@shared/pastorMessages.ts';
import { kampalaDay, youtubeId } from '@shared/youtube.ts';
import { mergeCanaanEvents, type CanaanEventRow } from '@shared/canaanEvents.ts';
import { siteEnv } from './env';

const REVALIDATE_SECONDS = 300;

export const publicPageSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  body: pageBodySchema,
  heroImageUrl: z.string().nullable().optional(),
  isPublished: z.boolean(),
  sortOrder: z.number(),
});

export const publicAnnouncementSchema = announcementSchema.extend({
  id: z.string(),
});

export const publicEventSchema = eventSchema.extend({
  id: z.string(),
  prayerRoom: z.object({ slug: z.string(), name: z.string() }).nullable().optional(),
});

export const publicSermonSchema = sermonSchema.extend({
  id: z.string(),
});

export type PublicPage = z.infer<typeof publicPageSchema>;
export type PublicAnnouncement = z.infer<typeof publicAnnouncementSchema>;
export type PublicEvent = z.infer<typeof publicEventSchema>;
export type PublicSermon = z.infer<typeof publicSermonSchema>;

export type ContentTag = 'pages' | 'announcements' | 'events' | 'sermons' | 'leaders' | 'groups' | 'faqs' | 'albums' | 'videos';

function asIso(value: unknown) {
  if (typeof value === 'string') return value;
  if (value instanceof Date) return value.toISOString();
  return value;
}

function normalizeSermon(row: Record<string, unknown>) {
  const preached = asIso(row.preachedOn);
  return {
    ...row,
    preachedOn: typeof preached === 'string' ? preached.slice(0, 10) : preached,
    seriesName: row.seriesName ?? null,
    scripture: row.scripture ?? null,
    youtubeUrl: row.youtubeUrl ?? null,
    audioUrl: row.audioUrl ?? null,
    notes: row.notes ?? null,
  };
}

async function publicGet(path: string, tag: ContentTag): Promise<unknown> {
  const env = siteEnv();
  const url = `${env.apiUrl}/api/public/${env.orgSlug}${path}`;
  let response: Response | null = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      response = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS, tags: [tag] } });
      if (response.ok || response.status === 404 || response.status < 500) break;
    } catch {
      response = null;
    }
  }
  if (!response) {
    if (process.env.CI && !process.env.VERCEL) return null;
    throw new Error('Church content is unavailable.');
  }
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Church content is unavailable (${response.status}).`);
  }
  return response.json();
}

export async function listPages(): Promise<PublicPage[]> {
  const payload = await publicGet('/pages', 'pages');
  if (!payload) return [];
  return z.object({ pages: z.array(publicPageSchema) }).parse(payload).pages;
}

export async function getPage(slug: string): Promise<PublicPage | null> {
  const payload = await publicGet(`/pages/${encodeURIComponent(slug)}`, 'pages');
  if (!payload) return null;
  return z.object({ page: publicPageSchema }).parse(payload).page;
}

export async function listAnnouncements(): Promise<PublicAnnouncement[]> {
  const payload = await publicGet('/announcements', 'announcements');
  if (!payload) return [];
  const rows = z.object({ announcements: z.array(z.record(z.string(), z.unknown())) }).parse(payload).announcements;
  return rows.map((row) => publicAnnouncementSchema.parse({
    ...row,
    startsAt: asIso(row.startsAt),
    endsAt: row.endsAt == null || row.endsAt === '' ? null : asIso(row.endsAt),
  }));
}

// PLCC Canaan's Supabase. The publishable key is public by design; events are readable by anon (RLS).
const CANAAN_SUPABASE_URL = process.env.CANAAN_SUPABASE_URL || 'https://phrsewnxcezqsfzpxzqj.supabase.co';
const CANAAN_SUPABASE_KEY = process.env.CANAAN_SUPABASE_KEY || 'sb_publishable_V9Ku6qR6ruK_6gFIZb4vDA_iEWjDk5W';

async function canaanEventRows(): Promise<CanaanEventRow[]> {
  try {
    const select = 'id,name,date,time,end_time,starts_at,location,description,image_url,status';
    const response = await fetch(`${CANAAN_SUPABASE_URL}/rest/v1/events?select=${select}&status=eq.approved`, {
      headers: { apikey: CANAAN_SUPABASE_KEY },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: REVALIDATE_SECONDS, tags: ['events'] },
    });
    if (!response.ok) return [];
    const body = await response.json();
    return Array.isArray(body) ? body as CanaanEventRow[] : [];
  } catch {
    return [];
  }
}

export async function listEvents(): Promise<PublicEvent[]> {
  const [cms, canaan] = await Promise.all([listCmsEvents(), canaanEventRows()]);
  return mergeCanaanEvents(cms, canaan, new Date()).map((event) => publicEventSchema.parse(event));
}

async function listCmsEvents(): Promise<PublicEvent[]> {
  const payload = await publicGet('/events', 'events').catch(() => null);
  if (!payload) return [];
  const rows = z.object({ events: z.array(z.record(z.string(), z.unknown())) }).parse(payload).events;
  return rows.map((row) => publicEventSchema.parse({
    ...row,
    startsAt: asIso(row.startsAt),
    endsAt: asIso(row.endsAt),
    imageUrl: row.imageUrl ?? null,
    description: row.description ?? '',
    prayerRoom: row.prayerRoom ?? null,
  }));
}

export async function getEvent(id: string): Promise<PublicEvent | null> {
  const events = await listEvents();
  return events.find((event) => event.id === id) ?? null;
}

async function youtubeUploadDay(videoId: string): Promise<string | null> {
  try {
    const response = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: { 'user-agent': 'Mozilla/5.0', 'accept-language': 'en' },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 86400 },
    });
    return response.ok ? uploadDayFromHtml(await response.text()) : null;
  } catch {
    return null;
  }
}

export async function listSermons(): Promise<PublicSermon[]> {
  const payload = await publicGet('/sermons', 'sermons');
  const rows = payload
    ? z.object({ sermons: z.array(z.record(z.string(), z.unknown())) }).parse(payload).sermons
    : [];
  const cms = publishedSermonRows(rows).map((row) => publicSermonSchema.parse(normalizeSermon(row)));

  const existingVideoIds = rows.flatMap((row) => {
    const id = typeof row.youtubeVideoId === 'string' ? row.youtubeVideoId : youtubeId(typeof row.youtubeUrl === 'string' ? row.youtubeUrl : null);
    return id ? [id] : [];
  });
  const missing = PASTOR_MESSAGES.filter((m) => !m.preachedOn && !existingVideoIds.includes(m.videoId));
  const days = await Promise.all(missing.map(async (m) => [m.videoId, await youtubeUploadDay(m.videoId)] as const));
  const extra = pastorSermons({
    existingVideoIds,
    uploadDays: Object.fromEntries(days),
    today: kampalaDay(new Date().toISOString()),
  }).map((row) => publicSermonSchema.parse(row));

  return newestFirst([...cms, ...extra]);
}

export async function getSermon(id: string): Promise<PublicSermon | null> {
  const sermons = await listSermons();
  return sermons.find((sermon) => sermon.id === id) ?? null;
}

export const publicLiveRoomSchema = z.object({
  name: z.string(),
  slug: z.string(),
  kind: z.enum(['CORPORATE', 'HUDDLE']),
  groupName: z.string().nullable(),
  listenerCount: z.number(),
  status: z.enum(['LIVE', 'WAITING']),
});

export const publicLiveSchema = z.object({
  status: z.enum(['LIVE', 'NEXT']),
  name: z.string().nullable(),
  slug: z.string().nullable(),
  startsAt: z.string().nullable().optional(),
  rooms: z.array(publicLiveRoomSchema).default([]),
});

export type PublicLive = z.infer<typeof publicLiveSchema>;

export async function getLive(): Promise<PublicLive | null> {
  const env = siteEnv();
  try {
    const response = await fetch(`${env.apiUrl}/api/public/${env.orgSlug}/live`, {
      next: { revalidate: 15 },
    });
    if (!response.ok) return null;
    return publicLiveSchema.parse(await response.json());
  } catch {
    return null;
  }
}

/**
 * Is a prayer huddle live in an open Jordan room right now? (Public yes/no from
 * PLCC Canaan; no names or counts.) Lights the website's "Live now" dot.
 */
export type JordanRoom = { id: string; name: string; live: boolean };

async function fetchJordanLive(rooms: boolean): Promise<{ live: boolean; rooms: JordanRoom[] }> {
  const origin = (process.env.PLCC_API_ORIGIN || 'https://one.plccone.org').replace(/\/+$/, '');
  try {
    const response = await fetch(`${origin}/api/vault?resource=live-prayer${rooms ? '&rooms=1' : ''}`, {
      next: { revalidate: 20 },
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return { live: false, rooms: [] };
    const data = (await response.json()) as { live?: unknown; rooms?: unknown };
    const list = Array.isArray(data.rooms)
      ? data.rooms
          .filter((r): r is JordanRoom => Boolean(r && typeof r.id === 'string' && typeof r.name === 'string'))
          .map((r) => ({ id: r.id, name: r.name, live: r.live === true }))
      : [];
    return { live: data.live === true, rooms: list };
  } catch {
    return { live: false, rooms: [] };
  }
}

export async function getJordanLive(): Promise<boolean> {
  return (await fetchJordanLive(false)).live;
}

/** Open (everyone) Jordan rooms, live ones first. Empty when PLCC Canaan can't be reached. */
export async function listJordanRooms(): Promise<JordanRoom[]> {
  return (await fetchJordanLive(true)).rooms;
}

export const publicLeaderSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  photoUrl: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  sortOrder: z.number(),
});

export const publicGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  publicDescription: z.string().nullable().optional(),
  meetingTime: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  sortOrder: z.number(),
  huddle: z.object({
    name: z.string(),
    slug: z.string(),
    status: z.enum(['LIVE', 'WAITING', 'SCHEDULED']),
    nextStartsAt: z.string().nullable(),
  }).nullable().optional(),
});

export const publicFaqSchema = z.object({
  id: z.string(),
  question: z.string(),
  answer: z.string(),
  sortOrder: z.number(),
});

export type PublicLeader = z.infer<typeof publicLeaderSchema>;
export type PublicGroup = z.infer<typeof publicGroupSchema>;
export type PublicFaq = z.infer<typeof publicFaqSchema>;
export type { PublicServiceTime } from './serviceTime';

async function publicList<T>(path: string, key: string, tag: ContentTag, schema: z.ZodType<T>): Promise<T[]> {
  const payload = await publicGet(path, tag);
  if (!payload) return [];
  const rows = z.object({ [key]: z.array(schema) }).parse(payload)[key];
  return rows ?? [];
}

export function listLeaders() {
  return publicList('/leaders', 'leaders', 'leaders', publicLeaderSchema);
}

export function listPublicGroups() {
  return publicList('/groups', 'groups', 'groups', publicGroupSchema);
}

export function listFaqs() {
  return publicList('/faqs', 'faqs', 'faqs', publicFaqSchema);
}

export function listServiceTimes() {
  return publicList('/service-times', 'serviceTimes', 'pages', publicServiceTimeSchema);
}

const galleryPhotoSchema = z.object({
  id: z.string(),
  url: z.string(),
  alt: z.string(),
  width: z.number(),
  height: z.number(),
  blurDataUrl: z.string().nullable().optional(),
  caption: z.string().nullable().optional(),
});

export const publicAlbumCardSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  category: z.string(),
  date: z.string(),
  description: z.string().nullable().optional(),
  isFeatured: z.boolean(),
  photoCount: z.number(),
  videoCount: z.number(),
  cover: galleryPhotoSchema.nullable(),
  thumbs: z.array(galleryPhotoSchema),
  event: z.object({ id: z.string(), title: z.string() }).nullable().optional(),
  sermon: z.object({ id: z.string(), title: z.string() }).nullable().optional(),
});

const galleryVideoSchema = z.object({
  id: z.string(),
  provider: z.enum(['YOUTUBE', 'TIKTOK']),
  externalId: z.string(),
  title: z.string(),
  thumbnailUrl: z.string(),
  orientation: z.enum(['LANDSCAPE', 'VERTICAL']),
});

export type PublicAlbumCard = z.infer<typeof publicAlbumCardSchema>;
export type GalleryPhoto = z.infer<typeof galleryPhotoSchema>;
export type GalleryVideo = z.infer<typeof galleryVideoSchema>;

function asDateString(value: unknown) {
  if (typeof value === 'string') return value;
  if (value instanceof Date) return value.toISOString();
  return value;
}

export async function listPublicAlbums(query = '') {
  const payload = await publicGet(`/albums${query}`, 'albums');
  if (!payload || typeof payload !== 'object') return { albums: [] as PublicAlbumCard[], hasMore: false, moments: [] as Array<GalleryPhoto & { album?: { slug: string; title: string } }> };
  const body = payload as { albums?: unknown[]; hasMore?: boolean; moments?: unknown[] };
  const albums = z.array(publicAlbumCardSchema).parse((body.albums || []).map((row) => {
    const album = row as Record<string, unknown>;
    return { ...album, date: asDateString(album.date) };
  }));
  return { albums, hasMore: Boolean(body.hasMore), moments: (body.moments || []) as Array<GalleryPhoto & { album?: { slug: string; title: string } }> };
}

export async function getPublicAlbum(slug: string) {
  const payload = await publicGet(`/albums/${slug}`, 'albums');
  if (!payload || typeof payload !== 'object') return null;
  const album = (payload as { album?: Record<string, unknown> }).album;
  if (!album) return null;
  return {
    ...album,
    date: String(asDateString(album.date) || ''),
    photos: z.array(galleryPhotoSchema).parse(album.photos || []),
    videos: z.array(galleryVideoSchema).parse(album.videos || []),
    cover: album.cover ? galleryPhotoSchema.parse(album.cover) : null,
    event: album.event as { id: string; title: string } | null,
    sermon: album.sermon as { id: string; title: string } | null,
    title: String(album.title),
    description: typeof album.description === 'string' ? album.description : null,
  };
}

export async function listPublicVideos(page = 1) {
  const payload = await publicGet(`/videos?page=${page}`, 'videos');
  if (!payload || typeof payload !== 'object') return { videos: [] as GalleryVideo[], hasMore: false };
  const body = payload as { videos?: unknown[]; hasMore?: boolean };
  return { videos: z.array(galleryVideoSchema).parse(body.videos || []), hasMore: Boolean(body.hasMore) };
}

/**
 * Dec 9: PLCC ONE How To videos for the website's /how-to page. Read from the
 * same library church admins manage in PLCC ONE (the public sections only:
 * Getting Started and Account & Support). Empty when PLCC ONE can't be reached.
 */
export type HowToVideo = {
  id: string;
  title: string;
  description: string | null;
  videoUrl: string;
  episode: number | null;
  duration: string | null;
  /** ISO time it goes live; null = already live. */
  availableAt: string | null;
};

export async function listHowToVideos(): Promise<HowToVideo[]> {
  const origin = (process.env.PLCC_API_ORIGIN || 'https://one.plccone.org').replace(/\/+$/, '');
  try {
    const response = await fetch(`${origin}/api/vault?resource=howto-videos`, {
      next: { revalidate: 120 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return [];
    const data = (await response.json()) as { videos?: unknown };
    const rows = Array.isArray(data.videos) ? data.videos : [];
    return rows
      .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object' && typeof (r as any).id === 'string'))
      .map((r) => ({
        id: String(r.id),
        title: String(r.title || '').slice(0, 200),
        description: typeof r.description === 'string' && r.description.trim() ? r.description.trim().slice(0, 600) : null,
        videoUrl: typeof r.video_url === 'string' ? r.video_url : '',
        episode: typeof r.episode === 'number' ? r.episode : null,
        duration: typeof r.duration === 'string' && r.duration.trim() ? r.duration.trim().slice(0, 12) : null,
        availableAt: typeof r.available_at === 'string' ? r.available_at : null,
      }))
      .filter((v) => v.title)
      .sort((a, b) => (a.episode ?? 999) - (b.episode ?? 999));
  } catch {
    return [];
  }
}
