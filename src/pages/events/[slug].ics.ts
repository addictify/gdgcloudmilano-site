import type { APIRoute, GetStaticPaths } from 'astro';
import { eventCalendarEntry, eventSlug, toIcs, upcomingEvents, type CommunityEvent } from '../../lib/data';

// One calendar file per upcoming event, linked from its page as "Add to calendar".
export const prerender = true;

export const getStaticPaths = (() =>
  upcomingEvents.map((event) => ({ params: { slug: eventSlug(event) }, props: { event } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const event = (props as { event: CommunityEvent }).event;
  return new Response(toIcs([eventCalendarEntry(event)], event.title), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
