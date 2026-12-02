import { hqThumbnail, kampalaDay, parseSermonTitle } from './youtube.ts';

/**
 * Pastor GraceLove Hiire's YouTube messages, shown on /sermons even when they are not in the
 * Sanctum database. The same list is in PLCC Canaan's Video Hub (`videos` table in Supabase).
 *
 * To add a message: add a line here and push. If the CMS already has a sermon with the same
 * YouTube video, the CMS row wins (so edits made in the dashboard are kept).
 */
export const PASTOR_MESSAGES: ReadonlyArray<{ videoId: string; title: string; seriesName: string; preachedOn?: string }> = [
  { videoId: 'oLfVZbQ1qho', title: 'Fire To Every Witch | Midnight Watch Prayers | Ps. Grace Love Hiire', seriesName: 'Midnight Watch Prayers', preachedOn: '2026-12-02' },
  { videoId: '5PRJ6ETOF-c', title: 'Blotting Out Every Evil Ordinance | Colossians 2:14 | Midnight Watch Prayers | Ps. Grace Love Hiire', seriesName: 'Midnight Watch Prayers', preachedOn: '2026-12-01' },
  { videoId: 'Tx3kWFwmxjU', title: 'Suffer Not A Witch To Live | Midnight Watch Prayer | Exodus 22:18 | Ps. Grace Love Hiire', seriesName: 'Midnight Watch Prayers', preachedOn: '2026-11-30' },
  { videoId: 'Sv0UklIhKXg', title: 'Arise And Contend Oh, Lord! | Midnight Warfare | Monday 9th November 2026', seriesName: 'Midnight Warfare', preachedOn: '2026-11-09' },
  { videoId: 'be_HPcY8DYM', title: 'Midnight Watch Warfare Prayers | 7th November 2026 | Pastor Grace Love Hiire | PLCC', seriesName: 'Midnight Watch Warfare', preachedOn: '2026-11-07' },
  { videoId: 'FfcJsvnAA7k', title: 'Deep repentance | Upper Room Prayers | Pastor Grace Love Hiire', seriesName: 'Upper Room Prayers' },
  { videoId: 'IQ6FFhpx9q8', title: 'Power of The Blood of Jesus | Revelation 12:11 | Pr. Grace Love', seriesName: 'Upper Room', preachedOn: '2026-03-02' },
  { videoId: 'TTf_E4-eM6g', title: 'Your Enemy Shall Fall by the Sword | Leviticus 26:7 | Upper Room Service | Pr. Grace Love Hiire', seriesName: 'Upper Room Service', preachedOn: '2026-02-25' },
  { videoId: 'xMMmVSjuw9U', title: "Victory Over Infertility | Pr. Grace Love's Testimony", seriesName: 'Testimony' },
  { videoId: 'WkwirFy18H0', title: 'Forget the Former Things — God Is Doing a New Thing | Isaiah 43:18–19 | Upper Room | Ps. Grace Love', seriesName: 'Upper Room' },
  { videoId: 'o6ATKGIxf84', title: 'Prayer for Favour | Midnight Watch Prayers | Pastor Grace Love Hiire', seriesName: 'Midnight Watch Prayers' },
  { videoId: 'OSrmtgFPYKo', title: 'Uprooting Every Plant Not Planted by God | Matthew 15:13 | Pastor Grace Love Hiire', seriesName: 'Upper Room', preachedOn: '2026-04-13' },
  { videoId: 'D9YENUvaIPE', title: 'Warfare Prayers Against Dreams of the Dead | Job 7:9 | Upper Room Prayers | Ps. Grace Love Hiire', seriesName: 'Upper Room Prayers' },
  { videoId: 'P7p6MxwsLKk', title: 'I Will Put an End to This Proverb | Ezekiel 12:23 | Upper Room Prayers | Pastor Grace Love Hiire', seriesName: 'Upper Room Prayers', preachedOn: '2026-03-23' },
  { videoId: '1HU3dQ7Z3lg', title: 'The Power of the Blood of Jesus (Part 2) | Upper Room Prayers | Ps. Grace Love', seriesName: 'Upper Room Prayers', preachedOn: '2026-03-17' },
];

export const PASTOR_MESSAGE_ID_PREFIX = 'yt-';
const SPEAKER = 'Pastor GraceLove Hiire';

export type PastorSermon = {
  id: string;
  title: string;
  speaker: string;
  seriesName: string | null;
  scripture: string | null;
  preachedOn: string;
  youtubeUrl: string;
  audioUrl: null;
  notes: null;
  thumbnailUrl: string;
  isPublished: true;
};

/** Upload day (YYYY-MM-DD, Kampala) from a YouTube watch page's HTML, or null. */
export function uploadDayFromHtml(html: string): string | null {
  const day = html.match(/itemprop="(?:datePublished|uploadDate)" content="(\d{4}-\d{2}-\d{2})/)?.[1]
    || html.match(/"(?:uploadDate|publishDate|datePublished)":"(\d{4}-\d{2}-\d{2})/)?.[1];
  return day ? kampalaDay(`${day}T12:00:00.000Z`) : null;
}

/**
 * Sermons for the messages not already in the CMS.
 * `uploadDays` maps videoId → YYYY-MM-DD; a message with no known day uses `today`.
 */
export function pastorSermons(input: {
  existingVideoIds: Iterable<string>;
  uploadDays: Record<string, string | null | undefined>;
  today: string;
}): PastorSermon[] {
  const existing = new Set(input.existingVideoIds);
  return PASTOR_MESSAGES.filter((m) => !existing.has(m.videoId)).map((m) => {
    const parsed = parseSermonTitle(m.title, { defaultSpeaker: SPEAKER }, [m.seriesName]);
    return {
      id: `${PASTOR_MESSAGE_ID_PREFIX}${m.videoId}`,
      title: parsed.title,
      speaker: parsed.speaker || SPEAKER,
      seriesName: parsed.seriesName || m.seriesName,
      scripture: parsed.scripture,
      preachedOn: m.preachedOn || input.uploadDays[m.videoId] || input.today,
      youtubeUrl: `https://www.youtube.com/watch?v=${m.videoId}`,
      audioUrl: null,
      notes: null,
      thumbnailUrl: hqThumbnail(m.videoId),
      isPublished: true,
    };
  });
}

/** Newest first; ties keep their original order. */
export function newestFirst<T extends { preachedOn: string }>(rows: T[]): T[] {
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => (a.row.preachedOn < b.row.preachedOn ? 1 : a.row.preachedOn > b.row.preachedOn ? -1 : a.index - b.index))
    .map(({ row }) => row);
}
