import type { APIRoute } from 'astro';
import { FORMS, SENT_ANCHOR, toMailBody, validate, type FormKind } from '../../lib/applications';

// Runs as a serverless function. The rest of the site is static.
export const prerender = false;

const RETURN_PATH: Record<FormKind, string> = { speaker: '/speaker/', partner: '/sponsor/' };

// Best-effort limit per warm instance: 5 submissions per 10 minutes per IP.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  return recent.length > MAX_HITS;
}

function env(name: string): string | undefined {
  return process.env[name] ?? (import.meta.env as Record<string, string | undefined>)[name];
}

async function resend(apiKey: string, body: Record<string, unknown>): Promise<boolean> {
  try {
    // RESEND_API_URL exists only so tests can point at a local mock.
    const res = await fetch(env('RESEND_API_URL') ?? 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error('resend failed', res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error('resend error', err);
    return false;
  }
}

export const POST: APIRoute = async ({ request, redirect, clientAddress }) => {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const respond = (status: number, kind: FormKind | null, payload: Record<string, unknown>) => {
    if (wantsJson) return Response.json(payload, { status });
    const path = RETURN_PATH[kind ?? 'speaker'];
    return redirect(`${path}?${payload.ok ? 'sent=1' : 'error=1'}#${SENT_ANCHOR}`, 303);
  };

  // Same-origin only.
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== request.headers.get('host')) {
    return Response.json({ ok: false, error: 'forbidden' }, { status: 403 });
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || clientAddress || 'unknown';
  if (limited(ip)) return respond(429, null, { ok: false, error: 'rate_limited' });

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return respond(400, null, { ok: false, error: 'bad_request' });
  }

  const kind = String(data.get('kind') ?? '') as FormKind;
  const def = FORMS[kind];
  if (!def) return respond(400, null, { ok: false, error: 'bad_request' });

  // Bots fill the hidden field or submit within a second of loading the page.
  const trap = String(data.get('website') ?? '').trim();
  const loadedAt = Number(data.get('t'));
  const tooFast = Number.isFinite(loadedAt) && loadedAt > 0 && Date.now() - loadedAt < 2000;
  if (trap || tooFast) return respond(200, kind, { ok: true });

  const result = validate(def, data);
  if (!result.ok) return respond(422, kind, { ok: false, error: 'invalid', errors: result.errors });

  const apiKey = env('RESEND_API_KEY');
  const to = env('APPLICATIONS_TO');
  const from = env('MAIL_FROM');
  if (!apiKey || !to || !from) {
    console.error('missing env: RESEND_API_KEY, APPLICATIONS_TO or MAIL_FROM');
    return respond(500, kind, { ok: false, error: 'server' });
  }

  const { values } = result;
  const id = crypto.randomUUID().slice(0, 8);
  const subjectTail = values.title || values.organization || values.name;
  const sent = await resend(apiKey, {
    from,
    to: [to],
    reply_to: values.email,
    subject: `[${def.kind}] ${def.subjectPrefix}: ${subjectTail}`.slice(0, 200),
    text: toMailBody(def, values, { id, at: new Date().toISOString() }),
  });
  if (!sent) return respond(502, kind, { ok: false, error: 'delivery' });

  // The team copy is what counts. A failed confirmation does not fail the request.
  await resend(apiKey, {
    from,
    to: [values.email],
    reply_to: env('REPLY_TO') ?? to,
    subject: `${def.confirmation} (ref ${id})`,
    text: [
      // Static text only: this mail goes to an address the sender typed, so it must not carry their words.
      'Hi,',
      '',
      `${def.confirmation}. Someone from the team will reply within 7 days.`,
      'Replying to this email reaches the organizers.',
      '',
      'GDG Cloud Milano',
      'https://gdgcloudmilano.it',
      '',
      'You are receiving this because you used the form on gdgcloudmilano.it. We keep your data for 12 months at most, see https://gdgcloudmilano.it/privacy/.',
    ].join('\n'),
  });

  return respond(200, kind, { ok: true });
};
