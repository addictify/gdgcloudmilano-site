import type { APIRoute, GetStaticPaths } from 'astro';
import { editionCalendarEntry, heldEditions, today, toIcs, type Edition } from '../../lib/data';

// One calendar file per upcoming DevFest edition, linked from its page as "Add to calendar".
export const prerender = true;

export const getStaticPaths = (() =>
  heldEditions
    .filter((e) => e.date! >= today)
    .map((edition) => ({ params: { year: String(edition.year) }, props: { edition } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const edition = (props as { edition: Edition }).edition;
  return new Response(toIcs([editionCalendarEntry(edition)], edition.name), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
