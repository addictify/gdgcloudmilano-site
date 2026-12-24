import type { APIRoute, GetStaticPaths } from 'astro';
import {
  allEvents,
  heldEditions,
  eventSlug,
  formatDateEn,
  formatRangeEn,
  groupOf,
  KIND_LABEL_EN,
  FOUNDED_YEAR,
  type CommunityEvent,
} from '../../lib/data';
import { allSpeakers, sessionCount } from '../../lib/talks';
import { renderCard, type Card } from '../../lib/og';

export const prerender = true;

/** Two names fit on the card; a longer list says how many there are. */
const speakersFact = (e: CommunityEvent) =>
  e.speakers.length > 2 ? `${e.speakers.length} speakers` : e.speakers.map((s) => s.name).join(', ');

export const getStaticPaths = (() => {
  const cards: { path: string; card: Card }[] = [
    ...allEvents.map((e) => ({
      path: `events/${eventSlug(e)}`,
      card: {
        kind: KIND_LABEL_EN[e.kind] ?? e.kind,
        group: groupOf(e.kind, e.format),
        title: e.title,
        facts: [
          formatRangeEn(e.date, e.endDate),
          speakersFact(e),
          e.venue?.name ?? (e.format === 'online' && e.kind !== 'webinar' ? 'Online' : ''),
        ].filter(Boolean),
      },
    })),
    ...heldEditions.map((ed) => ({
      path: `devfest/${ed.year}`,
      card: {
        kind: 'Annual conference',
        group: 'devfest' as const,
        title: ed.name,
        facts: [
          formatDateEn(ed.date!),
          ed.sessions.length ? `${ed.sessions.length} sessions, ${ed.speakers.length} speakers` : '',
          ed.venue?.name ?? '',
        ].filter(Boolean),
      },
    })),
    {
      path: 'talks',
      card: {
        kind: `Since ${FOUNDED_YEAR}`,
        title: 'Talks and speakers',
        facts: [`${allSpeakers.length} speakers`, `${sessionCount} DevFest Milano sessions`],
      },
    },
  ];
  return cards.map(({ path, card }) => ({ params: { card: path }, props: { card } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ card: Card }> = async ({ props }) =>
  new Response(await renderCard(props.card), { headers: { 'Content-Type': 'image/png' } });
