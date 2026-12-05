import communityJson from '../../data/community.json';
import eventsJson from '../../data/events.json';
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
  source: string;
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
  rsvp?: number;
  seats?: number;
  speakersDinner?: { date: string; time: string; venue: string };
  links?: { site?: string; gdg?: string; meetup?: string; linkedin?: string };
  cfp?: { opened: string; closed: string; url: string };
  schedule?: { start: string; end: string; title: string }[];
  sessions: Session[];
  speakers: Speaker[];
}

const events = eventsJson as unknown as CommunityEvent[];
const editions = devfestJson as unknown as Edition[];

/** Where people register. Every call to action points here. */
export const REGISTRATION_URL = community.registrationUrl;

// ---- dates -----------------------------------------------------------------

const MS_PER_DAY = 86_400_000;
const dateFmt = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayMonthFmt = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const shortFmt = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const weekdayFmt = new Intl.DateTimeFormat('it-IT', { weekday: 'long', timeZone: 'UTC' });

const dateFmtEn = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const dayMonthFmtEn = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const shortFmtEn = new Intl.DateTimeFormat('en-US', { day: '2-digit', month: 'short', timeZone: 'UTC' });
const weekdayFmtEn = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' });

const utc = (d: string) => new Date(`${d}T00:00:00Z`);
export const formatDate = (d: string) => dateFmt.format(utc(d));
export const formatShort = (d: string) => shortFmt.format(utc(d)).replace('.', '');
export const formatWeekday = (d: string) => weekdayFmt.format(utc(d));

export const formatDateEn = (d: string) => dateFmtEn.format(utc(d));
export const formatShortEn = (d: string) => shortFmtEn.format(utc(d));
export const formatWeekdayEn = (d: string) => weekdayFmtEn.format(utc(d));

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
  if (s.getUTCMonth() === e.getUTCMonth() && s.getUTCFullYear() === e.getUTCFullYear()) {
    return `${dayMonthFmtEn.format(s)}–${e.getUTCDate()}, ${e.getUTCFullYear()}`;
  }
  return `${dayMonthFmtEn.format(s)} – ${dateFmtEn.format(e)}`;
}

/** "2018-06-12T18:30:00+02:00" -> "18:30"; "09:45" stays as is. */
export function timeOf(value?: string): string | null {
  if (!value) return null;
  return value.includes('T') ? value.slice(11, 16) : value;
}

/** Today in YYYY-MM-DD, taken at build time. The site is rebuilt every day. */
export const today = new Date(Date.now() - (new Date().getTimezoneOffset() * 60_000)).toISOString().slice(0, 10);
export const daysUntil = (d: string) => Math.ceil((utc(d).getTime() - utc(today).getTime()) / MS_PER_DAY);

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

export const eventSlug = (e: CommunityEvent) => `${e.date}-${slugify(e.title)}`;
export const eventPath = (e: CommunityEvent) => `/eventi/${eventSlug(e)}/`;
export const editionPath = (e: Edition) => `/devfest/${e.year}/`;

export const isUpcoming = (e: { date: string; endDate?: string }) => (e.endDate ?? e.date) >= today;

export const allEvents = [...events].sort((a, b) => a.date.localeCompare(b.date));
export const upcomingEvents = allEvents.filter(isUpcoming);
export const pastEvents = allEvents.filter((e) => !isUpcoming(e)).reverse();

export const allEditions = [...editions].sort((a, b) => b.year - a.year);
export const heldEditions = allEditions.filter((e) => e.date);
export const missingEditions = allEditions.filter((e) => !e.date);

export const edition = (year: number | string) => editions.find((e) => String(e.year) === String(year));

/** The next DevFest that is still ahead of us, if any. */
export const upcomingEdition = heldEditions.filter((e) => e.date! >= today).at(-1) ?? null;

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

// ---- numbers ---------------------------------------------------------------

export const FOUNDED_YEAR = community.history.foundedYear;

export function stats() {
  const speakerNames = new Set<string>();
  for (const e of allEvents) e.speakers.forEach((s) => speakerNames.add(s.name));
  for (const ed of heldEditions) ed.speakers.forEach((s) => speakerNames.add(s.name));
  const heldEvents = allEvents.filter((e) => !isUpcoming(e)).length + heldEditions.filter((e) => e.date! < today).length;
  return { events: heldEvents, editions: heldEditions.filter((e) => e.date! < today).length, speakers: speakerNames.size };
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
    intro: 'Our annual conference, from the first edition in 2022 to 2026.',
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

// ---- full albums on Google Photos ------------------------------------------

import photoAlbumsJson from '../../data/photo-albums.json';

export interface PhotoAlbumLink {
  label: string;
  url: string;
}

/** Links to the complete albums for a photo group. Empty when there are none. */
export const photoAlbumsOf = (group: string): PhotoAlbumLink[] =>
  (photoAlbumsJson as { group: string; albums: PhotoAlbumLink[] }[]).find((a) => a.group === group)?.albums ?? [];


/** The DevFest call for speakers on Sessionize: open now, or the most recent one. */
export function devfestCfp(): { url: string; opened: string; closed: string; open: boolean; year: number } | null {
  const withCfp = editions.filter((e) => e.cfp).sort((a, b) => b.year - a.year);
  const latest = withCfp[0];
  if (!latest?.cfp) return null;
  const open = today >= latest.cfp.opened && today <= latest.cfp.closed;
  return { ...latest.cfp, open, year: latest.year };
}
