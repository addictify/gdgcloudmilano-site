// The record of who spoke, built from data/events.json and data/devfest.json for /talks/, the home page
// and the event pages. A "talk" is one DevFest session, or one event with named speakers (for those the
// data holds a title for the event, not for each speaker).
import {
  pastEvents,
  pastEditions,
  eventPath,
  editionPath,
  sessionIds,
  groupOf,
  slugify,
  speakerName,
  searchWords,
  KIND_LABEL_EN,
  type Group,
} from './data';

export interface Topic {
  id: string;
  label: string;
}

// Matched against the title and the speaker's own Sessionize tags only. Descriptions mention too many
// products in passing to say what a talk is about.
const TOPICS: (Topic & { re: RegExp })[] = [
  { id: 'agents', label: 'AI agents', re: /\bagent(s|ic|ico|i)?\b|\bmcp\b|\badk\b|minions ai|vibe ?coding/i },
  {
    id: 'gemini',
    label: 'Gemini and LLMs',
    re: /gemini|gemma|\bllms?\b|\brag\b|\bgen(erative)? ?ai\b|langchain|ui generativa|fine-tune/i,
  },
  {
    id: 'ml',
    label: 'Machine learning',
    re: /machine learning|automl|vertex ai|mlops|\bml\b|ml-kit|predictor|dialogflow|ai platform/i,
  },
  {
    id: 'devops',
    label: 'Kubernetes and DevOps',
    re: /kubernetes|anthos|service mesh|dockerfile|devops|ci\/cd|infrastructure as code|without infrastructure|infrastruttura cloud|continuous delivery|cloud native|cloud foundation|platform engineer|observability|osservabilit|finops/i,
  },
  { id: 'mobile', label: 'Android and mobile', re: /android|flutter|kotlin|jetpack|mobile|on-device/i },
  {
    id: 'web',
    label: 'Web and accessibility',
    re: /\bweb\b|node\.js|\bcss\b|\bpwa\b|chrome|webassembly|a11y|accessib/i,
  },
  {
    id: 'serverless',
    label: 'Serverless and Firebase',
    re: /serverless|firebase|firestore|cloud tasks|cloud workflow/i,
  },
  { id: 'data', label: 'Data', re: /big ?query|datasets?|nosql|mongodb|knowledge graph|\bdata\b/i },
  { id: 'testing', label: 'Testing', re: /\btest(ing|s)?\b|bug bash/i },
  { id: 'security', label: 'Security', re: /security|sensitive info|supply chain|risk framework|fraud/i },
  { id: 'careers', label: 'Careers and teams', re: /career|a manager|tech lead|impostor|soft skills/i },
];

export interface Talk {
  title: string;
  href: string;
  date: string;
  year: number;
  group: Group;
  /** Where it was given: "DevFest Milano 2026", or "Meetup, Google Italia". */
  context: string;
  /** Names as counted, see speakerName(). */
  speakers: string[];
  topics: string[];
  /** Lower-case words for the search on /talks/. */
  search: string;
}

/** One event or edition a person spoke at. */
export interface Appearance {
  date: string;
  year: number;
  group: Group;
  label: string;
  href: string;
}

export interface SpeakerRecord {
  id: string;
  name: string;
  /** As given for the latest appearance that has one. */
  role?: string;
  talks: Talk[];
  appearances: Appearance[];
}

const topicsOf = (text: string) => TOPICS.filter((t) => t.re.test(text)).map((t) => t.id);
const clean = (names: string[]) => [...new Set(names.map(speakerName))];

const eventTalks: Talk[] = pastEvents
  .filter((e) => e.speakers.length > 0)
  .map((e) => ({
    title: e.title,
    href: eventPath(e),
    date: e.date,
    year: Number(e.date.slice(0, 4)),
    group: groupOf(e.kind, e.format),
    context: [KIND_LABEL_EN[e.kind] ?? e.kind, e.venue?.name].filter(Boolean).join(', '),
    speakers: clean(e.speakers.map((s) => s.name)),
    topics: topicsOf(e.title),
    search: `${e.title} ${e.venue?.name ?? ''} ${searchWords(e.summary)} ${searchWords(e.description)}`.toLowerCase(),
  }));

const sessionTalks: Talk[] = pastEditions.flatMap((ed) => {
  const ids = sessionIds(ed);
  return ed.sessions.map((s) => {
    const tags = (s.tags ?? []).join(' ');
    return {
      title: s.title,
      href: `${editionPath(ed)}#${ids.get(s)}`,
      date: ed.date!,
      year: Number(ed.date!.slice(0, 4)),
      group: 'devfest' as const,
      context: ed.name,
      speakers: clean(s.speakers),
      topics: topicsOf(`${s.title} ${tags}`),
      search: `${s.title} ${ed.name} ${tags} ${searchWords(s.description)}`.toLowerCase(),
    };
  });
});

/** Every past talk with a named speaker, newest first. */
export const allTalks: Talk[] = [...eventTalks, ...sessionTalks]
  .filter((t) => t.speakers.length > 0)
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

export const sessionCount = sessionTalks.length;
export const eventsWithSpeakers = eventTalks.length;

function buildSpeakers(): SpeakerRecord[] {
  // Newest first, so the first role found is the latest one.
  const sources = [
    ...pastEvents.map((e) => ({
      date: e.date,
      group: groupOf(e.kind, e.format),
      label: e.title,
      href: eventPath(e),
      people: e.speakers.map((s) => ({ name: s.name, role: s.role })),
    })),
    ...pastEditions.map((ed) => ({
      date: ed.date!,
      group: 'devfest' as const,
      label: ed.name,
      href: editionPath(ed),
      people: ed.speakers.map((s) => ({ name: s.name, role: s.tagline })),
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const map = new Map<string, SpeakerRecord>();
  for (const src of sources) {
    for (const person of src.people) {
      const name = speakerName(person.name);
      const rec = map.get(name) ?? { id: slugify(name), name, talks: [], appearances: [] };
      if (!rec.role && person.role?.trim()) rec.role = person.role.trim();
      if (!rec.appearances.some((a) => a.href === src.href)) {
        rec.appearances.push({
          date: src.date,
          year: Number(src.date.slice(0, 4)),
          group: src.group,
          label: src.label,
          href: src.href,
        });
      }
      map.set(name, rec);
    }
  }
  for (const talk of allTalks) for (const name of talk.speakers) map.get(name)?.talks.push(talk);
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
}

/** Everyone who spoke at a past event, A to Z by first name. */
export const allSpeakers = buildSpeakers();

/** Spoke at two or more events or editions, most appearances first. */
export const returningSpeakers = allSpeakers
  .filter((s) => s.appearances.length > 1)
  .sort(
    (a, b) =>
      b.appearances.length - a.appearances.length || b.appearances[0].date.localeCompare(a.appearances[0].date),
  );

const byName = new Map(allSpeakers.map((s) => [s.name, s]));
export const speakerRecord = (name: string) => byName.get(speakerName(name));
export const speakerPath = (s: SpeakerRecord) => `/talks/#${s.id}`;

/** Topics with the number of talks on each, most talks first. */
export const topicCounts: (Topic & { count: number })[] = TOPICS.map(({ id, label }) => ({
  id,
  label,
  count: allTalks.filter((t) => t.topics.includes(id)).length,
}))
  .filter((t) => t.count > 0)
  .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
