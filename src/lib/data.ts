import communityJson from '../../data/community.json';
import eventsJson from '../../data/events.json';
import summariesJson from '../../data/summaries.json';
import devfestJson from '../../data/devfest.json';

export const community = communityJson;

export interface Person {
  name: string;
  role?: string | null;
}
export interface Venue {
  name: string;
  address?: string;
  city?: string;
  transit?: string;
}
export interface CommunityEvent {
  id: string;
  title: string;
  date: string;
  endDate?: string;
  start?: string;
  end?: string;
  kind: string;
  format: string;
  venue: Venue | null;
  language: string;
  speakers: Person[];
  partners: string[];
  note?: string | null;
  description?: string | null;
  /** One or two hand-written sentences from data/summaries.json: what the event covered, who gave it, where. */
  summary?: string;
  source: string;
  /** The event's own page on gdg.community.dev, where people register. */
  gdgUrl?: string;
  /** True when another chapter ran the event and we co-hosted it. */
  cohosted?: boolean;
  hostChapter?: string;
  stats?: { registered?: number };
}
export interface Session {
  title: string;
  description?: string;
  speakers: string[];
  track?: string;
  start?: string;
  end?: string;
  format?: string;
  levels?: string[];
  languages?: string[];
  tags?: string[];
}
export interface Speaker {
  name: string;
  tagline?: string;
  bio?: string;
  links?: Record<string, string>;
}
export interface Edition {
  year: number;
  id: string;
  name: string;
  date: string | null;
  start?: string;
  end?: string;
  status: string;
  /** Shown on the site. Internal notes live in `todo` and are never rendered. */
  publicNote?: string;
  todo?: string;
  theme?: string;
  venue: Venue | null;
  organizers: string[];
  partners?: string[];
  sponsors?: { name: string; tier: string }[];
  tracks?: string[];
  timezone?: string;
  hostChapter?: string;
  /** Registrations on gdg.community.dev. */
  rsvp?: number;
  /** People checked in at the door, from gdg.community.dev. */
  seats?: number;
  speakersDinner?: { date: string; time: string; venue: string };
  links?: { site?: string; gdg?: string; meetup?: string; linkedin?: string };
  cfp?: { opened: string; closed: string; url: string };
  schedule?: { start: string; end: string; title: string }[];
  sessions: Session[];
  speakers: Speaker[];
}

// Owner decision (Dec 2026): show registrations only, never door check-ins.
const summaries = summariesJson as unknown as Record<string, string>;
const events = (eventsJson as unknown as CommunityEvent[]).map((e) => {
  const withSummary = summaries[e.id] ? { ...e, summary: summaries[e.id] } : e;
  return withSummary;
});
const editions = devfestJson as unknown as Edition[];

/** Where people register. Every call to action points here. */
export const REGISTRATION_URL = community.registrationUrl;

// ---- dates -----------------------------------------------------------------

const MS_PER_DAY = 86_400_000;
const dateFmt = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayMonthFmt = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const shortFmt = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const weekdayFmt = new Intl.DateTimeFormat('it-IT', { weekday: 'long', timeZone: 'UTC' });

// English dates read day-month-year ("10 Oct 2026"), as in Italy.
const dateFmtEn = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const dayMonthFmtEn = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const shortFmtEn = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' });
const weekdayFmtEn = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' });

const utc = (d: string) => new Date(`${d}T00:00:00Z`);
export const formatDate = (d: string) => dateFmt.format(utc(d));
export const formatShort = (d: string) => shortFmt.format(utc(d)).replace('.', '');
export const formatWeekday = (d: string) => weekdayFmt.format(utc(d));

export const formatDateEn = (d: string) => dateFmtEn.format(utc(d));
export const formatShortEn = (d: string) => shortFmtEn.format(utc(d));
export const formatWeekdayEn = (d: string) => weekdayFmtEn.format(utc(d));
const monthYearFmtEn = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const monthYearFmtIt = new Intl.DateTimeFormat('it-IT', { month: 'long', year: 'numeric', timeZone: 'UTC' });
/** "2026-11-28" -> "November 2026", for the "as of" next to member counts. */
export const formatMonthYearEn = (d: string) => monthYearFmtEn.format(utc(d));
export const formatMonthYearIt = (d: string) => monthYearFmtIt.format(utc(d));

