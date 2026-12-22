// Single source of truth for the application forms: the form component renders
// from these definitions and the API endpoint validates against them. Error
// messages live here too, so the browser and the server say the same thing.

export type FormKind = 'speaker' | 'partner' | 'organizer';

export interface Field {
  name: string;
  label: string;
  type: 'text' | 'email' | 'url' | 'textarea' | 'select';
  required?: boolean;
  max: number;
  options?: { value: string; label: string }[];
  placeholder?: string;
  hint?: string;
  autocomplete?: string;
  rows?: number;
  /** Shown when a required field is empty. */
  missing?: string;
}

export interface FormDef {
  kind: FormKind;
  label: string;
  /** Used in mail subjects and the Telegram message. */
  subjectPrefix: string;
  fields: Field[];
  /** What the confirmation mail tells the applicant. */
  confirmation: string;
  /** The page that hosts the form. */
  page: string;
  /** Shown on the result page after a submission without JavaScript. */
  sentTitle: string;
  nextSteps: { title: string; text: string }[];
}

const NAME: Field = {
  name: 'name',
  label: 'Your name',
  type: 'text',
  required: true,
  max: 120,
  autocomplete: 'name',
  missing: 'Enter your name.',
};
const EMAIL: Field = {
  name: 'email',
  label: 'Email',
  type: 'email',
  required: true,
  max: 200,
  autocomplete: 'email',
  missing: 'Enter your email address, so we can reply.',
};

export const SPEAKER: FormDef = {
  kind: 'speaker',
  label: 'Talk proposal',
  subjectPrefix: 'Talk proposal',
  confirmation: 'We received your talk proposal',
  page: '/speaker/',
  sentTitle: 'Thank you, your proposal is in.',
  nextSteps: [
    { title: 'We reply within 7 days', text: 'A first answer from an organizer, not a decision. We may ask questions.' },
    { title: 'We find a date', text: 'We match your talk to an upcoming evening meetup and agree the details with you.' },
  ],
  fields: [
    NAME,
    EMAIL,
    { name: 'title', label: 'Talk title', type: 'text', required: true, max: 160, missing: 'Enter a title for your talk.' },
    {
      name: 'abstract',
      label: 'Abstract',
      type: 'textarea',
      required: true,
      max: 1200,
      rows: 6,
      hint: 'Two or three sentences: what you will show and what the audience takes home.',
      missing: 'Write a short abstract: two or three sentences are enough.',
    },
    {
      name: 'format',
      label: 'Format',
      type: 'select',
      required: true,
      max: 40,
      missing: 'Choose a format.',
      options: [
        { value: 'talk', label: 'Talk, about 35 minutes' },
        { value: 'lightning', label: 'Lightning talk, 20 minutes' },
        { value: 'workshop', label: 'Hands-on workshop, 90 minutes or more' },
      ],
    },
    {
      name: 'level',
      label: 'Audience level',
      type: 'select',
      required: true,
      max: 40,
      missing: 'Choose an audience level.',
      options: [
        { value: 'beginner', label: 'Beginner' },
        { value: 'intermediate', label: 'Intermediate' },
        { value: 'advanced', label: 'Advanced' },
      ],
    },
    {
      name: 'availability',
      label: 'Where and when',
      type: 'text',
      max: 200,
      placeholder: 'Evenings, remote only…',
      hint: 'Tell us about dates you cannot do or if you can only speak remotely.',
    },
    {
      name: 'link',
      label: 'Profile or previous talk',
      type: 'url',
      max: 300,
      placeholder: 'https://',
      hint: 'LinkedIn, a video of a past talk, a blog post.',
    },
  ],
};

