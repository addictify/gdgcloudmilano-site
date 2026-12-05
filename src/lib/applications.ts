// Single source of truth for the application forms: the form component renders
// from these definitions and the API endpoint validates against them.

export type FormKind = 'speaker' | 'partner';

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
}

export interface FormDef {
  kind: FormKind;
  label: string;
  /** Used in mail subjects and the Telegram message. */
  subjectPrefix: string;
  fields: Field[];
  /** What the confirmation mail tells the applicant. */
  confirmation: string;
}

export const SPEAKER: FormDef = {
  kind: 'speaker',
  label: 'Talk proposal',
  subjectPrefix: 'Talk proposal',
  confirmation: 'We received your talk proposal',
  fields: [
    { name: 'name', label: 'Your name', type: 'text', required: true, max: 120, autocomplete: 'name' },
    { name: 'email', label: 'Email', type: 'email', required: true, max: 200, autocomplete: 'email' },
    { name: 'title', label: 'Talk title', type: 'text', required: true, max: 160 },
    {
      name: 'abstract',
      label: 'Abstract',
      type: 'textarea',
      required: true,
      max: 1200,
      hint: 'Two or three sentences: what you will show and what the audience takes home.',
    },
    {
      name: 'format',
      label: 'Format',
      type: 'select',
      required: true,
      max: 40,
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
      placeholder: 'Any evening meetup, in person from Milan, remote only…',
      hint: 'Optional. Tell us about dates you cannot do or if you can only speak remotely.',
    },
    {
      name: 'link',
      label: 'Profile or previous talk',
      type: 'url',
      max: 300,
      placeholder: 'https://',
      hint: 'Optional. LinkedIn, a video of a past talk, a blog post.',
    },
  ],
};

export const PARTNER: FormDef = {
  kind: 'partner',
  label: 'Partnership',
  subjectPrefix: 'Partnership',
  confirmation: 'We received your message',
  fields: [
    { name: 'name', label: 'Your name', type: 'text', required: true, max: 120, autocomplete: 'name' },
    { name: 'email', label: 'Email', type: 'email', required: true, max: 200, autocomplete: 'email' },
    {
      name: 'organization',
      label: 'Company or organization',
      type: 'text',
      required: true,
      max: 160,
      autocomplete: 'organization',
    },
    {
      name: 'message',
      label: 'What do you have in mind?',
      type: 'textarea',
      required: true,
      max: 2000,
      placeholder: 'A room for 40 people on weekday evenings, support for DevFest, a speaker, something else…',
      hint: 'Any idea is welcome. If you offer a space, tell us the city, capacity and the evenings you can host.',
    },
  ],
};

export const FORMS: Record<FormKind, FormDef> = { speaker: SPEAKER, partner: PARTNER };

export const SENT_ANCHOR = 'apply';

export type ValidationResult =
  | { ok: true; values: Record<string, string> }
  | { ok: false; errors: Record<string, string> };

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

/** Strip control characters (keeps newlines and tabs) and trim. */
function clean(raw: unknown): string {
  return String(raw ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

export function validate(def: FormDef, data: FormData | URLSearchParams): ValidationResult {
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const f of def.fields) {
    let v = clean(data.get(f.name));
    if (f.type !== 'textarea') v = v.replace(/\s+/g, ' ');
    if (!v) {
      if (f.required) errors[f.name] = 'Required';
      continue;
    }
    if (v.length > f.max) errors[f.name] = `Maximum ${f.max} characters`;
    else if (f.type === 'email' && !EMAIL_RE.test(v)) errors[f.name] = 'Enter a valid email';
    else if (f.type === 'url') {
      try {
        const u = new URL(v);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error();
      } catch {
        errors[f.name] = 'Enter a full link starting with https://';
      }
    } else if (f.type === 'select' && !f.options?.some((o) => o.value === v)) errors[f.name] = 'Choose one';
    values[f.name] = v;
  }
  if (clean(data.get('consent')) !== 'yes') errors.consent = 'Required';
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, values };
}

/**
 * Plain `key: value` body, one field per line, long text after a blank line.
 * The n8n workflow parses this exact layout. Keep it in sync with ops/n8n.
 */
export function toMailBody(def: FormDef, values: Record<string, string>, meta: { id: string; at: string }): string {
  const head = [`type: ${def.kind}`, `id: ${meta.id}`, `received: ${meta.at}`];
  const long = def.fields.filter((f) => f.type === 'textarea');
  const short = def.fields.filter((f) => f.type !== 'textarea');
  const lines = short.map((f) => `${f.name}: ${values[f.name] ?? ''}`);
  // A line that looks like a block marker inside user text would let the sender
  // forge fields in the parser, so indent it.
  const safe = (v: string) => v.replace(/^(-{3} \w+ -{3})$/gm, ' $1');
  const blocks = long.map((f) => `--- ${f.name} ---\n${safe(values[f.name] ?? '')}`);
  return [...head, ...lines, '', ...blocks, ''].join('\n');
}