export function formatRange(start: string, end?: string): string {
  if (!end || end === start) return formatDate(start);
  const [s, e] = [utc(start), utc(end)];
  if (s.getUTCMonth() === e.getUTCMonth() && s.getUTCFullYear() === e.getUTCFullYear()) {
    return `${s.getUTCDate()}–${dateFmt.format(e)}`;
  }
  return `${dayMonthFmt.format(s)} – ${dateFmt.format(e)}`;
}

export function formatRangeEn(start: string, end?: string): string {
  if (!end || end === start) return formatDateEn(start);
  const [s, e] = [utc(start), utc(end)];
  if (s.getUTCFullYear() !== e.getUTCFullYear()) return `${dateFmtEn.format(s)} – ${dateFmtEn.format(e)}`;
  if (s.getUTCMonth() === e.getUTCMonth()) return `${s.getUTCDate()}–${dateFmtEn.format(e)}`;
  return `${dayMonthFmtEn.format(s)} – ${dateFmtEn.format(e)}`;
}

/** "2018-06-12T18:30:00+02:00" -> "18:30"; "09:45" stays as is. */
export function timeOf(value?: string): string | null {
  if (!value) return null;
  return value.includes('T') ? value.slice(11, 16) : value;
}

/** Today in YYYY-MM-DD in Milan, taken at build time. The site is rebuilt every day. */
export const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());
export const daysUntil = (d: string) => Math.ceil((utc(d).getTime() - utc(today).getTime()) / MS_PER_DAY);

/** UTC offset of Milan on a given day, e.g. "+02:00". */
export function romeOffset(date: string, time = '12:00'): string {
  const probe = new Date(`${date}T${time}:00Z`);
  const name = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Rome', timeZoneName: 'longOffset' })
    .formatToParts(probe)
    .find((p) => p.type === 'timeZoneName')?.value;
  const m = name?.match(/GMT([+-]\d{2}:\d{2})/);
  return m ? m[1] : '+01:00';
}

/** "2026-10-10" + "09:00" -> "2026-10-10T09:00:00+02:00" (Milan time). */
export const romeIso = (date: string, time: string) => `${date}T${time}:00${romeOffset(date, time)}`;

// ---- kinds -----------------------------------------------------------------

export const KIND_LABEL: Record<string, string> = {
  meetup: 'Meetup',
  webinar: 'Evento online',
  'study-jam': 'Cloud Study Jam',
  hackathon: 'Hackathon',
  'watch-party': 'Watch party',
  'cross-community': 'Con altre community',
  'community-booth': 'Stand a una conferenza',
  devfest: 'DevFest',
};

export type Group = 'devfest' | 'meetup' | 'online' | 'other';

export const GROUPS: { id: Group; label: string }[] = [
  { id: 'devfest', label: 'DevFest' },
  { id: 'meetup', label: 'Meetup in presenza' },
  { id: 'online', label: 'Online' },
  { id: 'other', label: 'Hackathon, watch party e altro' },
];

export const KIND_LABEL_EN: Record<string, string> = {
  meetup: 'Meetup',
  webinar: 'Online event',
  'study-jam': 'Cloud Study Jam',
  hackathon: 'Hackathon',
  'watch-party': 'Watch party',
  'cross-community': 'Joint event',
  'community-booth': 'Conference booth',
  devfest: 'DevFest',
};

export const GROUPS_EN: { id: Group; label: string }[] = [
  { id: 'devfest', label: 'DevFest' },
  { id: 'meetup', label: 'Meetups' },
  { id: 'online', label: 'Online' },
  { id: 'other', label: 'Hackathons and more' },
];

export const FORMAT_LABEL_EN: Record<string, string> = {
  'in-person': 'In person',
  online: 'Online',
  hybrid: 'In person & online',
};

export function groupOf(kind: string, format: string): Group {
  if (kind === 'devfest') return 'devfest';
  if (format === 'online') return 'online';
  if (kind === 'hackathon' || kind === 'watch-party' || kind === 'community-booth') return 'other';
  return 'meetup';
}

export const FORMAT_LABEL: Record<string, string> = {
  'in-person': 'In presenza',
  online: 'Online',
  hybrid: 'In presenza e online',
};

// ---- events ----------------------------------------------------------------

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

/**
 * Distinct lower-case words of a long text, for the search index on /events/:
 * a description is findable by any of its words without printing it twice in the page.
 */