export const PARTNER: FormDef = {
  kind: 'partner',
  label: 'Partnership',
  subjectPrefix: 'Partnership',
  confirmation: 'We received your message',
  page: '/sponsor/',
  sentTitle: 'Thank you, we got your message.',
  nextSteps: [
    { title: 'We reply within 7 days', text: 'An organizer writes back, usually with questions or a proposed call.' },
    { title: 'We shape it together', text: 'Dates, format and what each side provides. No fixed package.' },
  ],
  fields: [
    NAME,
    EMAIL,
    {
      name: 'organization',
      label: 'Company or organization',
      type: 'text',
      required: true,
      max: 160,
      autocomplete: 'organization',
      missing: 'Enter your company or organization.',
    },
    {
      name: 'message',
      label: 'What do you have in mind?',
      type: 'textarea',
      required: true,
      max: 2000,
      rows: 7,
      placeholder: 'A room for 40 people on weekday evenings, support for DevFest, a speaker, something else…',
      hint: 'Any idea is welcome. If you offer a space, tell us the city, capacity and the evenings you can host.',
      missing: 'Tell us in a few lines what you have in mind.',
    },
  ],
};

export const ORGANIZER: FormDef = {
  kind: 'organizer',
  label: 'Organizer application',
  subjectPrefix: 'Organizer application',
  confirmation: 'We received your message',
  page: '/organizer/',
  sentTitle: 'Thank you for offering to help.',
  nextSteps: [
    { title: 'We reply within 7 days', text: 'An organizer writes back to set up a chat.' },
    { title: 'We meet', text: 'We tell you how the team works and find something that fits the time you have.' },
  ],
  fields: [
    NAME,
    EMAIL,
    {
      name: 'message',
      label: 'What would you like to do?',
      type: 'textarea',
      required: true,
      max: 2000,
      rows: 6,
      placeholder: 'Find speakers, help at events, social media, design, something else…',
      hint: 'Introduce yourself in a few lines and tell us what you would like to help with.',
      missing: 'Tell us in a few lines what you would like to do.',
    },
    {
      name: 'link',
      label: 'LinkedIn or another profile',
      type: 'url',
      max: 300,
      placeholder: 'https://',
      autocomplete: 'url',
    },
  ],
};

export const FORMS: Record<FormKind, FormDef> = { speaker: SPEAKER, partner: PARTNER, organizer: ORGANIZER };

/** Own keys only: `kind=constructor` must not find Object.prototype.constructor. */
export function formFor(kind: unknown): FormDef | null {
  return typeof kind === 'string' && Object.hasOwn(FORMS, kind) ? FORMS[kind as FormKind] : null;
}

/**
 * The forms ship switched off. Set PUBLIC_FORMS_ENABLED=true at build time (Vercel env, then redeploy)
 * once Resend, the candidature@ mailbox and n8n are set up. While off, the pages show a prefilled
 * email link and Telegram instead, /api/apply answers 404 and the /apply/ result pages are not built.
 */
export const FORMS_ENABLED = import.meta.env.PUBLIC_FORMS_ENABLED === 'true';

/** mailto: link with the form's fields as a template, used while the forms are off. */
/** The message template behind the mail link, also offered as text to copy. */
export function mailTemplate(def: FormDef): string {
  const lines = def.fields
    .filter((f) => f.name !== 'email')
    .map((f) => (f.type === 'textarea' ? `${f.label}\n\n` : `${f.label}: `));
  return `${lines.join('\n')}\n`;
}

export function mailtoFor(def: FormDef, email: string): string {
  const body = mailTemplate(def);
  return `mailto:${email}?subject=${encodeURIComponent(def.subjectPrefix)}&body=${encodeURIComponent(body)}`;
}

export const SENT_ANCHOR = 'apply';
/** Id of the error box. A no-JS error redirect lands on `page#apply-error`, which CSS reveals with :target. */
export const ERROR_ANCHOR = 'apply-error';

/** Honeypot field. A meaningless name, so autofill and password managers leave it alone. */
export const TRAP_FIELD = 'xq_note';
/** Milliseconds between page load and submit, measured by the browser. */
export const ELAPSED_FIELD = 'elapsed';
/** Below this a submission is flagged as suspect (not dropped). */
export const MIN_ELAPSED_MS = 2000;

/** Result pages for submissions without JavaScript. */
export function sentPath(kind: FormKind, confirmed: boolean): string {
  return `/apply/${confirmed ? 'sent' : 'received'}/${kind}/`;
}

