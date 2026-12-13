import { SanctumError } from '../../shared/errors.ts';
import { mergeVideoIds, playlistIdFromInput, readSeriesPlaylists, type SeriesPlaylist } from '../../shared/sermonPlaylists.ts';
import { fetchPlaylistFeed } from './channel.ts';

export const MAX_SERIES_PLAYLISTS = 20;

/** Staff pasted playlist links → checked playlists with titles, keeping what we already knew. */
export async function resolveSeriesPlaylists(
  inputs: string[],
  stored: unknown,
  fetchImpl: typeof fetch = fetch,
): Promise<SeriesPlaylist[]> {
  const known = new Map(readSeriesPlaylists(stored).map((p) => [p.id, p]));
  const ids: string[] = [];
  for (const input of inputs.map((v) => v.trim()).filter(Boolean)) {
    const id = playlistIdFromInput(input);
    if (!id) throw new SanctumError('VALIDATION_ERROR', `Not a YouTube playlist link: ${input.slice(0, 80)}`, 400);
    if (!ids.includes(id)) ids.push(id);
  }
  if (ids.length > MAX_SERIES_PLAYLISTS) {
    throw new SanctumError('VALIDATION_ERROR', `Add up to ${MAX_SERIES_PLAYLISTS} playlists.`, 400);
  }
  const out: SeriesPlaylist[] = [];
  for (const id of ids) {
    const feed = await fetchPlaylistFeed(id, fetchImpl);
    const before = known.get(id);
    out.push({ id, title: feed.title, videoIds: mergeVideoIds(before?.videoIds ?? [], feed.entries.map((e) => e.videoId)) });
  }
  return out;
}

/** Scheduled refresh: pick up new videos and renamed playlists; a failing playlist keeps its last copy. */
export async function refreshSeriesPlaylists(stored: unknown, fetchImpl: typeof fetch = fetch): Promise<SeriesPlaylist[]> {
  const out: SeriesPlaylist[] = [];
  for (const playlist of readSeriesPlaylists(stored)) {
    try {
      const feed = await fetchPlaylistFeed(playlist.id, fetchImpl);
      out.push({ id: playlist.id, title: feed.title, videoIds: mergeVideoIds(playlist.videoIds, feed.entries.map((e) => e.videoId)) });
    } catch {
      out.push(playlist);
    }
  }
  return out;
}