export function searchWords(text?: string | null): string {
  if (!text) return '';
  const words = text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}.+#-]{2,}/gu) ?? [];
  return [...new Set(words.map((w) => w.replace(/[.-]+$/, '')))].join(' ');
}

export const eventSlug = (e: CommunityEvent) => `${e.date}-${slugify(e.title)}`;
export const eventPath = (e: CommunityEvent) => `/events/${eventSlug(e)}/`;
export const editionPath = (e: Edition) => `/devfest/${e.year}/`;

export const isUpcoming = (e: { date: string; endDate?: string }) => (e.endDate ?? e.date) >= today;
/** A multi-day event that started before today and ends today or later. */
export const isHappeningNow = (e: { date: string; endDate?: string }) => e.date <= today && (e.endDate ?? e.date) >= today;

/** Sort key: date, then start time ("" sorts first), so same-day events keep their real order. */
const startKey = (e: { date: string; start?: string }) => `${e.date} ${timeOf(e.start) ?? ''}`;

export const allEvents = [...events].sort((a, b) => startKey(a).localeCompare(startKey(b)));
export const upcomingEvents = allEvents.filter(isUpcoming);
export const pastEvents = allEvents.filter((e) => !isUpcoming(e)).reverse();

/** Registration page for an event: its own GDG page, or the chapter page as a fallback. */
export const registrationUrl = (e: CommunityEvent) => e.gdgUrl ?? REGISTRATION_URL;

export const allEditions = [...editions].sort((a, b) => b.year - a.year);
export const heldEditions = allEditions.filter((e) => e.date);
export const missingEditions = allEditions.filter((e) => !e.date);
export const pastEditions = heldEditions.filter((e) => e.date! < today);

export const edition = (year: number | string) => editions.find((e) => String(e.year) === String(year));

/** The next DevFest that is still ahead of us, if any. */
export const upcomingEdition = heldEditions.filter((e) => e.date! >= today).at(-1) ?? null;

export const editionRegistrationUrl = (e: Edition) => e.links?.gdg ?? REGISTRATION_URL;

/** Upcoming events and DevFest editions together, soonest first. */
export type UpcomingItem = { type: 'event'; date: string; event: CommunityEvent } | { type: 'edition'; date: string; edition: Edition };

export const upcomingItems: UpcomingItem[] = [
  ...upcomingEvents.map((event) => ({ type: 'event' as const, date: startKey(event), event })),
  ...heldEditions
    .filter((e) => e.date! >= today)
    .map((ed) => ({ type: 'edition' as const, date: `${ed.date} ${ed.start ?? ''}`, edition: ed })),
].sort((a, b) => a.date.localeCompare(b.date));

/** "Italian" or "English" from an ISO code. */
export const LANGUAGE_NAME: Record<string, string> = { it: 'Italian', en: 'English' };

/**
 * The `language` field comes from Meetup and GDG and is not always right.
 * `null` hides the language when the page text contradicts the field.
 */
const LANGUAGE_OVERRIDE: Record<string, string | null> = {
  // Marked Italian, but the whole announcement is in English. The spoken language is unknown.
  'meetup-251010080': null,
  // Marked English, but the announcement, speakers and agenda are in Italian.
  'meetup-294267997': 'it',
};

/** Spoken language of an event, or null when the data is not reliable. */
export const eventLanguage = (e: CommunityEvent): string | null =>
  e.id in LANGUAGE_OVERRIDE ? LANGUAGE_OVERRIDE[e.id] : e.language || null;

const IT_WORDS = new Set(
  'il lo la gli le di del della dello dei delle degli che per con una uno sono siamo questo questa questi nostro nostra nel nella nei sul sulla dal dalla alla alle agli tra non e è più ci vi anche ma quando dove'.split(
    ' ',
  ),
);
const EN_WORDS = new Set(
  'the of and to for with is are we our this that you your will be from how what about an in on at it can by'.split(' '),
);

/**
 * "it" when a text is clearly Italian, otherwise undefined (the page is English).
 * Used for lang attributes, so a mixed or unclear text stays unmarked.
 */
export function italianLang(text?: string | null): 'it' | undefined {
  if (!text) return undefined;
  const words = text.toLowerCase().match(/[a-zàèéìòù]+/g) ?? [];
  let it = 0;
  let en = 0;
  for (const w of words) {
    if (EN_WORDS.has(w)) en += 1;
    else if (IT_WORDS.has(w)) it += 1;
  }
  return it >= 2 && it >= en * 2 ? 'it' : undefined;
}

