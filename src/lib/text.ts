// Plain-text views of the site, built from the same data as the pages:
// /llms.txt for AI assistants and agents, /cli.txt for people who use curl.
import {
  community,
  SITE_URL,
  REGISTRATION_URL,
  CALENDAR_FEED_PATH,
  allEvents,
  pastEvents,
  heldEditions,
  pastEditions,
  upcomingItems,
  upcomingEdition,
  latestAttendedEdition,
  timelineItems,
  eventPath,
  editionPath,
  stats,
  devfestCfp,
  formatDateEn,
  formatMonthYearEn,
  numberWord,
  timeOf,
  today,
  type Edition,
} from './data';
import { allSpeakers, sessionCount, topicCounts } from './talks';

const fmt = (n: number) => n.toLocaleString('en-US');
const abs = (path: string) => `${SITE_URL}${path}`;
const venueLine = (e: Edition) => (e.venue ? [e.venue.name, e.venue.address, e.venue.city].filter(Boolean).join(', ') : '');

function nextLines(): { date: string; title: string; url: string; time?: string | null; venue?: string }[] {
  return upcomingItems.map((u) =>
    u.type === 'event'
      ? {
          date: u.event.date,
          title: u.event.title,
          url: abs(eventPath(u.event)),
          time: timeOf(u.event.start),
          venue: u.event.venue ? [u.event.venue.name, u.event.venue.city].filter(Boolean).join(', ') : undefined,
        }
      : {
          date: u.edition.date!,
          title: u.edition.name,
          url: abs(editionPath(u.edition)),
          time: u.edition.start,
          venue: venueLine(u.edition) || undefined,
        },
  );
}

