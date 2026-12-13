import { describe, expect, it } from 'vitest';
import { applyPlaylistSeries, mergeVideoIds, shortSeriesTitle, playlistIdFromInput, readSeriesPlaylists, seriesChips } from '../shared/sermonPlaylists.ts';
import { serviceTimes } from '../shared/plccContent.ts';

describe('series playlists', () => {
  it('reads playlist ids from links and bare ids', () => {
    expect(playlistIdFromInput('https://www.youtube.com/playlist?list=PLabcdefghijklmnop')).toBe('PLabcdefghijklmnop');
    expect(playlistIdFromInput('https://youtube.com/watch?v=abc&list=PLabcdefghijklmnop')).toBe('PLabcdefghijklmnop');
    expect(playlistIdFromInput('PLabcdefghijklmnop')).toBe('PLabcdefghijklmnop');
    expect(playlistIdFromInput('https://example.com/?list=PLabcdefghijklmnop')).toBeNull();
    expect(playlistIdFromInput('hello')).toBeNull();
  });

  it('labels messages by their playlist, first playlist wins', () => {
    const sermons = [
      { id: 'a', seriesName: 'Upper Room Prayers', youtubeUrl: 'v1' },
      { id: 'b', seriesName: 'Midnight Warfare', youtubeUrl: 'v2' },
      { id: 'c', seriesName: 'Faith', youtubeUrl: 'v3' },
    ];
    const out = applyPlaylistSeries(
      sermons,
      [{ title: 'Upper Room Service', videoIds: ['v1', 'v2'] }, { title: 'Midnight Watch', videoIds: ['v2'] }],
      (s) => s.youtubeUrl,
    );
    expect(out.map((s) => s.seriesName)).toEqual(['Upper Room Service', 'Upper Room Service', 'Faith']);
    expect(seriesChips(out, [{ title: 'Upper Room Service' }, { title: 'Midnight Watch' }])).toEqual(['Upper Room Service']);
  });

  it('keeps the old chips when no playlists are set', () => {
    expect(seriesChips([{ seriesName: 'Faith' }, { seriesName: null }], [])).toEqual(['Faith']);
  });

  it('merges playlist membership and cleans stored data', () => {
    expect(mergeVideoIds(['old'], ['new', 'old'])).toEqual(['new', 'old']);
    expect(readSeriesPlaylists([{ id: 'PLabcdefghijklmnop', title: 'Sunday', videoIds: ['x', 'x', 3] }, { id: 'bad' }])).toEqual([
      { id: 'PLabcdefghijklmnop', title: 'Sunday', videoIds: ['x'] },
    ]);
  });
});

describe('flier service times', () => {
  const byName = Object.fromEntries(serviceTimes.map((t) => [t.name, t]));
  it('matches the Weekly Programs & Services flier', () => {
    expect(byName['Wednesday Upper Room Service']).toMatchObject({ startLabel: '5:00 p.m.', endLabel: '8:00 p.m.' });
    expect(byName['Wednesday Evangelism Outreach']).toMatchObject({ startLabel: '1:00 p.m.', endLabel: '4:00 p.m.' });
    expect(byName['New Life Class']).toMatchObject({ startLabel: '9:00 a.m.', endLabel: '9:30 a.m.' });
  });
});

describe('short series titles', () => {
  it('drops PLCC, Live, the pastor credit and trailing full stops', () => {
    expect(shortSeriesTitle('Testimonies of Grace I Pastor Grace Love Hiire.')).toBe('Testimonies of Grace');
    expect(shortSeriesTitle('PLCC Upper Room Prayers.')).toBe('Upper Room Prayers');
    expect(shortSeriesTitle('PLCC Live Sunday Services.')).toBe('Sunday Services');
    expect(shortSeriesTitle('PLCC Live Overnight Prayers.')).toBe('Overnight Prayers');
    expect(shortSeriesTitle("PLCC Years of God's Faithfulness: Anniversary Archive")).toBe("Years of God's Faithfulness: Anniversary Archive");
    expect(shortSeriesTitle("Married's Ministry Gathering")).toBe("Married's Ministry Gathering");
    expect(shortSeriesTitle('Island Prayers')).toBe('Island Prayers');
  });
});
