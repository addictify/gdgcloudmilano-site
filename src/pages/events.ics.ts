import type { APIRoute } from 'astro';
import { community, toIcs, feedCalendarEntries } from '../lib/data';

// Built with the site: the last twelve months plus every upcoming event and DevFest edition.
export const prerender = true;

export const GET: APIRoute = () =>
  new Response(toIcs(feedCalendarEntries(), `${community.name} events`), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