/** "A", "A and B", "A, B and C". */
export function listText(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

/** Colours for DevFest tracks, by name, so a track keeps its colour every year. Red is DevFest's own colour. */
const TRACK_COLOR: Record<string, string> = {
  Talk: 'blue',
  Nexus: 'blue',
  Coworking: 'green',
  Workshop: 'amber',
  'Secret Track': 'violet',
};
const TRACK_FALLBACK = ['blue', 'green', 'amber', 'violet', 'teal'];
export function trackColor(track?: string | null): string {
  if (!track) return 'blue';
  if (TRACK_COLOR[track]) return TRACK_COLOR[track];
  let h = 0;
  for (const ch of track) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TRACK_FALLBACK[h % TRACK_FALLBACK.length];
}

// ---- timeline --------------------------------------------------------------

export interface TimelineItem {
  date: string;
  title: string;
  group: Group;
  href: string;
  venue?: string;
}

export function timelineItems(): TimelineItem[] {
  const items: TimelineItem[] = allEvents.map((e) => ({
    date: e.date,
    title: e.title,
    group: groupOf(e.kind, e.format),
    href: eventPath(e),
    venue: e.venue ? [e.venue.name, e.venue.city].filter(Boolean).join(', ') : e.format === 'online' ? 'Online' : 'Milan',
  }));
  for (const ed of heldEditions) {
    items.push({
      date: ed.date!,
      title: ed.name,
      group: 'devfest',
      href: editionPath(ed),
      venue: ed.venue ? [ed.venue.name, ed.venue.city].filter(Boolean).join(', ') : 'Milan',
    });
  }
  return items.sort((a, b) => a.date.localeCompare(b.date));
}

// ---- speakers --------------------------------------------------------------

/** The same person under different spellings in the Meetup and Sessionize exports, so each is counted once. */
const SPEAKER_ALIAS: Record<string, string> = {
  'Giovanna Galleno': 'Giovanna Galleno Malaga',
  'Giovanna Reggina Galleno Malaga': 'Giovanna Galleno Malaga',
};
export const speakerName = (name: string) => SPEAKER_ALIAS[name.trim()] ?? name.trim();

/** Sessions by start time, then in the edition's track order. */
export function orderedSessions(ed: Edition): Session[] {
  const tracks = ed.tracks ?? [];
  return [...ed.sessions].sort(
    (a, b) =>
      (a.start ?? '').localeCompare(b.start ?? '') ||
      tracks.indexOf(a.track ?? '') - tracks.indexOf(b.track ?? '') ||
      a.title.localeCompare(b.title),
  );
}

/** One anchor per session, so a talk can be linked and cited: /devfest/2026/#talk-title. */
export function sessionIds(ed: Edition): Map<Session, string> {
  const used = new Set<string>();
  const ids = new Map<Session, string>();
  for (const s of orderedSessions(ed)) {
    const base = slugify(s.title) || 'session';
    let id = base;
    for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
    used.add(id);
    ids.set(s, id);
  }
  return ids;
}

// ---- numbers ---------------------------------------------------------------

export const FOUNDED_YEAR = community.history.foundedYear;

/**
 * Events held so far, counting DevFest editions. `events` includes the ones another chapter
 * ran with us (`cohosted`), so copy must say "organized or co-organized".
 * `speakers` is the exact number of distinct people, see speakerName().
 */
export function stats() {
  const past = allEvents.filter((e) => !isUpcoming(e));
  const speakerNames = new Set<string>();
  for (const e of past) e.speakers.forEach((s) => speakerNames.add(speakerName(s.name)));
  for (const ed of pastEditions) ed.speakers.forEach((s) => speakerNames.add(speakerName(s.name)));
  return {
    events: past.length + pastEditions.length,
    cohosted: past.filter((e) => e.cohosted).length,
    editions: pastEditions.length,
    speakers: speakerNames.size,
  };
}

/** Rounds down to two significant digits: 1149 -> 1100, 878 -> 870. */
const floor2 = (n: number) => {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1);
  return Math.floor(n / step) * step;
};
const fmtNum = (n: number) => n.toLocaleString('en-US');

/**
 * Community size. The Meetup and GDG member lists overlap, so we never add them up.
 * `text` is ready for copy, e.g. "1,100+ members on Meetup and 870+ on the GDG platform".
 */