export const MESSAGES = {
  required: 'Fill in this field.',
  email: 'Enter an email address like name@example.com.',
  url: 'Enter a full link that starts with https://',
  select: 'Choose one of the options.',
  tooLong: (max: number) => `Keep it under ${max} characters.`,
  notText: 'This field only accepts text.',
  consent: 'Tick the box to agree, so we can use your details to reply.',
};

export function missingMessage(f: Field): string {
  return f.missing ?? (f.type === 'select' ? MESSAGES.select : MESSAGES.required);
}

/** Messages the browser script needs for one field, rendered as data attributes. */
export function clientMessages(f: Field): Record<string, string> {
  const invalid = f.type === 'email' ? MESSAGES.email : f.type === 'url' ? MESSAGES.url : '';
  return {
    'data-msg-missing': missingMessage(f),
    'data-msg-invalid': invalid,
    'data-msg-long': MESSAGES.tooLong(f.max),
  };
}

export type ValidationResult =
  | { ok: true; values: Record<string, string> }
  | { ok: false; errors: Record<string, string> };

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

/**
 * Normalise line breaks (a browser counts a newline as 1 character for maxlength,
 * but submits it as CRLF), strip control characters (keeps newlines and tabs) and trim.
 */
export function clean(raw: string | null): string {
  return (raw ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

export function validate(def: FormDef, data: FormData | URLSearchParams): ValidationResult {
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const f of def.fields) {
    const raw = data.get(f.name);
    // A File (multipart upload) would otherwise become "[object File]".
    if (raw !== null && typeof raw !== 'string') {
      errors[f.name] = MESSAGES.notText;
      continue;
    }
    let v = clean(raw);
    if (f.type !== 'textarea') v = v.replace(/\s+/g, ' ');
    if (!v) {
      if (f.required) errors[f.name] = missingMessage(f);
      continue;
    }
    if (v.length > f.max) errors[f.name] = MESSAGES.tooLong(f.max);
    else if (f.type === 'email' && !EMAIL_RE.test(v)) errors[f.name] = MESSAGES.email;
    else if (f.type === 'url') {
      try {
        const u = new URL(v);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error();
      } catch {
        errors[f.name] = MESSAGES.url;
      }
    } else if (f.type === 'select' && !f.options?.some((o) => o.value === v)) errors[f.name] = missingMessage(f);
    values[f.name] = v;
  }
  const consent = data.get('consent');
  if (typeof consent !== 'string' || consent !== 'yes') errors.consent = MESSAGES.consent;
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, values };
}

/** Label of a field for error lists ("consent" is not in def.fields). */
export function fieldLabel(def: FormDef, name: string): string {
  if (name === 'consent') return 'Privacy consent';
  return def.fields.find((f) => f.name === name)?.label ?? name;
}

/**
 * Plain `key: value` body, one field per line, long text after a blank line.
 * The n8n workflow parses this exact layout. Keep it in sync with ops/n8n-applications.json.
 * The token line proves to n8n that the mail came from this endpoint.
 */
export function toMailBody(
  def: FormDef,
  values: Record<string, string>,
  meta: { id: string; at: string; token: string; suspect: boolean },
): string {
  const head = [
    `type: ${def.kind}`,
    `id: ${meta.id}`,
    `received: ${meta.at}`,
    `token: ${meta.token}`,
    `flag: ${meta.suspect ? 'suspect' : ''}`,
  ];
  const long = def.fields.filter((f) => f.type === 'textarea');
  const short = def.fields.filter((f) => f.type !== 'textarea');
  const lines = short.map((f) => `${f.name}: ${values[f.name] ?? ''}`);
  // A line that looks like a block marker inside user text would let the sender
  // forge fields in the parser, so indent it.
  const safe = (v: string) => v.replace(/^(-{3} \w+ -{3})$/gm, ' $1');
  const blocks = long.map((f) => `--- ${f.name} ---\n${safe(values[f.name] ?? '')}`);
  return [...head, ...lines, '', ...blocks, ''].join('\n');
}
