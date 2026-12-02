import { describe, expect, it } from 'vitest';
import { canaanEventToPublic, mergeCanaanEvents, parseClock, type CanaanEventRow } from '../shared/canaanEvents.ts';
import { eventSchema } from '../shared/validations/cms.ts';

const row = (over: Partial<CanaanEventRow>): CanaanEventRow => ({
  id: 'a1', name: 'Upper Room Prayer', date: '2026-12-02', time: '05:00 PM', end_time: '08:00 PM',
  starts_at: '2026-12-02T22:00:00Z', location: 'Ka Link · Upper Room', description: null,
  image_url: 'https://phrsewnxcezqsfzpxzqj.supabase.co/storage/v1/object/public/x.jpg', status: 'approved', ...over,
});

describe('Canaan events on /events', () => {
  it('reads the clock formats staff type', () => {
    expect(parseClock('05:00 PM')).toBe('17:00');
    expect(parseClock('6:00pm')).toBe('18:00');
    expect(parseClock('9:00AM')).toBe('09:00');
    expect(parseClock('12:00 AM')).toBe('00:00');
    expect(parseClock('12:30 PM')).toBe('12:30');
    expect(parseClock('17:15')).toBe('17:15');
    expect(parseClock('soon')).toBeNull();
  });

  it('uses Kampala time from date + time, not the browser-saved starts_at', () => {
    const e = canaanEventToPublic(row({}))!;
    expect(e.startsAt).toBe('2026-12-02T14:00:00.000Z'); // 5 PM in Kampala
    expect(e.endsAt).toBe('2026-12-02T17:00:00.000Z');
    expect(e.id).toBe('canaan-a1');
    expect(eventSchema.safeParse(e).success).toBe(true);
  });

  it('runs past midnight, and caps a typo end time at 3 hours', () => {
    const e = canaanEventToPublic(row({ name: 'Midnight Watch', date: '2026-11-30', time: '10:30 PM', end_time: '1:30 PM' }))!;
    expect(e.startsAt).toBe('2026-11-30T19:30:00.000Z');
    expect(e.endsAt).toBe('2026-11-30T22:30:00.000Z');
    const past = canaanEventToPublic(row({ time: '10:00 PM', end_time: '1:00 AM' }))!;
    expect(past.endsAt).toBe('2026-12-02T22:00:00.000Z');
  });

  it('falls back to starts_at when the time cannot be read', () => {
    expect(canaanEventToPublic(row({ time: 'evening' }))!.startsAt).toBe('2026-12-02T22:00:00.000Z');
  });

  it('keeps approved upcoming events, skips duplicates of CMS events, soonest first', () => {
    const now = new Date('2026-12-03T00:00:00Z');
    const merged = mergeCanaanEvents(
      [{ title: 'Anniversary & Thanksgiving Celebration', startsAt: '2026-12-06T06:00:00.000Z', endsAt: '2026-12-06T09:00:00.000Z' }],
      [
        row({ id: 'past' }),
        row({ id: 'pending', date: '2026-12-09', status: 'pending' }),
        row({ id: 'dup', name: 'Anniversary & Thanksgiving Celebration', date: '2026-12-06', time: '9:00AM', end_time: '12:00 PM' }),
        row({ id: 'later', date: '2026-12-16' }),
        row({ id: 'soon', name: 'Intercessors', date: '2026-12-04', time: '6:00pm', end_time: '8:00PM' }),
      ],
      now,
    );
    expect(merged.map((e) => ('id' in e ? e.id : e.title))).toEqual([
      'canaan-soon', 'Anniversary & Thanksgiving Celebration', 'canaan-later',
    ]);
  });
});