export function memberFigures() {
  const meetup = community.stats.meetupMembers;
  const gdg = community.stats.gdgPlatformMembers;
  return {
    meetup,
    gdg,
    meetupLabel: `${fmtNum(floor2(meetup))}+`,
    gdgLabel: `${fmtNum(floor2(gdg))}+`,
    largestLabel: `${fmtNum(floor2(Math.max(meetup, gdg)))}+`,
    /** "November 2026": when the two counts were read. */
    asOf: formatMonthYearEn(community.stats.asOf),
    text: `${fmtNum(floor2(meetup))}+ members on Meetup and ${fmtNum(floor2(gdg))}+ on the GDG platform`,
  };
}
/** Short community-size sentence for components that cannot compute it (e.g. OrganizerCall). */
export const COMMUNITY_SIZE_TEXT = memberFigures().text;

/** "462 registered (300 seats)", or null when the data is missing. Check-ins are never shown. */
export function attendanceText(ed: Edition): string | null {
  if (typeof ed.rsvp !== 'number') return null;
  return `${fmtNum(ed.rsvp)} registered${ed.seats ? ` (${fmtNum(ed.seats)} seats)` : ''}`;
}

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const numberWord = (n: number) => NUMBER_WORDS[n] ?? String(n);

/** The latest DevFest that already took place and has registration figures. */
export const latestAttendedEdition = pastEditions.find((e) => typeof e.rsvp === 'number') ?? null;

/**
 * Registrations at our evening meetups in the given years: in person, our own or joint events,
 * not hackathons, booths or all-day conferences.
 */
export function meetupSizes(fromYear: number) {
  const rows = pastEvents.filter((e) => {
    if (Number(e.date.slice(0, 4)) < fromYear) return false;
    if (e.format !== 'in-person') return false;
    if (!['meetup', 'cross-community', 'watch-party'].includes(e.kind)) return false;
    const t = timeOf(e.start);
    if (t && t < '17:00') return false;
    return typeof e.stats?.registered === 'number';
  });
  const regs = rows.map((e) => e.stats!.registered!).sort((a, b) => a - b);
  if (regs.length === 0) return null;
  const mid = Math.floor(regs.length / 2);
  const median = regs.length % 2 ? regs[mid] : Math.round((regs[mid - 1] + regs[mid]) / 2);
  const lastYear = Math.max(...rows.map((e) => Number(e.date.slice(0, 4))));
  return {
    count: regs.length,
    min: regs[0],
    max: regs.at(-1)!,
    median,
    fromYear,
    lastYear,
  };
}

/** Venue names in the data, grouped by the company or place that hosted us. */
const VENUE_HOST: [RegExp, string][] = [
  [/^google/i, 'Google'],
  [/luiss/i, 'LUISS Hub'],
  [/bip|business integration partners/i, 'BIP'],
  [/talent garden/i, 'Talent Garden'],
  [/autogrill|avolta/i, 'Avolta (Autogrill)'],
  [/mia-platform/i, 'Mia-Platform'],
];
const venueHost = (name: string) => VENUE_HOST.find(([re]) => re.test(name))?.[1] ?? name;

// Events we attended or that were not hosted for us: a conference booth and Google's own summit.
const NOT_HOSTED = new Set(['gdg-google-cloud-summit-milan']);

/** Companies and places that hosted our in-person events, most frequent first. */
export function venueHosts(): { name: string; count: number; first: number; last: number }[] {
  const map = new Map<string, { name: string; count: number; first: number; last: number }>();
  for (const e of pastEvents) {
    if (!e.venue || e.format === 'online' || e.kind === 'community-booth' || NOT_HOSTED.has(e.id)) continue;
    const name = venueHost(e.venue.name);
    const y = Number(e.date.slice(0, 4));
    const row = map.get(name) ?? { name, count: 0, first: y, last: y };
    row.count += 1;
    row.first = Math.min(row.first, y);
    row.last = Math.max(row.last, y);
    map.set(name, row);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || b.last - a.last || a.name.localeCompare(b.name));
}

