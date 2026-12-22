// Vercel Routing Middleware (not Astro's src/middleware). It runs before the static files,
// which a rewrite in vercel.json does not: index.html would win.
// `curl gdgcloudmilano.it` gets the plain-text page; every other client gets the site.
import { next, rewrite } from '@vercel/functions';

export const config = { matcher: '/' };

const TERMINAL_CLIENT = /^(curl|Wget|HTTPie)\//i;

export default function middleware(request: Request) {
  return TERMINAL_CLIENT.test(request.headers.get('user-agent') ?? '')
    ? rewrite(new URL('/cli.txt', request.url))
    : next();
}
