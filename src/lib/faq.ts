// Questions and answers for /faq/ (English) and /it/ (Italian), and for the FAQPage structured data.
// Every figure comes from data/*.json, so the answers stay right when the data changes.
// Answers are plain text: the same string is shown on the page and given to search and answer engines.
import {
  community,
  allEvents,
  pastEvents,
  pastEditions,
  upcomingEdition,
  latestAttendedEdition,
  stats,
  venueHosts,
  devfestCfp,
  devfestHistory,
  eventLanguage,
  formatDateEn,
  formatDate,
  formatMonthYearEn,
  formatMonthYearIt,
  listText,
  numberWord,
  timeOf,
  REGISTRATION_URL,
  type Edition,
} from './data';

export interface FaqItem {
  id: string;
  q: string;
  a: string;
  links?: { label: string; href: string }[];
}

const num = (n: number, locale: string) => n.toLocaleString(locale);
const listTextIt = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items.at(-1)}`;

const { events, speakers } = stats();
const latest = latestAttendedEdition;
const cfp = devfestCfp();
const hosts = venueHosts();
const editionsNewestFirst = pastEditions;
const email = community.links.email;
const telegram = community.links.telegram.replace('https://', '');
const gdg = REGISTRATION_URL.replace('https://', '').replace(/\/$/, '');

const members = community.stats;
const langCount = { it: 0, en: 0 };
for (const e of allEvents) {
  const l = eventLanguage(e);
  if (l === 'it' || l === 'en') langCount[l] += 1;
}

/** Most common start time of our in-person evening meetups since 2023, e.g. "18:30". */
const usualStart = (() => {
  const count = new Map<string, number>();
  for (const e of pastEvents) {
    if (e.format !== 'in-person' || !['meetup', 'cross-community'].includes(e.kind) || e.date < '2023') continue;
    const t = timeOf(e.start);
    if (t && t >= '17:00') count.set(t, (count.get(t) ?? 0) + 1);
  }
  return [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
})();

/** Events whose description links a YouTube stream. These are the only ones the data shows as streamed. */
const streamed = allEvents.filter((e) => /youtube\.com\/watch/i.test(e.description ?? ''));
const streamedOnline = streamed.filter((e) => e.format === 'online').length;
const REPORT_EMAIL = 'info+segnalazione@gdgcloudmilano.it';
const CONDUCT_URL = 'https://gdg.community.dev/participation-terms/';

const latestYear = pastEvents[0]?.date.slice(0, 4) ?? '';
const eventsInLatestYear =
  pastEvents.filter((e) => e.date.startsWith(latestYear)).length +
  pastEditions.filter((e) => e.date!.startsWith(latestYear)).length;

const venueOf = (e: Edition) => (e.venue ? [e.venue.name, e.venue.address].filter(Boolean).join(', ') : 'Milan');
const sponsorsOf = (e: Edition | null) => (e?.sponsors?.length ? e.sponsors.map((s) => s.name) : []);
const partnerYears = devfestHistory().partner;

export function faqEn(): FaqItem[] {
  const hostText = hosts
    .slice(0, 6)
    .map((h) => `${h.name} (${h.count} ${h.count === 1 ? 'event' : 'events'})`)
    .join(', ');
  const devfestVenue = latest?.venue
    ? ` DevFest Milano ${latest.year} was held at ${venueOf(latest)}${latest.venue.transit ? ` (${latest.venue.transit})` : ''}.`
    : '';
  const next = upcomingEdition;

  return [
    {
      id: 'what',
      q: 'What is GDG Cloud Milano?',
      a: `GDG Cloud Milano is a community in Milan for developers, DevOps engineers, IT pros and cloud architects who work with Google Cloud, from cloud computing to machine learning. It organizes meetups, workshops, Cloud Study Jams, hackathons and DevFest Milano. It is run by volunteers and has been active since ${community.history.foundedYear}.`,
      links: [{ label: 'About the community', href: '/about/' }],
    },
    {
      id: 'google',
      q: 'Is GDG Cloud Milano part of Google?',
      a: `No. ${community.disclaimer} It takes part in the Google Developer Groups program.`,
    },
    {
      id: 'free',
      q: 'Are the events free?',
      a: 'Yes. Every event that GDG Cloud Milano organizes, DevFest Milano included, is free to attend. Events run by other organizations where we are only guests, for example a booth at a conference, can have their own tickets.',
    },
    {
      id: 'join',
      q: 'How do I join?',
      a: `Join the chapter at ${gdg} to get an email when a new event opens. For announcements and questions between events there is a public Telegram group at ${telegram}.`,
      links: [
        { label: 'Join on gdg.community.dev', href: REGISTRATION_URL },
        { label: 'Telegram group', href: community.links.telegram },
      ],
    },
    {
      id: 'register',
      q: 'How do I register for an event?',
      a: `Each event has its own registration page on gdg.community.dev, linked from the event page on this site. Registration on the official GDG site is required to attend. Seats are limited${
        latest?.seats ? `: DevFest Milano ${latest.year} had ${latest.rsvp} registrations for ${latest.seats} seats` : ''
      }.`,
      links: [{ label: 'All events', href: '/events/' }],
    },
    {
      id: 'where',
      q: 'Where do the meetups take place?',
      a: `There is no fixed venue: companies and hubs in Milan host us. Hosts so far include ${hostText}.${devfestVenue}`,
      links: [{ label: 'Host a meetup', href: '/sponsor/' }],
    },
    {
      id: 'when',
      q: 'When are the meetups held?',
      a: `In the evening on weekdays${usualStart ? `, most often starting at ${usualStart}` : ''}. There is no fixed day of the month. In ${latestYear} we organized or co-organized ${eventsInLatestYear} events.`,
    },
    {
      id: 'language',
      q: 'What language are the talks in?',
      a: `Italian or English, depending on the speaker. Each event page states the language. Of the events with a recorded language, ${langCount.it} were in Italian and ${langCount.en} in English.`,
    },
    {
      id: 'level',
      q: 'Do I need to be an experienced developer?',
      a: 'No. The events are aimed at people who work with Google Cloud, but several are open to beginners: the first Cloud Study Jam, on Kubernetes, supported people who had never used it, Launch Your App with Google Cloud was for students and professionals alike, and the AI hackathons are for students. Each event page says who it is for.',
    },
    {
      id: 'recordings',
      q: 'Are the talks recorded or streamed?',
      a: `Some are. ${streamed.length} events have a YouTube stream linked on their page, ${streamedOnline} of them online meetups. When an event is streamed, its page links the stream. This site does not keep an archive of recordings, so do not count on one for events that are not listed as streamed.`,
      links: [{ label: 'All events', href: '/events/' }],
    },
    {
      id: 'conduct',
      q: 'Is there a code of conduct?',
      a: 'Yes. The GDG Event Participation Terms ask organizers, members and attendees to keep events friendly, safe, supportive and harassment-free, and to follow the Google global community code of conduct. Unacceptable behavior is not tolerated and can lead to removal from the GDG and a ban from future events. If something goes wrong at one of our events, tell an organizer there or write to ' + REPORT_EMAIL + '.',
      links: [{ label: 'GDG Event Participation Terms', href: CONDUCT_URL }],
    },
    {
      id: 'age',
      q: 'Is there an age limit?',
      a: 'No. Neither the GDG Event Participation Terms nor our events set a minimum age. Some venues ask for a registration form to enter the building, and the event page says so.',
    },
    {
      id: 'speak-meetup',
      q: 'How can I speak at a meetup?',
      a: `Send a title, a short abstract and when you are available to ${email}. Proposals are accepted all year. Formats: talks of about 35 minutes plus questions, lightning talks of 20 minutes, and hands-on workshops of 90 minutes or longer. An organizer replies within 7 days.`,
      links: [{ label: 'Propose a talk', href: '/speaker/' }],
    },
    {
      id: 'speak-devfest',
      q: 'How can I speak at DevFest Milano?',
      a: `Through a call for speakers on Sessionize, reviewed by a committee. ${
        cfp?.announced
          ? cfp.open
            ? `The ${cfp.year} call is open until ${formatDateEn(cfp.closed)}.`
            : `The ${cfp.year} call was open from ${formatDateEn(cfp.opened)} to ${formatDateEn(cfp.closed)}. The next call has not been announced yet.`
          : 'The next call has not been announced yet.'
      }`,
      links: [{ label: 'Propose a talk', href: '/speaker/' }],
    },
    {
      id: 'next-devfest',
      q: 'When is the next DevFest Milano?',
      a: `${
        next?.date
          ? `${next.name} is on ${formatDateEn(next.date)}${next.venue ? ` at ${venueOf(next)}` : ''}.`
          : 'The next edition has not been announced yet.'
      } Past editions: ${editionsNewestFirst.map((e) => `${formatDateEn(e.date!)}${String(e.year) === e.date!.slice(0, 4) ? '' : ` (the ${e.year} edition)`}`).join(', ')}.`,
      links: [{ label: 'DevFest Milano', href: '/devfest/' }],
    },
    ...(latest
      ? [
          {
            id: 'latest-devfest',
            q: `What was DevFest Milano ${latest.year}?`,
            a: `A free one-day conference on ${formatDateEn(latest.date!)} at ${venueOf(latest)}, organized by ${listText(latest.organizers)}: ${latest.sessions.length} sessions by ${latest.speakers.length} speakers${
              latest.tracks?.length ? ` in ${numberWord(latest.tracks.length)} parallel tracks` : ''
            }${latest.theme ? `, with the theme "${latest.theme}"` : ''}. ${latest.rsvp} people registered.`,
            links: [{ label: `DevFest Milano ${latest.year}: agenda and abstracts`, href: `/devfest/${latest.year}/` }],
          },
        ]
      : []),
    {
      id: 'sponsor',
      q: 'How can my company sponsor an event or host a meetup?',
      a: `Write to ${email}. Companies can sponsor DevFest Milano${
        sponsorsOf(latest).length ? ` (in ${latest!.year}: ${listText(sponsorsOf(latest))})` : ''
      } or host an evening meetup, which needs a room for a few dozen people. There is no published price list: each proposal is agreed case by case.`,
      links: [{ label: 'Sponsors and venues', href: '/sponsor/' }],
    },
    {
      id: 'who',
      q: 'Who runs GDG Cloud Milano?',
      a: `A small team of unpaid volunteers. The official organizer list is on the chapter page on gdg.community.dev. ${partnerYears.replace('co-organized it', 'co-organized DevFest Milano')}`.trim(),
      links: [{ label: 'Chapter page on gdg.community.dev', href: REGISTRATION_URL }],
    },
    {
      id: 'size',
      q: 'How big is the community?',
      a: `${num(members.meetupMembers, 'en-US')} members on Meetup and ${num(members.gdgPlatformMembers, 'en-US')} on the GDG platform as of ${formatMonthYearEn(members.asOf)} (the two lists overlap), and ${num(members.telegramMembers, 'en-US')} in the Telegram group as of ${formatMonthYearEn(members.telegramMembersAsOf)}. Since ${community.history.foundedYear} the community has organized or co-organized ${events} events with ${speakers} speakers.`,
    },
    {
      id: 'organizer',
      q: 'How can I become an organizer?',
      a: `Write a few lines about yourself to ${email}. You do not need to have organized an event before. Organizers are volunteers, are not paid, and decide how much time to give.`,
      links: [{ label: 'Become an organizer', href: '/organizer/' }],
    },
  ];
}

export function faqIt(): FaqItem[] {
  const hostText = hosts
    .slice(0, 6)
    .map((h) => `${h.name} (${h.count} ${h.count === 1 ? 'evento' : 'eventi'})`)
    .join(', ');
  const devfestVenue = latest?.venue
    ? ` Il DevFest Milano ${latest.year} si è tenuto al ${venueOf(latest)}${latest.venue.transit ? ` (${latest.venue.transit})` : ''}.`
    : '';
  const next = upcomingEdition;

  return [
    {
      id: 'cosa',
      q: "Che cos'è GDG Cloud Milano?",
      a: `GDG Cloud Milano è una community di sviluppatori, DevOps engineer, professionisti IT e cloud architect che lavorano con Google Cloud, dal cloud computing al machine learning. Organizza meetup, workshop, Cloud Study Jam, hackathon e il DevFest Milano. È gestita da volontari ed è attiva dal ${community.history.foundedYear}.`,
      links: [{ label: 'Chi siamo (in inglese)', href: '/about/' }],
    },
    {
      id: 'google',
      q: 'GDG Cloud Milano fa parte di Google?',
      a: "No. GDG Cloud Milano è un gruppo indipendente e non è affiliato a Google, l'azienda. Partecipa al programma Google Developer Groups.",
    },
    {
      id: 'gratis',
      q: 'Gli eventi sono gratuiti?',
      a: 'Sì. Tutti gli eventi organizzati da GDG Cloud Milano, compreso il DevFest Milano, sono gratuiti. Gli eventi di altre organizzazioni a cui partecipiamo come ospiti, per esempio con uno stand a una conferenza, possono avere un biglietto proprio.',
    },
    {
      id: 'partecipare',
      q: 'Come faccio a partecipare?',
      a: `Iscriviti al chapter su ${gdg}: ricevi una email quando apre un nuovo evento. Per annunci e domande tra un evento e l'altro c'è il gruppo Telegram pubblico ${telegram}.`,
      links: [
        { label: 'Iscriviti su gdg.community.dev', href: REGISTRATION_URL },
        { label: 'Gruppo Telegram', href: community.links.telegram },
      ],
    },
    {
      id: 'registrazione',
      q: 'Come mi registro a un evento?',
      a: `Ogni evento ha la sua pagina di registrazione su gdg.community.dev, collegata dalla pagina dell'evento su questo sito. Per partecipare serve la registrazione sul sito ufficiale GDG. I posti sono limitati${
        latest?.seats ? `: il DevFest Milano ${latest.year} ha avuto ${latest.rsvp} iscritti per ${latest.seats} posti` : ''
      }.`,
      links: [{ label: 'Tutti gli eventi', href: '/events/' }],
    },
    {
      id: 'dove',
      q: 'Dove si tengono i meetup?',
      a: `Non c'è una sede fissa: ci ospitano aziende e hub di Milano. Finora ci hanno ospitato, tra gli altri, ${hostText}.${devfestVenue}`,
      links: [{ label: 'Ospita un meetup', href: '/sponsor/' }],
    },
    {
      id: 'quando',
      q: 'Quando si tengono i meetup?',
      a: `La sera, nei giorni feriali${usualStart ? `, di solito con inizio alle ${usualStart}` : ''}. Non c'è un giorno fisso del mese. Nel ${latestYear} abbiamo organizzato o co-organizzato ${eventsInLatestYear} eventi.`,
    },
    {
      id: 'lingua',
      q: 'In che lingua sono i talk?',
      a: `In italiano o in inglese, a seconda dello speaker. La pagina di ogni evento indica la lingua. Tra gli eventi di cui conosciamo la lingua, ${langCount.it} erano in italiano e ${langCount.en} in inglese.`,
    },
    {
      id: 'livello',
      q: 'Devo essere uno sviluppatore esperto?',
      a: 'No. Gli eventi sono pensati per chi lavora con Google Cloud, ma diversi sono aperti anche a chi parte da zero: il primo Cloud Study Jam, su Kubernetes, accompagnava anche chi non l\'aveva mai usato, Launch Your App with Google Cloud era per studenti e professionisti, e gli hackathon sull\'AI sono per studenti. La pagina di ogni evento dice a chi è rivolto.',
    },
    {
      id: 'registrazioni',
      q: 'I talk vengono registrati o trasmessi in streaming?',
      a: `Alcuni sì. ${streamed.length} eventi hanno una diretta YouTube collegata nella loro pagina, ${streamedOnline} dei quali meetup online. Quando un evento è in streaming, la pagina rimanda alla diretta. Questo sito non conserva un archivio di registrazioni, quindi non è garantito per gli eventi che non risultano in streaming.`,
      links: [{ label: 'Tutti gli eventi', href: '/events/' }],
    },
    {
      id: 'condotta',
      q: 'Esiste un codice di condotta?',
      a: 'Sì. I GDG Event Participation Terms (in inglese) chiedono a organizzatori, membri e partecipanti di mantenere gli eventi cordiali, sicuri, di supporto e liberi da molestie, e di seguire il codice di condotta globale della community Google. Il comportamento inaccettabile non è tollerato e può portare all\'esclusione dal GDG e al divieto di partecipare a eventi futuri. Se durante un nostro evento qualcosa va storto, parla con un organizzatore sul posto o scrivi a ' + REPORT_EMAIL + '.',
      links: [{ label: 'GDG Event Participation Terms (in inglese)', href: CONDUCT_URL }],
    },
    {
      id: 'eta',
      q: "C'è un limite di età?",
      a: 'No. Né i GDG Event Participation Terms né i nostri eventi fissano un\'età minima. Alcune sedi chiedono un modulo di registrazione per entrare nell\'edificio, e la pagina dell\'evento lo indica.',
    },
    {
      id: 'talk-meetup',
      q: 'Come posso proporre un talk a un meetup?',
      a: `Scrivi a ${email} con un titolo, un breve abstract e le tue disponibilità. Le proposte sono aperte tutto l'anno. Formati: talk di circa 35 minuti più le domande, lightning talk di 20 minuti e workshop pratici da 90 minuti in su. Un organizer risponde entro 7 giorni.`,
      links: [{ label: 'Proponi un talk', href: '/speaker/' }],
    },
    {
      id: 'talk-devfest',
      q: 'Come posso proporre un talk al DevFest Milano?',
      a: `Con la call for speakers su Sessionize, valutata da un comitato. ${
        cfp?.announced
          ? cfp.open
            ? `La call ${cfp.year} è aperta fino al ${formatDate(cfp.closed)}.`
            : `La call ${cfp.year} è stata aperta dal ${formatDate(cfp.opened)} al ${formatDate(cfp.closed)}. La prossima non è ancora stata annunciata.`
          : 'La prossima call non è ancora stata annunciata.'
      }`,
      links: [{ label: 'Proponi un talk', href: '/speaker/' }],
    },
    {
      id: 'prossimo-devfest',
      q: 'Quando è il prossimo DevFest Milano?',
      a: `${
        next?.date
          ? `${next.name} è il ${formatDate(next.date)}${next.venue ? ` al ${venueOf(next)}` : ''}.`
          : 'La prossima edizione non è ancora stata annunciata.'
      } Edizioni passate: ${editionsNewestFirst.map((e) => `${formatDate(e.date!)}${String(e.year) === e.date!.slice(0, 4) ? '' : ` (edizione ${e.year})`}`).join(', ')}.`,
      links: [{ label: 'DevFest Milano', href: '/devfest/' }],
    },
    ...(latest
      ? [
          {
            id: 'ultimo-devfest',
            q: `Che cos'è stato il DevFest Milano ${latest.year}?`,
            a: `Una conferenza gratuita di un giorno, il ${formatDate(latest.date!)} al ${venueOf(latest)}, organizzata da ${listTextIt(latest.organizers)}: ${latest.sessions.length} sessioni con ${latest.speakers.length} speaker${
              latest.tracks?.length ? ` su ${latest.tracks.length} track in parallelo` : ''
            }${latest.theme ? `, sul tema "${latest.theme}"` : ''}. Gli iscritti sono stati ${latest.rsvp}.`,
            links: [{ label: `DevFest Milano ${latest.year}: agenda e abstract`, href: `/devfest/${latest.year}/` }],
          },
        ]
      : []),
    {
      id: 'sponsor',
      q: 'Come può la mia azienda sponsorizzare un evento o ospitare un meetup?',
      a: `Scrivi a ${email}. Le aziende possono sponsorizzare il DevFest Milano${
        sponsorsOf(latest).length ? ` (nel ${latest!.year}: ${listTextIt(sponsorsOf(latest))})` : ''
      } oppure ospitare un meetup serale, per cui serve una sala per qualche decina di persone. Non c'è un listino pubblico: ogni proposta si concorda caso per caso.`,
      links: [{ label: 'Sponsor e sedi', href: '/sponsor/' }],
    },
    {
      id: 'chi',
      q: 'Chi gestisce GDG Cloud Milano?',
      a: "Un piccolo gruppo di volontari non retribuiti. L'elenco ufficiale degli organizer è sulla pagina del chapter su gdg.community.dev.",
      links: [{ label: 'Pagina del chapter su gdg.community.dev', href: REGISTRATION_URL }],
    },
    {
      id: 'numeri',
      q: 'Quanto è grande la community?',
      a: `${num(members.meetupMembers, 'it-IT')} membri su Meetup e ${num(members.gdgPlatformMembers, 'it-IT')} sulla piattaforma GDG a ${formatMonthYearIt(members.asOf)} (le due liste si sovrappongono), e ${num(members.telegramMembers, 'it-IT')} nel gruppo Telegram a ${formatMonthYearIt(members.telegramMembersAsOf)}. Dal ${community.history.foundedYear} la community ha organizzato o co-organizzato ${events} eventi con ${speakers} speaker.`,
    },
    {
      id: 'organizer',
      q: 'Come posso diventare organizer?',
      a: `Scrivi due righe su di te a ${email}. Non serve aver già organizzato eventi. Gli organizer sono volontari, non sono retribuiti e decidono quanto tempo dedicare.`,
      links: [{ label: 'Diventa organizer', href: '/organizer/' }],
    },
  ];
}