/** Years given as text: [2022, 2024, 2025, 2026] -> "in 2022 and every year since 2024". */
function yearsText(years: number[], latest: number): string {
  const ys = [...new Set(years)].sort((a, b) => a - b);
  let runStart = ys.length;
  while (runStart > 0 && ys[runStart - 1] === latest - (ys.length - runStart)) runStart -= 1;
  const run = ys.slice(runStart);
  const single = ys.slice(0, runStart).map(String);
  const parts = [...single];
  if (run.length >= 2) parts.push(`every year since ${run[0]}`);
  else parts.push(...run.map(String));
  return `in ${listText(parts)}`;
}

/** DevFest Milano history, written from the data. */
export function devfestHistory() {
  const held = [...heldEditions].map((e) => e.year).sort((a, b) => a - b);
  const latest = held.at(-1) ?? 0;
  const first = held[0] ?? 0;
  const everyYear = held.length > 1 && held.every((y, i) => y === first + i);
  const missing = missingEditions.map((e) => e.year).sort((a, b) => a - b);
  const partnerYears = heldEditions.filter((e) => e.organizers.includes('GDG Milano')).map((e) => e.year);
  const runs = everyYear
    ? `DevFest Milano has run every year since ${first}`
    : `DevFest Milano editions are documented for ${listText(held.map(String))}`;
  const earlier = missing.length
    ? ` (earlier editions in ${listText(missing.map(String))} are being documented)`
    : '';
  const partner = partnerYears.length ? `GDG Milano co-organized it ${yearsText(partnerYears, latest)}.` : '';
  return {
    first,
    latest,
    missing,
    sentence: `${runs}${earlier}.`,
    partner,
  };
}

// ---- photos ----------------------------------------------------------------

import photosJson from '../../data/photos.json';

export interface Photo {
  group: string;
  src: string;
  thumb: string;
  width: number;
  height: number;
  album: string;
  takenAt: string;
}
export interface PhotoItem extends Photo {
  alt: string;
}

const photoRows = photosJson as Photo[];

const GENERIC_ALT = [
  'Two screens showing the GDG Cloud Milano logo at DevFest 2023',
  'GDG Cloud Milano roll-up banner',
  'Light box sign reading Google Developer Groups',
  'Name badges and stickers on a table, with a rubber duck',
  'Attendees standing together at DevFest Milano 2025',
  'Two people talking at a table with a laptop',
  'Attendees listening to a talk',
  'Someone working on a laptop next to a GDG Cloud Milano banner',
  'A woman standing next to a GDG Cloud Milano banner',
  'Attendees talking after a session at DevFest Milano 2026',
  'A man in a Google Cloud T-shirt posing for a photo',
];

const PHOTO_GROUP_TITLE: Record<string, string> = {
  'devfest-2022': 'DevFest Milano 2022',
  'devfest-2023': 'DevFest Milano 2023',
  'devfest-2024': 'DevFest Milano 2024',
  'devfest-2025': 'DevFest Milano 2025',
  'devfest-2026': 'DevFest Milano 2026',
  'gdg-gemini-mcp-chrome-devtools': 'Gemini, MCP and Chrome DevTools meetup',
  'gdg-summit-emea-2025': 'GDG Summit EMEA 2025',
  'io-connect-berlin-2024': 'Google I/O Connect Berlin 2024',
  'io-connect-amsterdam-2023': 'Google I/O Connect Amsterdam 2023',
  'gdg-leads-summit-2022': 'GDG Leads Summit, Turin 2022',
  generic: 'Community moments',
};
export const photoGroupTitle = (group: string) => PHOTO_GROUP_TITLE[group] ?? group;

export function photosOf(group: string): PhotoItem[] {
  const rows = photoRows.filter((p) => p.group === group);
  const title = photoGroupTitle(group);
  return rows.map((p, i) => ({
    ...p,
    alt: group === 'generic' ? (GENERIC_ALT[i] ?? title) : `${title}, photo ${i + 1} of ${rows.length}`,
  }));
}

