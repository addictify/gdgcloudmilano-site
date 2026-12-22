import type { APIRoute } from 'astro';
import { cliTxt } from '../lib/text';

// Built with the site, from the same data as the pages.
export const prerender = true;

export const GET: APIRoute = () =>
  new Response(cliTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
