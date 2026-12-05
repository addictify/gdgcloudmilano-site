import type { APIRoute } from 'astro';
import { community, toIcs, upcomingCalendarEntries } from '../lib/data';

// Built with the site: every upcoming event and DevFest edition with a date.
export const prerender = true;

export const GET: APIRoute = () =>
  new Response(toIcs(upcomingCalendarEntries(), `${community.name} events`), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