/** Gallery sections on /photos/, in reading order. */
export const PHOTO_SECTIONS: { id: string; title: string; intro: string; groups: string[] }[] = [
  {
    id: 'devfest',
    title: 'DevFest Milano',
    intro: (() => {
      const years = [...new Set(photoRows.map((p) => p.group.match(/^devfest-(\d{4})$/)?.[1]).filter(Boolean))].sort();
      return years.length > 1
        ? `Our annual conference, editions from ${years[0]} to ${years.at(-1)}.`
        : 'Our annual conference.';
    })(),
    groups: ['devfest-2026', 'devfest-2025', 'devfest-2024', 'devfest-2023', 'devfest-2022'],
  },
  {
    id: 'meetups',
    title: 'Meetups',
    intro: 'Evening meetups with speakers and live demos.',
    groups: ['gdg-gemini-mcp-chrome-devtools'],
  },
  {
    id: 'out-and-about',
    title: 'Out and about',
    intro: 'Our organizers at GDG and Google events across Europe.',
    groups: ['gdg-summit-emea-2025', 'io-connect-berlin-2024', 'io-connect-amsterdam-2023', 'gdg-leads-summit-2022'],
  },
  {
    id: 'moments',
    title: 'Community moments',
    intro: 'Details from our events: banners, badges and conversations.',
    groups: ['generic'],
  },
].filter((s) => s.groups.some((g) => photoRows.some((p) => p.group === g)));

export const photoCount = photoRows.length;

/**
 * The DevFest call for speakers, for the latest edition in the data.
 * If that edition has no call yet, `announced` is false: we never fall back to an older call.
 */
export function devfestCfp():
  | { announced: true; url: string; opened: string; closed: string; open: boolean; closedAlready: boolean; year: number }
  | { announced: false; open: false; year: number }
  | null {
  const latest = [...editions].sort((a, b) => b.year - a.year)[0];
  if (!latest) return null;
  if (!latest.cfp) return { announced: false, open: false, year: latest.year };
  const open = today >= latest.cfp.opened && today <= latest.cfp.closed;
  return { announced: true, ...latest.cfp, open, closedAlready: today > latest.cfp.closed, year: latest.year };
}

// ---- calendar --------------------------------------------------------------

export const SITE_URL = `https://${community.domain}`;

export interface CalendarEntry {
  uid: string;
  title: string;
  /** First day, YYYY-MM-DD. */
  date: string;
  /** Last day, YYYY-MM-DD. */
  endDate: string;
  /** Local Milan times, HH:MM. Without a start time the entry is an all-day event. */
  start?: string;
  end?: string;
  location?: string;
  url: string;
  registerUrl: string;
}

/** Date part of an ISO value ("2024-04-21T06:00:00+02:00" -> "2024-04-21"), if it has one. */
const datePart = (v?: string) => (v && v.includes('T') ? v.slice(0, 10) : undefined);

export function eventCalendarEntry(e: CommunityEvent): CalendarEntry {
  const start = timeOf(e.start) ?? undefined;
  const end = timeOf(e.end) ?? undefined;
  return {
    uid: `${e.id}@${community.domain}`,
    title: e.title,
    date: e.date,
    endDate: datePart(e.end) ?? e.endDate ?? e.date,
    start,
    end: start ? end : undefined,
    location: e.venue
      ? [e.venue.name, e.venue.address, e.venue.city].filter(Boolean).join(', ')
      : e.format === 'online'
        ? 'Online'
        : undefined,
    url: `${SITE_URL}${eventPath(e)}`,
    registerUrl: registrationUrl(e),
  };
}

export function editionCalendarEntry(ed: Edition): CalendarEntry {
  return {
    uid: `${ed.id}@${community.domain}`,
    title: ed.name,
    date: ed.date!,
    endDate: ed.date!,
    start: ed.start,
    end: ed.start ? ed.end : undefined,
    location: ed.venue ? [ed.venue.name, ed.venue.address, ed.venue.city].filter(Boolean).join(', ') : undefined,
    url: `${SITE_URL}${editionPath(ed)}`,
    registerUrl: editionRegistrationUrl(ed),
  };
}

export const upcomingCalendarEntries = (): CalendarEntry[] =>
  upcomingItems.map((i) => (i.type === 'event' ? eventCalendarEntry(i.event) : editionCalendarEntry(i.edition)));

/**
 * The subscription feed: the last twelve months plus everything upcoming, oldest first.
 * Past events stay in, so the feed is never an empty file and a new subscriber sees the rhythm.
 */
export function feedCalendarEntries(): CalendarEntry[] {
  const from = `${Number(today.slice(0, 4)) - 1}${today.slice(4)}`;
  const rows: { key: string; entry: CalendarEntry }[] = [
    ...allEvents.filter((e) => (e.endDate ?? e.date) >= from).map((e) => ({ key: startKey(e), entry: eventCalendarEntry(e) })),
    ...heldEditions
      .filter((e) => e.date! >= from)
      .map((e) => ({ key: `${e.date} ${e.start ?? ''}`, entry: editionCalendarEntry(e) })),
  ];
  return rows.sort((a, b) => a.key.localeCompare(b.key)).map((r) => r.entry);
}

