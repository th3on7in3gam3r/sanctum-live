/**
 * YouTube playlists as sermon series (Dec 12 2026).
 * The church groups its services into playlists on YouTube (Upper Room, Sunday Service,
 * testimonies…). The website shows those playlists as its series chips, in the same order,
 * and every message that sits in a playlist is labelled with that playlist's title.
 */
export type SeriesPlaylist = { id: string; title: string; videoIds: string[] };

const PLAYLIST_ID = /^(PL|OL|UU|FL)[A-Za-z0-9_-]{10,64}$/;

/** A playlist id from a link (…?list=PL…) or a bare id. Null when it isn't one. */
export function playlistIdFromInput(value: string): string | null {
  const raw = String(value || '').trim();
  if (!raw) return null;
  if (PLAYLIST_ID.test(raw)) return raw;
  try {
    const url = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    const host = url.hostname.replace(/^(www|m|music)\./, '');
    if (host !== 'youtube.com' && host !== 'youtu.be') return null;
    const list = url.searchParams.get('list') || '';
    return PLAYLIST_ID.test(list) ? list : null;
  } catch {
    return null;
  }
}

/** Reads the stored JSON safely. */
export function readSeriesPlaylists(value: unknown): SeriesPlaylist[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: SeriesPlaylist[] = [];
  for (const row of value) {
    if (!row || typeof row !== 'object') continue;
    const id = typeof (row as any).id === 'string' ? (row as any).id.trim() : '';
    const title = typeof (row as any).title === 'string' ? (row as any).title.trim() : '';
    if (!PLAYLIST_ID.test(id) || !title || seen.has(id)) continue;
    seen.add(id);
    const ids = Array.isArray((row as any).videoIds) ? (row as any).videoIds : [];
    out.push({ id, title, videoIds: [...new Set(ids.filter((v: unknown): v is string => typeof v === 'string' && v.length > 0))] as string[] });
  }
  return out;
}

/** YouTube feeds only list a playlist's newest videos, so membership is kept and added to. */
export function mergeVideoIds(existing: string[], fresh: string[]): string[] {
  return [...new Set([...fresh, ...existing])];
}

/**
 * Labels each message with the first playlist (in the church's order) it belongs to.
 * Messages in no playlist keep their own series name.
 */
export function applyPlaylistSeries<T extends { seriesName?: string | null }>(
  sermons: T[],
  playlists: Pick<SeriesPlaylist, 'title' | 'videoIds'>[],
  videoIdOf: (sermon: T) => string | null | undefined,
): T[] {
  if (!playlists.length) return sermons;
  const titleByVideo = new Map<string, string>();
  for (const playlist of playlists) {
    for (const videoId of playlist.videoIds) {
      if (!titleByVideo.has(videoId)) titleByVideo.set(videoId, playlist.title);
    }
  }
  return sermons.map((sermon) => {
    const videoId = videoIdOf(sermon);
    const title = videoId ? titleByVideo.get(videoId) : undefined;
    return title ? { ...sermon, seriesName: title } : sermon;
  });
}

/** Series chips: playlist titles that have at least one message, in playlist order. */
export function seriesChips(
  sermons: { seriesName?: string | null }[],
  playlists: Pick<SeriesPlaylist, 'title'>[],
): string[] {
  const used = new Set(sermons.map((s) => s.seriesName).filter((n): n is string => Boolean(n)));
  if (!playlists.length) return [...used];
  return [...new Set(playlists.map((p) => p.title))].filter((title) => used.has(title));
}

/**
 * Short button names from YouTube playlist titles (Dec 13 2026):
 * "PLCC Upper Room Prayers." → "Upper Room Prayers",
 * "PLCC Live Sunday Services." → "Sunday Services",
 * "Testimonies of Grace I Pastor Grace Love Hiire." → "Testimonies of Grace".
 */
export function shortSeriesTitle(title: string): string {
  const short = String(title || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\s+[|I•·–—-]\s+(Pastor|Ps\.?|Pst\.?|Apostle)\b.*$/i, '')
    .replace(/^PLCC\s+(Live\s+)?/i, '')
    .replace(/[.\s]+$/, '')
    .trim();
  return short || String(title || '').trim();
}
