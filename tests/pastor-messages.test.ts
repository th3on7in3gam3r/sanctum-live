import { describe, expect, it } from 'vitest';
import { PASTOR_MESSAGES, newestFirst, pastorSermons, uploadDayFromHtml } from '../shared/pastorMessages.ts';
import { sermonSchema } from '../shared/validations/cms.ts';

describe('pastor messages on /sermons', () => {
  it('lists 15 unique videos', () => {
    expect(PASTOR_MESSAGES).toHaveLength(15);
    expect(new Set(PASTOR_MESSAGES.map((m) => m.videoId)).size).toBe(15);
  });

  it('builds valid published sermons with parsed titles', () => {
    const rows = pastorSermons({ existingVideoIds: [], uploadDays: {}, today: '2026-12-02' });
    expect(rows).toHaveLength(15);
    for (const row of rows) {
      expect(sermonSchema.safeParse(row).success).toBe(true);
      expect(row.id.startsWith('yt-')).toBe(true);
    }
    const blotting = rows.find((r) => r.id === 'yt-5PRJ6ETOF-c')!;
    expect(blotting.title).toBe('Blotting Out Every Evil Ordinance');
    expect(blotting.scripture).toBe('Colossians 2:14');
    expect(blotting.speaker).toBe('Pastor GraceLove Hiire');
  });

  it('skips videos the CMS already has, so dashboard edits win', () => {
    const rows = pastorSermons({ existingVideoIds: ['oLfVZbQ1qho'], uploadDays: {}, today: '2026-12-02' });
    expect(rows.map((r) => r.id)).not.toContain('yt-oLfVZbQ1qho');
    expect(rows).toHaveLength(14);
  });

  it('dates: fixed day, then YouTube upload day, then today', () => {
    const rows = pastorSermons({
      existingVideoIds: [],
      uploadDays: { FfcJsvnAA7k: '2026-10-15', Sv0UklIhKXg: '2020-01-01' },
      today: '2026-12-02',
    });
    expect(rows.find((r) => r.id === 'yt-Sv0UklIhKXg')!.preachedOn).toBe('2026-11-09');
    expect(rows.find((r) => r.id === 'yt-FfcJsvnAA7k')!.preachedOn).toBe('2026-10-15');
    expect(rows.find((r) => r.id === 'yt-oLfVZbQ1qho')!.preachedOn).toBe('2026-12-02');
  });

  it('reads the upload day from a watch page', () => {
    expect(uploadDayFromHtml('<meta itemprop="uploadDate" content="2026-11-20T03:00:00-08:00">')).toBe('2026-11-20');
    expect(uploadDayFromHtml('..."publishDate":"2026-11-21T10:00:00Z"...')).toBe('2026-11-21');
    expect(uploadDayFromHtml('<html></html>')).toBeNull();
  });

  it('sorts newest first and keeps ties in order', () => {
    const sorted = newestFirst([
      { id: 'a', preachedOn: '2026-10-04' },
      { id: 'b', preachedOn: '2026-11-09' },
      { id: 'c', preachedOn: '2026-10-04' },
    ]);
    expect(sorted.map((r) => r.id)).toEqual(['b', 'a', 'c']);
  });
});