const compactDate = (d: string) => d.replaceAll('-', '');
const compactTime = (t: string) => `${t.replace(':', '')}00`;
const nextDay = (d: string) => new Date(utc(d).getTime() + MS_PER_DAY).toISOString().slice(0, 10);

/** Escapes a TEXT value (RFC 5545, 3.3.11). */
const icsText = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Folds a content line at 75 octets (RFC 5545, 3.1), never splitting a UTF-8 character. */
function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = '';
  let size = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // continuation lines start with a space
    if (size + n > limit) {
      out.push(cur);
      cur = '';
      size = 0;
    }
    cur += ch;
    size += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}

// Central European Time with the EU daylight saving rules.
const VTIMEZONE_ROME = [
  'BEGIN:VTIMEZONE',
  'TZID:Europe/Rome',
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0200',
  'TZNAME:CEST',
  'DTSTART:19700329T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0200',
  'TZOFFSETTO:+0100',
  'TZNAME:CET',
  'DTSTART:19701025T030000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'END:VTIMEZONE',
];

/** Adds two hours to "HH:MM", for entries with a start but no end time. */
const plusTwoHours = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return `${String(Math.min(h + 2, 23)).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

/** A complete iCalendar file with CRLF line endings. It holds no personal data. */
export function toIcs(entries: CalendarEntry[], name: string): string {
  const stamp = `${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${community.name}//${community.domain}//EN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsText(name)}`,
    'X-WR-TIMEZONE:Europe/Rome',
    ...VTIMEZONE_ROME,
  ];
  for (const e of entries) {
    lines.push('BEGIN:VEVENT', `UID:${e.uid}`, `DTSTAMP:${stamp}`);
    if (e.start) {
      const end = e.end ?? plusTwoHours(e.start);
      lines.push(`DTSTART;TZID=Europe/Rome:${compactDate(e.date)}T${compactTime(e.start)}`);
      lines.push(`DTEND;TZID=Europe/Rome:${compactDate(e.endDate)}T${compactTime(end)}`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${compactDate(e.date)}`);
      lines.push(`DTEND;VALUE=DATE:${compactDate(nextDay(e.endDate))}`);
    }
    lines.push(`SUMMARY:${icsText(e.title)}`);
    if (e.location) lines.push(`LOCATION:${icsText(e.location)}`);
    lines.push(`DESCRIPTION:${icsText(`Free to attend. Register: ${e.registerUrl}\nDetails: ${e.url}`)}`);
    lines.push(`URL:${e.url}`);
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return `${lines.map(fold).join('\r\n')}\r\n`;
}

/** "Add to Google Calendar" link for one entry. */
export function googleCalendarUrl(e: CalendarEntry): string {
  const dates = e.start
    ? `${compactDate(e.date)}T${compactTime(e.start)}/${compactDate(e.endDate)}T${compactTime(e.end ?? plusTwoHours(e.start))}`
    : `${compactDate(e.date)}/${compactDate(nextDay(e.endDate))}`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates,
    ctz: 'Europe/Rome',
    details: `Free to attend. Register: ${e.registerUrl}\nDetails: ${e.url}`,
    ...(e.location ? { location: e.location } : {}),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export const CALENDAR_FEED_PATH = '/events.ics';
/** Subscription links: the calendar app keeps the feed up to date, unlike a downloaded file. */
export const CALENDAR_WEBCAL_URL = `webcal://${community.domain}${CALENDAR_FEED_PATH}`;
export const CALENDAR_GOOGLE_URL = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(CALENDAR_WEBCAL_URL)}`;
export const eventIcsPath = (e: CommunityEvent) => `/events/${eventSlug(e)}.ics`;
export const editionIcsPath = (e: Edition) => `/devfest/${e.year}.ics`;

// ---- full albums on Google Photos ------------------------------------------

import photoAlbumsJson from '../../data/photo-albums.json';

export interface PhotoAlbumLink {
  label: string;
  url: string;
}

/** Links to the complete albums for a photo group. Empty when there are none. */
export const photoAlbumsOf = (group: string): PhotoAlbumLink[] =>
  (photoAlbumsJson as { group: string; albums: PhotoAlbumLink[] }[]).find((a) => a.group === group)?.albums ?? [];

