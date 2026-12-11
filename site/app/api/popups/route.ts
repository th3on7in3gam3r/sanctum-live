/**
 * Pop-up announcements (Dec 11 2026) → PLCC Canaan. The browser talks to this site only;
 * this server forwards to Canaan, which decides what shows, keeps volunteer sign-ups and
 * forwards them to Church Administration. Website visitors only ever see church-wide ones.
 */
const origin = () => (process.env.PLCC_API_ORIGIN || 'https://one.plccone.org').replace(/\/+$/, '');
const target = (q = '') => `${origin()}/api/vault?resource=popups${q}`;
const noStore = { 'Cache-Control': 'no-store' };

export async function GET() {
  try {
    const r = await fetch(target('&platform=website'), { cache: 'no-store', signal: AbortSignal.timeout(6000) });
    const data = await r.json().catch(() => null);
    return Response.json(data && typeof data === 'object' ? data : { ok: true, popups: [] }, { headers: noStore });
  } catch {
    return Response.json({ ok: true, popups: [] }, { headers: noStore });
  }
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 8000) return Response.json({ ok: false, error: 'Request is too large.' }, { status: 413, headers: noStore });
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parsed.action !== 'answer') throw new Error('bad');
    const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
    const r = await fetch(target(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(forwarded ? { 'X-Forwarded-For': forwarded } : {}) },
      body: JSON.stringify({ ...parsed, source: 'Website' }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
    const data = await r.json().catch(() => ({ ok: false, error: 'Registration is unavailable right now.' }));
    return Response.json(data, { status: r.status, headers: noStore });
  } catch {
    return Response.json({ ok: false, error: 'Invalid request.' }, { status: 400, headers: noStore });
  }
}
