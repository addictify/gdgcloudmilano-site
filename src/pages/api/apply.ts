import type { APIRoute } from 'astro';
import { waitUntil } from '@vercel/functions';
import {
  FORMS_ENABLED,
  ELAPSED_FIELD,
  ERROR_ANCHOR,
  MIN_ELAPSED_MS,
  TRAP_FIELD,
  fieldLabel,
  formFor,
  sentPath,
  toMailBody,
  validate,
  type FormDef,
} from '../../lib/applications';

// Runs as a serverless function. The rest of the site is static.
// Cross-site form posts are rejected by Astro (security.checkOrigin in astro.config.mjs).
export const prerender = false;

// Best-effort limit per warm instance: 5 accepted submissions per 10 minutes per IP.
const accepted = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ACCEPTED = 5;

function recent(ip: string, now = Date.now()): number[] {
  return (accepted.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
}
function isLimited(ip: string): boolean {
  return recent(ip).length >= MAX_ACCEPTED;
}
function recordAccepted(ip: string): void {
  const now = Date.now();
  accepted.set(ip, [...recent(ip, now), now]);
  if (accepted.size > 500) for (const [k, v] of accepted) if (v.every((t) => now - t >= WINDOW_MS)) accepted.delete(k);
}

function env(name: string): string | undefined {
  return process.env[name] || (import.meta.env as Record<string, string | undefined>)[name] || undefined;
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

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Small page for browsers without JavaScript. "Go back" keeps what the person typed. */
function errorPage(def: FormDef, errors: Record<string, string>): Response {
  const items = Object.entries(errors)
    .map(([name, msg]) => `<li><strong>${esc(fieldLabel(def, name))}</strong>: ${esc(msg)}</li>`)
    .join('');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Check the form | GDG Cloud Milano</title>
<style>
body{font:16px/1.5 system-ui,sans-serif;color:#1f2328;max-width:40rem;margin:0 auto;padding:2rem 1.25rem}
h1{font-size:1.5rem;margin:0 0 .5rem}
ul{padding-left:1.2rem}
li{margin:.35rem 0}
a{color:#1a56c4}
.back{display:inline-block;margin-top:1rem;padding:.65rem 1.1rem;border-radius:.6rem;background:#1f2328;color:#fff;text-decoration:none;font-weight:600}
</style>
</head>
<body>
<main>
<h1>Your ${esc(def.label.toLowerCase())} was not sent yet</h1>
<p>Please fix these fields and send the form again:</p>
<ul>${items}</ul>
<p>Use the button below or your browser's back button: what you typed is still in the form.</p>
<a class="back" href="${def.page}#apply" data-back>Go back to the form</a>
</main>
<script>
document.querySelector('[data-back]').addEventListener('click', function (e) {
  if (history.length > 1) { e.preventDefault(); history.back(); }
});
</script>
</body>
</html>`;
  return new Response(html, { status: 422, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

export const POST: APIRoute = async (context) => {
  // Forms switched off (see FORMS_ENABLED): behave as if the route did not exist.
  if (!FORMS_ENABLED) return new Response('Not found', { status: 404 });
  const { request, redirect } = context;
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const fail = (status: number, def: FormDef | null, error: string) => {
    if (wantsJson) return Response.json({ ok: false, error }, { status });
    // Without JavaScript: back to the form page, where CSS shows the error box (:target).
    if (def) return redirect(`${def.page}#${ERROR_ANCHOR}`, 303);
    return new Response('Bad request', { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  };

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return fail(400, null, 'bad_request');
  }

  const def = formFor(data.get('kind'));
  if (!def) return fail(400, null, 'bad_request');

  let ip = 'unknown';
  try {
    // Vercel derives it from the x-forwarded-for header its edge sets. The getter throws when
    // the runtime has no address (local tests), so it is read here and not destructured.
    ip = context.clientAddress || 'unknown';
  } catch {
    // Keep 'unknown'.
  }
  if (isLimited(ip)) return fail(429, def, 'rate_limited');

  const result = validate(def, data);
  if (!result.ok) {
    if (wantsJson) return Response.json({ ok: false, error: 'invalid', errors: result.errors }, { status: 422 });
    return errorPage(def, result.errors);
  }

  // Bots fill the hidden field or submit very quickly. These are flagged, not dropped:
  // the team still gets the mail (subject starts with [suspect]), the address gets no confirmation.
  const trap = data.get(TRAP_FIELD);
  const elapsedRaw = data.get(ELAPSED_FIELD);
  const elapsed = typeof elapsedRaw === 'string' && elapsedRaw.trim() !== '' ? Number(elapsedRaw) : NaN;
  const trapped = typeof trap !== 'string' ? trap !== null : trap.trim() !== '';
  // No value (no JavaScript) or a nonsense value means "unknown", not "too fast".
  const tooFast = Number.isFinite(elapsed) && elapsed >= 0 && elapsed < MIN_ELAPSED_MS;
  const suspect = trapped || tooFast;

  const apiKey = env('RESEND_API_KEY');
  const to = env('APPLICATIONS_TO');
  const from = env('MAIL_FROM');
  const token = env('APPLICATIONS_SECRET');
  if (!apiKey || !to || !from || !token) {
    console.error('missing env: RESEND_API_KEY, APPLICATIONS_TO, MAIL_FROM or APPLICATIONS_SECRET');
    return fail(500, def, 'server');
  }

  const { values } = result;
  const id = crypto.randomUUID().slice(0, 8);
  const subjectTail = values.title || values.organization || values.name;
  const sent = await resend(apiKey, {
    from,
    to: [to],
    reply_to: values.email,
    subject: `${suspect ? '[suspect] ' : ''}[${def.kind}] ${def.subjectPrefix}: ${subjectTail}`.slice(0, 200),
    text: toMailBody(def, values, { id, at: new Date().toISOString(), token, suspect }),
  });
  if (!sent) return fail(502, def, 'delivery');
  recordAccepted(ip);

  // The team copy is what counts. The confirmation never fails the request and does not
  // hold the response for long: we wait up to 4 s to know whether it went out, and
  // waitUntil keeps the function alive to finish it after the response.
  let confirmed = false;
  if (!suspect) {
    const confirmation = resend(apiKey, {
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
    try {
      waitUntil(confirmation);
    } catch {
      // Outside Vercel there is no request context; the promise still runs.
    }
    const timeout = new Promise<false>((resolve) => setTimeout(resolve, 4000, false));
    confirmed = await Promise.race([confirmation, timeout]);
  }

  if (wantsJson) return Response.json({ ok: true, confirmed });
  return redirect(sentPath(def.kind, confirmed), 303);
};
