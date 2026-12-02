/**
 * Events from PLCC Canaan (Supabase `events` table) shown on the website's /events.
 *
 * Canaan staff type times as Uganda time ("05:00 PM", "6:00pm", "9:00AM"), so the start is
 * built from `date` + `time` in Africa/Kampala (UTC+3, no daylight saving). Canaan's own
 * `starts_at` is used only when `time` can't be read, because it was saved in the browser's
 * time zone and can be hours off for Kampala.
 */

export const CANAAN_EVENT_ID_PREFIX = 'canaan-';
const KAMPALA_OFFSET = '+03:00';
const HOUR = 60 * 60 * 1000;

export type CanaanEventRow = {
  id: string;
  name: string | null;
  date: string | null;
  time: string | null;
  end_time: string | null;
  starts_at: string | null;
  location: string | null;
  description: string | null;
  image_url: string | null;
  status: string | null;
};

export type CanaanPublicEvent = {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  location: string;
  imageUrl: string | null;
  rsvpEnabled: false;
  prayerRoom: null;
};

/** "10:30 PM" / "6:00pm" / "9:00AM" / "17:00" → "HH:MM", or null. */
export function parseClock(value: string | null | undefined): string | null {
  const m = value?.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s*m?\.?$/i)
    || value?.trim().match(/^(\d{1,2}):(\d{2})()$/);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = Number(m[2] || '0');
  const half = m[3]?.toLowerCase();
  if (minute > 59 || hour > 23 || (half && (hour < 1 || hour > 12))) return null;
  if (half === 'p' && hour !== 12) hour += 12;
  if (half === 'a' && hour === 12) hour = 0;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function kampalaInstant(date: string, clock: string) {
  return new Date(`${date}T${clock}:00${KAMPALA_OFFSET}`);
}

export function canaanEventToPublic(row: CanaanEventRow): CanaanPublicEvent | null {
  const title = row.name?.trim();
  const date = row.date?.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  if (!title || (!date && !row.starts_at)) return null;

  const startClock = parseClock(row.time);
  const start = date
    ? kampalaInstant(date, startClock ?? (row.starts_at ? '' : '00:00'))
    : new Date(row.starts_at!);
  const startsAt = Number.isNaN(start.getTime()) ? new Date(row.starts_at || `${date}T00:00:00${KAMPALA_OFFSET}`) : start;
  if (Number.isNaN(startsAt.getTime())) return null;

  // End on the same Kampala day; past midnight if it would come before the start.
  // A typo such as "1:30 PM" for a 10:30 PM prayer would run 15 hours, so long ones fall back to 3 hours.
  let endsAt = new Date(startsAt.getTime() + 2 * HOUR);
  const endClock = parseClock(row.end_time);
  if (date && endClock) {
    let end = kampalaInstant(date, endClock);
    if (end.getTime() <= startsAt.getTime()) end = new Date(end.getTime() + 24 * HOUR);
    endsAt = end.getTime() - startsAt.getTime() > 12 * HOUR ? new Date(startsAt.getTime() + 3 * HOUR) : end;
  }

  return {
    id: `${CANAAN_EVENT_ID_PREFIX}${row.id}`,
    title: title.slice(0, 120),
    description: (row.description || '').trim().slice(0, 4000),
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
    location: row.location?.trim() || 'Promised Land Christian Center',
    imageUrl: row.image_url?.startsWith('https://') ? row.image_url : null,
    rsvpEnabled: false,
    prayerRoom: null,
  };
}

function dayKey(title: string, iso: string) {
  return `${title.trim().toLowerCase()}|${new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Africa/Kampala' })}`;
}

/**
 * Approved Canaan events that haven't ended, minus any the website CMS already lists
 * (same title on the same Kampala day), merged with the CMS events, soonest first.
 */
export function mergeCanaanEvents<T extends { title: string; startsAt: string; endsAt: string }>(
  cms: T[],
  rows: CanaanEventRow[],
  now: Date,
): Array<T | CanaanPublicEvent> {
  const taken = new Set(cms.map((e) => dayKey(e.title, e.startsAt)));
  const canaan = rows
    .filter((row) => (row.status || '').toLowerCase() === 'approved')
    .map(canaanEventToPublic)
    .filter((e): e is CanaanPublicEvent => Boolean(e))
    .filter((e) => new Date(e.endsAt).getTime() >= now.getTime())
    .filter((e) => !taken.has(dayKey(e.title, e.startsAt)));
  return [...cms, ...canaan].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
}