function latestPast(): { date: string; title: string; url: string } | null {
  const rows = [
    ...pastEvents.slice(0, 1).map((e) => ({ date: e.date, title: e.title, url: abs(eventPath(e)) })),
    ...pastEditions.slice(0, 1).map((e) => ({ date: e.date!, title: e.name, url: abs(editionPath(e)) })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  return rows[0] ?? null;
}

/** /llms.txt, in the llmstxt.org layout: title, summary, facts, then sections of links. */
export function llmsTxt(): string {
  const s = stats();
  const m = community.stats;
  const latest = latestAttendedEdition;
  const cfp = devfestCfp();
  const first = community.history.firstEvent;
  const meetups = allEvents.length;
  const next = nextLines();

  const facts = [
    `First meetup: ${formatDateEn(first.date)}, at ${first.venue}. The group was first called Google Cloud Developer Community Milano (GCDC Milano).`,
    `${s.events} events organized or co-organized since ${community.history.foundedYear}: ${meetups} meetups, workshops, hackathons and watch parties, plus ${s.editions} editions of DevFest Milano. ${s.speakers} speakers.`,
    `Members: ${fmt(m.meetupMembers)} on Meetup and ${fmt(m.gdgPlatformMembers)} on the GDG platform (${formatMonthYearEn(m.asOf)}; the two lists overlap), ${fmt(m.telegramMembers)} in the Telegram group (${formatMonthYearEn(m.telegramMembersAsOf)}).`,
    'Events organized by GDG Cloud Milano are free. Registration is on gdg.community.dev. Talks are in Italian or English; each event page states the language.',
    ...(latest
      ? [
          `Latest DevFest Milano: ${formatDateEn(latest.date!)}, ${venueLine(latest)}. ${latest.sessions.length} sessions, ${latest.speakers.length} speakers${
            latest.tracks?.length ? `, ${numberWord(latest.tracks.length)} tracks` : ''
          }, ${latest.rsvp} registrations${latest.seats ? ` for ${latest.seats} seats` : ''}.${latest.theme ? ` Theme: "${latest.theme}".` : ''}`,
        ]
      : []),
    upcomingEdition?.date
      ? `Next DevFest Milano: ${formatDateEn(upcomingEdition.date)}${upcomingEdition.venue ? `, ${venueLine(upcomingEdition)}` : ''}.`
      : 'Next DevFest Milano: not announced yet.',
    next.length
      ? `Next event: ${formatDateEn(next[0].date)}${next[0].time ? `, ${next[0].time}` : ''}, ${next[0].title}${next[0].venue ? `, ${next[0].venue}` : ''}. ${next[0].url}`
      : 'Next event: none scheduled at the moment.',
    `Contact: ${community.links.email}. Public Telegram group: ${community.links.telegram}`,
    'The site is in English, with one Italian summary page. Many event descriptions are in Italian.',
  ];

  const editionLine = (e: Edition) => {
    const parts = [
      `${e.year === Number(e.date!.slice(0, 4)) ? '' : 'held '}${formatDateEn(e.date!)}`,
      e.venue?.name,
      e.sessions.length ? `${e.sessions.length} sessions` : '',
      typeof e.rsvp === 'number' ? `${e.rsvp} registrations` : '',
    ].filter(Boolean);
    return `- [${e.name}](${abs(editionPath(e))}): ${parts.join(', ')}`;
  };

  const cfpText = cfp?.announced
    ? cfp.open
      ? `${cfp.year} call open until ${formatDateEn(cfp.closed)}`
      : `${cfp.year} call: ${formatDateEn(cfp.opened)} to ${formatDateEn(cfp.closed)}, now closed`
    : 'next call not announced';
  const devfestSite = heldEditions.find((e) => e.links?.site)?.links?.site ?? community.links.devfestSite;

  return `# ${community.name}

> ${community.name} is an independent, volunteer-run Google Developer Group in Milan, Italy, for developers, DevOps engineers, IT pros and cloud architects who work with Google Cloud, data and AI. Active since ${community.history.foundedYear}. It runs free evening meetups, workshops, Cloud Study Jams, hackathons and the annual DevFest Milano conference. It is not affiliated with Google, the company.

Key facts (generated from the site data on ${formatDateEn(today)}):
${facts.map((f) => `- ${f}`).join('\n')}

## Community
- [About](${abs('/about/')}): what the group does, organizers, history, hosts and partners
- [FAQ](${abs('/faq/')}): short answers on joining, events, speaking, sponsoring and DevFest Milano
- [In italiano](${abs('/it/')}): Italian summary and FAQ
- [Join on the GDG platform](${REGISTRATION_URL}): membership and event registration (official source)
- [Become an organizer](${abs('/organizer/')}): volunteer roles

## Events
- [All events since ${community.history.foundedYear}](${abs('/events/')}): every meetup, workshop, hackathon and watch party, one page each with date, venue, language, speakers and description
- [Talks and speakers](${abs('/talks/')}): ${allSpeakers.length} speakers and their talks, including ${sessionCount} DevFest Milano sessions, by speaker and by topic (${topicCounts.map((t) => t.label).join(', ')})
- [Calendar feed](${abs(CALENDAR_FEED_PATH)}): iCalendar, the last twelve months and upcoming events

## DevFest Milano
- [DevFest Milano overview](${abs('/devfest/')}): all editions
${heldEditions.map(editionLine).join('\n')}${devfestSite ? `\n- [Official DevFest Milano site](${devfestSite}): logistics of the current edition` : ''}

## Take part
- [Propose a talk](${abs('/speaker/')}): meetup proposals all year; DevFest call for speakers on Sessionize (${cfpText})
- [Sponsor or host](${abs('/sponsor/')}): DevFest sponsorship and meetup venues

## Optional
- [Photos](${abs('/photos/')})
- [Privacy notice](${abs('/privacy/')})
- [Terminal view](${abs('/cli.txt')}): the same facts as plain text with an event timeline
`;
}

const SYMBOL: Record<string, string> = { devfest: '#', meetup: 'o', online: '~', other: '+' };

/** /cli.txt: the community in a terminal. 72 columns at most, plain ASCII except the bar blocks. */
export function cliTxt(): string {
  const s = stats();
  const m = community.stats;
  const next = nextLines();
  const last = latestPast();
  const items = timelineItems();
  const firstYear = Number(items[0].date.slice(0, 4));
  const lastYear = Number(items.at(-1)!.date.slice(0, 4));

  const rows: string[] = [];
  for (let y = firstYear; y <= lastYear; y += 1) {
    const inYear = items.filter((i) => i.date.startsWith(String(y)));
    const cells = Array.from({ length: 12 }, (_, mth) => {
      const here = inYear.filter((i) => Number(i.date.slice(5, 7)) === mth + 1);
      if (here.length === 0) return '.';
      if (here.some((i) => i.group === 'devfest')) return '#';
      return here.length > 1 ? String(Math.min(here.length, 9)) : SYMBOL[here[0].group];
    });
    rows.push(`  ${y}  ${cells.join(' ')}  ${String(inYear.length).padStart(3)}`);
  }

  const chart = [...pastEditions].filter((e) => typeof e.rsvp === 'number').reverse();
  const max = Math.max(...chart.map((e) => e.rsvp ?? 0), 1);
  const bars = chart.map((e) => {
    const width = Math.max(1, Math.round(((e.rsvp ?? 0) / max) * 30));
    return `  ${e.year}  ${'█'.repeat(width)} ${e.rsvp}`;
  });

  const nextBlock = next.length
    ? next
        .slice(0, 3)
        .map((n) => `  ${formatDateEn(n.date)}${n.time ? ` ${n.time}` : ''}  ${n.title}\n${n.venue ? `      ${n.venue}\n` : ''}      ${n.url}`)
        .join('\n')
    : `  Nothing scheduled right now.${last ? `\n  Latest: ${formatDateEn(last.date)}  ${last.title}\n      ${last.url}` : ''}`;

  return `
  ${community.name}
  ${community.tagline}
  Free meetups, workshops and DevFest Milano. Run by volunteers since ${community.history.foundedYear}.

  NEXT
${nextBlock}

  NUMBERS
  ${s.events} events   ${s.speakers} speakers   ${fmt(m.meetupMembers)} members on Meetup (${formatMonthYearEn(m.asOf)})

  TIMELINE     o meetup  ~ online  + hackathon and more  # DevFest
               a digit = that many events in the month

        J F M A M J J A S O N D  tot
${rows.join('\n')}

  DEVFEST MILANO, registrations per edition
${bars.join('\n')}

  JOIN
  Register for events   ${REGISTRATION_URL}
  Telegram (public)     ${community.links.telegram}
  Propose a talk        ${abs('/speaker/')}
  Host or sponsor       ${abs('/sponsor/')}
  Email                 ${community.links.email}

  All of it in a browser: ${SITE_URL}/
  Built ${today}. For AI agents: ${abs('/llms.txt')}

`;
}
