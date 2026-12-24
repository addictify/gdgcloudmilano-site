#!/usr/bin/env python3
"""Build data/events.json and data/devfest.json from the raw exports in data/raw/.

Run: python3 -I scripts/build-data.py

Raw files are never edited by hand. Everything curated (speakers of Meetup
events, DevFest 2022/2023 agendas, edition metadata) lives in this script.
"""
import datetime
import html
import json
import pathlib
import re
import sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "data"

GDG_EVENT_BASE = "https://gdg.community.dev/events/details/"
CONTACT_EMAIL = "info@gdgcloudmilano.it"
OLD_CONTACT_EMAIL = "gcdcmilano@gmail.com"
GDG_EXPORT = "gdg-community-gdg-cloud-milano.json"
# The platform spells this chapter out; the rest of the site calls it PoliMi.
CHAPTER_ALIASES = {"GDG on Campus Polytechnic University of Milan": "GDG on Campus PoliMi"}
MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]


def load(name):
    return json.loads((RAW / name).read_text(encoding="utf-8"))


def clean_text(text):
    if not text:
        return None
    text = html.unescape(text).replace("\xa0", " ").replace("\r\n", "\n").replace("\r", "\n")
    # Drop the trailing "Agenda --- Hosted By ... RSVP" boilerplate added by the GDG platform.
    text = re.split(r"\n\s*(?:Agenda\s*\n\s*---|---\s*\n\s*Hosted By|Hosted By)", text)[0]
    text = re.sub(r"\n?\s*Complete your event RSVP here:.*$", "", text, flags=re.S)
    # The old Meetup-era address is replaced with the official one.
    text = text.replace(OLD_CONTACT_EMAIL, CONTACT_EMAIL)
    return text.strip()


# --------------------------------------------------------------------------
# Meetup events
# --------------------------------------------------------------------------

DEVFEST_MEETUP_IDS = {"290574135", "296126618", "315993610"}
# Duplicates created when the GDG platform mirrored an event onto Meetup.
DUPLICATE_MEETUP_IDS = {"286281529", "287282551", "288969016", "274209952"}
# Announced but never held. Meetup marks every past date as done, so these are listed by hand.
NOT_HELD_MEETUP_IDS = {"308757750"}

# kind: meetup | webinar | study-jam | hackathon | watch-party | cross-community
# speakers: (name, role) or (name, role, talk). Give the talk when the announcement credits it to that person and
# it is not the title of the event; without it the site shows the event title as the talk.
OVERRIDES = {
    "251010080": dict(kind="meetup", speakers=[("Andrea Ulisse", "Solutions Engineer @ Google", "Cloud AutoML deep dive")],
                      note="First meetup of the community, then called Google Cloud Developer Community Milano."),
    "255398632": dict(kind="meetup", speakers=[
        ("Francesco Paolo Albano", "AI Engineer @ Accenture", "Artificial Intelligence Solutions for Enterprise"),
        ("Benedetta Francesca Allocca", "Data Scientist @ Accenture", "Artificial Intelligence Solutions for Enterprise"),
        ("Matteo Calabrese", "AI Engineer @ Accenture", "Artificial Intelligence Solutions for Enterprise"),
        ("Andrea Ulisse", "Solutions Engineer @ Google", "Security and Compliance in the Cloud")]),
    "256623990": dict(kind="meetup", speakers=[("Michel Murabito", "Developer Senior @ Spindox")],
                      partners=["Aperitech by Codemotion", "Milano LUISS Hub"]),
    "259120692": dict(kind="meetup", speakers=[
        ("Alessandro Ferrari", "CEO, co-Founder @ ARGO Vision", "At The Gate Of The 3rd Neural Age"),
        ("Gabriele Lombardi", "CTO, co-Founder @ ARGO Vision", "Google ML-Kit e il machine learning 4 mobile")]),
    "261514838": dict(kind="meetup", language="en", speakers=[
        ("Simone Schiano", "Politecnico di Milano, co-organizer", "Tales from San Francisco: Google Cloud news"),
        ("Eddie Jaoude", "Open source contributor", "Open source best practices and CI/CD")]),
    "262549819": dict(kind="meetup", speakers=[("Elena Gagliardoni", "Deep Learning Scientist @ HARMAN International", "L'AI Conversazionale con Google: DialogFlow")],
                      partners=["Aperitech by Codemotion", "Milano LUISS Hub"]),
    "264781541": dict(kind="meetup", speakers=[
        ("Marco Siviero", "Application team leader",
         "Transizione a infrastruttura pay per use sfruttando l'elasticità del cloud"),
        ("Gianluca Moretti", "Senior software engineer", "Infrastructure as code su GCP")],
        partners=["Aperitech by Codemotion", "Milano LUISS Hub"]),
    "265741083": dict(kind="meetup", language="en", speakers=[("Jordan Tigani", "Director of Product Management, Google BigQuery")]),
    "266905731": dict(kind="meetup", speakers=[("Michel Murabito", "Deputy CTO")]),
    "268082328": dict(kind="study-jam", partners=["Wild Code School"]),
    "269630367": dict(kind="webinar", speakers=[("Ludovico Russo", "Consultant and entrepreneur in cloud computing")]),
    "270058159": dict(kind="webinar", speakers=[("Onofrio Petragallo", "Manager AI @ everis Italia")], partners=["everis Italia"]),
    "270361353": dict(kind="webinar", speakers=[("Davide Di Stefano", "Team Leader @ Arancia-ICT")]),
    "273751711": dict(kind="webinar", speakers=[("Giovanni Galloro", "Application Modernization Solution Specialist @ Google")]),
    "286282998": dict(kind="meetup", speakers=[("Riccardo Ferracuti", "Senior Cloud Architect @ BIP")],
                      note="First in-person event after two years of online events."),
    "287302278": dict(kind="meetup", speakers=[
        ("Ivan Nardini", "Customer Engineer AI/ML @ Google Italia"),
        ("Diego Paladini", "Lead AutoML & Monitoring @ Generali Italia"),
        ("Matteo Femia", "Data Engineer @ Generali Italia"),
        ("Agnese Niccolò", "Data Scientist @ Generali Italia"),
        ("Carolina Beretta", "ML Engineer @ Generali Italia")]),
    "288969425": dict(kind="meetup", speakers=[
        ("Ivan Nardini", "Customer Engineer AI/ML @ Google Italia"),
        ("Valerio Di Tinno", "Data Engineer @ Facile.it"),
        ("Jacopo Demichelis", "Data Scientist @ Facile.it")], partners=["GRUSP"]),
    "290140991": dict(kind="meetup", speakers=[
        ("Federico Iezzi", "Customer Engineer @ Google"),
        ("Andrea Cervesato", "Cloud Solution Architect @ Google"),
        ("Danilo Trombino", "Cloud Solution Architect @ Bip xTech"),
        ("Maksym Shmaryha", "Cloud Data Architect @ Bip xTech"),
        ("Eleonora Donadini", "Cloud Engineer @ Bip xTech")], partners=["Mia-Platform"]),
    "292127561": dict(kind="meetup", language="en", speakers=[("Ivan Nardini", "Customer Engineer AI/ML @ Google Cloud")]),
    "292133416": dict(kind="meetup", speakers=[("Tomas Piaggio", "CTO @ CreateThrive, Firebase GDE")]),
    "292894384": dict(kind="meetup", language="en", speakers=[("Ivan Nardini", "Customer Engineer AI/ML @ Google Cloud")]),
    "293062449": dict(kind="watch-party", partners=["Mia-Platform"]),
    "294345651": dict(kind="cross-community", language="en", partners=["Data Science Milan"], speakers=[
        ("Ivan Nardini", "Customer Engineer @ Google Cloud"),
        ("Ivan Vigorito", "Tech Lead Data Scientist @ Generali Italia"),
        ("Domenico Vitarella", "Tech Lead ML Engineer @ Generali Italia")]),
    "294267997": dict(kind="cross-community", format="hybrid", language="en", partners=["Oracolo del Test"],
                      venue=dict(name="UNGUESS", address="Via San Gregorio 34", city="Milano"),
                      speakers=[("Marco Ippolito", "Developer Experience Engineer @ NearForm, Node.js maintainer"),
                                ("Davide Messia", None, "Introduction to unit testing")]),
    "296790484": dict(kind="meetup", speakers=[("Lorenzo De Francesco", "IT Manager @ Step4Business")]),
    "300278277": dict(kind="hackathon", language="en", note="24-hour AI hackathon for university students (EdTech and FinTech), with prizes up to 1,200 euros."),
    "300290546": dict(kind="meetup", language="en", speakers=[("Giovanni Galloro", "Customer Engineer @ Google Italy")]),
    "301600355": dict(kind="meetup", language="en", speakers=[("Giovanna Reggina Galleno Malaga", "IT Delivery/Project Manager, Soft Skills Specialist")],
                      partners=["Improove"]),
    "303658000": dict(kind="cross-community", language="en", partners=["MongoDB User Group Milano", "GenAI Italy"], speakers=[
        ("Davide Malagoli", "Customer Engineer, Analytics and AI @ Google Cloud",
         "Google Gen AI platform: what is needed to bring a GenAI pilot into production"),
        ("Luca Bianchi", "CTO @ Neosperience", "RAG from the trenches")]),
    "306431301": dict(kind="meetup", language="en", partners=["GDG on Campus PoliMi"],
                      speakers=[("Davide Tresoldi", "GDG Cloud Milano organizer")],
                      venue=dict(name="Datwave HQ (BIP)", address="Galleria de Cristoforis 1", city="Milano")),
    "307354122": dict(kind="hackathon", format="hybrid", language="en",
                      venue=dict(name="Google Milan", address="Via Federico Confalonieri 4", city="Milano"),
                      speakers=[("Maurizio Ipsale", "Lead Google Cloud Instructor @ Datatonic")],
                      note="Road to HACK workshop, preparing for GDG AI HACK 2025. In person by invitation only, online open to everyone."),
    "307343228": dict(kind="watch-party", language="en", partners=["GDG Milano"]),
    "311539345": dict(kind="meetup", language="en", partners=["Mollie"],
                      title="Reducing Manual Tasks with AI: How Mollie Automated Domain Certificate Validation using Google Vertex AI", speakers=[("Marco Roggerini", "Platform Engineer @ Mollie")]),
    "313542928": dict(kind="meetup", language="it", partners=["GDG Milano"], speakers=[("Maurizio Ipsale", None)]),
    "314539540": dict(kind="meetup", language="en", partners=["Avolta / Autogrill"],
                      speakers=[("Zelda Ailine Luconi", None)],
                      venue=dict(name="Autogrill HQ, Innovation Hub", address="Strada 5", city="Rozzano")),
}

# The same for events that come from gdg.community.dev: event id -> {speaker: talk}. A speaker the platform does not
# list is added, when the announcement names them.
GDG_TALKS = {
    "gdg-tech-aperitif-scalability-amp-machine-learning-with-the-experts": {
        "Letícia Pires": "Getting Started with BigQuery ML",
        "Nicola Guglielmi": "Evoluzione delle architetture cloud scalando da 100 a 100M utenti!"},
    "gdg-tech-aperitif-il-cuore-dietro-la-professionalita": {
        "Sattar Falahati": "The Humans Among Us",
        "Federica Pasini": "You're not alone"},
    "gdg-google-cloud-summit-milan": {
        "Maurizio Ipsale": "Salvo Siculo: Sviluppare Potenti Insights sui Dati con un SQL Potenziato dall'AI"},
}

# Events that exist on gdg.community.dev but not in the Meetup export.
EXTRA_EVENTS = [
    dict(id="gdg-ai-hack-2025", title="GDG AI HACK 2025", date="2025-05-10", endDate="2025-05-11", kind="hackathon",
         format="in-person", status="past", venue=None, language="en", partners=["GDG on Campus PoliMi"],
         todo="Date da descrizione dell'evento Road to HACK; luogo da verificare.", note="24-hour AI hackathon for students in Milan.",
         source="meetup:307354122"),
    dict(id="cloudconf-2026-booth", title="GDG Booth @ CloudConf 2026", date="2026-05-06", kind="community-booth",
         format="in-person", status="past", venue=dict(name="Centro Congressi Lingotto", address="Via Nizza 280", city="Torino"),
         partners=["GDG Cloud Torino"], source="gdg:google-gdg-cloud-torino-presents-gdg-booth-cloudconf-2026"),
    dict(id="gdg-ai-hack-2026", title="GDG AI HACK 2026", date="2026-05-08", endDate="2026-05-10", kind="hackathon",
         format="in-person", status="past", venue=dict(name="Randstad Box", address="Via San Vigilio 5", city="Milano"),
         partners=["GDG on Campus PoliMi"], language="en",
         note="Networking night on May 8 at Google Milan, hackathon on May 9–10. Organized by GDG on Campus PoliMi, with GDG Cloud Milano as co-host.",
         source="gdg:google-gdg-on-campus-polytechnic-university-of-milan-presents-gdg-ai-hack-2026"),
    dict(id="google-io-extended-2026", title="Google I/O Extended 2026 Watch Party Milano", date="2026-05-19", kind="watch-party",
         format="in-person", status="past", venue=dict(name="Google Porta Nuova Isola", address="Via Federico Confalonieri 4", city="Milano"),
         partners=["GDG Milano"], source="gdg:google-gdg-milano-presents-google-io-extended-2026-watch-party-milano"),
    dict(id="vibecoding-2026-12", title="Una sola strada per la produzione: vibecoding sì, ma senza scappare dalle regole aziendali",
         date="2026-12-01", start="2026-12-01T18:30:00+01:00", kind="meetup", format="in-person", status="upcoming",
         venue=dict(name="Autogrill (Avolta)", address="Strada 5", city="Rozzano"), language="it",
         speakers=[dict(name="Lorenzo De Francesco", role="CTO @ Azimut Marketplace")], partners=["GDG Milano", "Avolta / Autogrill"],
         source="gdg:google-gdg-cloud-milano-presents-una-sola-strada-per-la-produzione-vibecoding-si-ma-senza-scappare-dalle-regole-aziendali"),
]


EMOJI = re.compile("[\U0001F000-\U0001FFFF\u2600-\u27BF\uFE0F\u200d]+")


def person(name, role=None, talk=None):
    return {"name": name, "role": role, **({"talk": talk} if talk else {})}


def tidy_title(title):
    """'[webMeetup #1] GDG Cloud Milano - Live Code' -> 'Live Code (webMeetup #1)'."""
    title = EMOJI.sub("", title).strip()
    m = re.match(r"^\[webMeetup #(\d+)\]\s*GDG Cloud Milano\s*-\s*(.*)$", title)
    return f"{m.group(2)} (webMeetup #{m.group(1)})" if m else title


# --------------------------------------------------------------------------
# gdg.community.dev export (official chapter page): extra events, RSVP counts
# --------------------------------------------------------------------------


class _HtmlText(HTMLParser):
    BLOCKS = {"p", "div", "br", "li", "ul", "ol", "h1", "h2", "h3", "h4", "h5", "h6"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in self.BLOCKS:
            self.parts.append("\n")
        if tag == "li":
            self.parts.append("- ")

    def handle_endtag(self, tag):
        if tag in self.BLOCKS - {"br"}:
            self.parts.append("\n")

    def handle_data(self, data):
        self.parts.append(data)


def html_to_text(markup):
    parser = _HtmlText()
    parser.feed(markup or "")
    text = "".join(parser.parts).replace("\xa0", " ")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r" *\n *", "\n", text)
    return re.sub(r"\n{3,}", "\n\n", text).strip() or None


def _day(iso):
    return datetime.date.fromisoformat(iso)


def gdg_slug(url):
    return url.split("/details/")[1].strip("/").split("/")[0]


def chapter(name):
    return CHAPTER_ALIASES.get(name, name)


def en_date(day, with_year=True):
    y, m, d = (int(x) for x in day.split("-"))
    return f"{MONTHS_EN[m - 1]} {d}" + (f", {y}" if with_year else "")


def guess_language(title, description):
    text = f" {title} {description or ''} ".lower()
    it = sum(text.count(w) for w in (" il ", " di ", " per ", " della ", " che ", " con ", " una ", " nel "))
    en = sum(text.count(w) for w in (" the ", " and ", " to ", " of ", " with ", " is ", " your ", " you "))
    return "it" if it > en else "en"


def load_gdg():
    path = RAW / GDG_EXPORT
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else None


def merge_gdg(events, export):
    """Attach gdgUrl and RSVP stats, fix moved dates and add events missing from Meetup."""
    by_slug, by_meetup = {}, {}
    for g in export["events"]:
        by_slug[gdg_slug(g["url"])] = g
        m = re.search(r"/events/(\d+)", g.get("meetupUrl") or "")
        if m:
            by_meetup[m.group(1)] = g
    raw_meetup = {e["id"]: e for e in load("meetup-gdg-cloud-milano.json")["events"]}
    used = set()

    def match(e):
        if e["id"].startswith("meetup-"):
            mid = e["id"].split("-", 1)[1]
            if mid in by_meetup:
                return by_meetup[mid]
            found = re.search(r"gdg\.community\.dev/events/details/([^/\s)\]]+)", raw_meetup[mid]["description"])
            if found and found.group(1) in by_slug:
                return by_slug[found.group(1)]
        if e.get("source", "").startswith("gdg:") and e["source"][4:] in by_slug:
            return by_slug[e["source"][4:]]
        # Last resort: same title (or one contains the other) within a few days.
        norm = lambda t: re.sub(r"[^a-z0-9]+", " ", t.lower()).strip()
        for g in export["events"]:
            a, b = norm(g["title"]), norm(e["title"])
            near = abs((_day(g["start"][:10]) - _day(e["date"])).days) <= 3
            if g["id"] not in used and near and min(len(a), len(b)) > 15 and (a in b or b in a):
                return g
        return None

    for e in events:
        g = match(e)
        if not g:
            continue
        used.add(g["id"])
        e["gdgUrl"] = g["url"]
        apply_stats(e, g)
        if e["id"].startswith("meetup-") and g["start"][:10] != e["date"]:
            e["note"] = (f"Originally scheduled for {en_date(e['date'])} (the date still shown on Meetup), "
                         f"then moved to {en_date(g['start'][:10], with_year=g['start'][:4] != e['date'][:4])}.")
            e["date"], e["start"], e["end"] = g["start"][:10], g["start"], g["end"]
        if g["isCohosted"]:
            host = chapter(g["hostChapter"])
            e["cohosted"], e["hostChapter"] = True, host
            if host not in e["partners"]:
                e["partners"].append(host)
        if not e.get("description"):
            e["description"] = html_to_text(g["description"])

    # Events that exist only on the chapter page. DevFest has its own pages, so skip it.
    covered = {e["id"] for e in events}
    for g in export["events"]:
        if g["id"] in used or "devfest" in g["title"].lower():
            continue
        # Mirror of a Meetup event we already cover (or deliberately dropped as a duplicate).
        mid = re.search(r"/events/(\d+)", g.get("meetupUrl") or "")
        if mid and mid.group(1) in raw_meetup:
            continue
        host = chapter(g["hostChapter"])
        title = tidy_title(g["title"])
        description = html_to_text(g["description"])
        venue = {k: g["venue"].get(k) for k in ("name", "address", "city") if g["venue"].get(k)} or None
        kind = "watch-party" if "watch party" in title.lower() else "hackathon" if "road to hack" in title.lower() else "cross-community"
        item = {
            "id": "gdg-" + gdg_slug(g["url"]).split("-presents-", 1)[-1],
            "title": title,
            "date": g["start"][:10],
            "start": g["start"],
            "end": g["end"],
            "kind": kind,
            "format": "online" if g["audience"] == "VIRTUAL" else "in-person",
            "status": "past" if g["completed"] else "upcoming",
            "venue": None if g["audience"] == "VIRTUAL" else venue,
            "language": guess_language(title, description),
            "speakers": [person(sp["name"], " @ ".join(x for x in (sp.get("title"), sp.get("company")) if x) or None)
                         for sp in g["speakers"]],
            "partners": [host] if g["isCohosted"] else [],
            "note": f"Co-organized with {host}." if g["isCohosted"] else None,
            "description": description,
            "source": "gdg:" + gdg_slug(g["url"]),
            "gdgUrl": g["url"],
        }
        if g["isCohosted"]:
            item["cohosted"], item["hostChapter"] = True, host
        apply_stats(item, g)
        if item["id"] not in covered:
            events.append(item)


def apply_stats(item, g):
    """RSVP counts from the platform. Meetup-era counts of 0 or 1 are placeholders, so they are left out."""
    s = g["stats"]
    if s["registered"] > 1:
        item["stats"] = {"registered": s["registered"]}


def merge_gdg_editions(editions, export):
    by_date = {g["start"][:10]: g for g in export["events"] if "devfest" in g["title"].lower()}
    for ed in editions:
        g = by_date.get(ed.get("date"))
        if not g:
            continue
        ed["rsvp"] = g["stats"]["registered"]
        if g["isCohosted"]:
            ed["hostChapter"] = chapter(g["hostChapter"])


def gdg_totals(export):
    done = [g for g in export["events"] if g["completed"]]
    own = [g for g in done if not g["isCohosted"]]
    # Registrations count only finished events with a real attendee list (placeholders of 0 or 1 are skipped).
    total = lambda rows: sum(g["stats"]["registered"] for g in rows if g["stats"]["registered"] > 1)
    return {
        "own": len(own), "cohosted": sum(1 for g in export["events"] if g["isCohosted"]),
        "registrationsOwn": total(own), "registrationsAll": total(done),
        "note": "Da gdg.community.dev (registrati).",
        "asOf": export["exportedAt"][:10],
    }


def build_events():
    raw = load("meetup-gdg-cloud-milano.json")
    events = []
    for ev in raw["events"]:
        eid = ev["id"]
        if eid in DEVFEST_MEETUP_IDS | DUPLICATE_MEETUP_IDS | NOT_HELD_MEETUP_IDS:
            continue
        ov = OVERRIDES.get(eid, {})
        venue = ov.get("venue", ev["venue"])
        if venue and (venue.get("name") or "").lower().startswith("online"):
            venue = None
        fmt = ov.get("format") or ("online" if ev["isOnline"] else "in-person")
        start = ev["dateTime"]
        end = ev["endTime"]
        item = {
            "id": f"meetup-{eid}",
            "title": ov.get("title") or tidy_title(ev["title"]),
            "date": start[:10],
            "start": start,
            "end": end,
            "kind": ov.get("kind", "meetup"),
            "format": fmt,
            "status": "past",
            "venue": venue,
            "language": ov.get("language", "it"),
            "speakers": [person(*sp) for sp in ov.get("speakers", [])],
            "partners": ov.get("partners", []),
            "note": ov.get("note"),
            "description": clean_text(ev["description"]),
            "source": f"meetup:{eid}",
        }
        # Hackathon runs across two days.
        if end[:10] != start[:10]:
            item["endDate"] = end[:10]
        events.append(item)
    for extra in EXTRA_EVENTS:
        item = dict(extra)
        item.setdefault("language", "it")
        item.setdefault("speakers", [])
        item.setdefault("partners", [])
        events.append(item)
    export = load_gdg()
    if export:
        merge_gdg(events, export)
    for eid, talks in GDG_TALKS.items():
        event = next((e for e in events if e["id"] == eid), None)
        if event is None:
            print(f"warning: GDG_TALKS names {eid}, which is not in the events: its talks are left out", file=sys.stderr)
            continue
        for name, talk in talks.items():
            known = next((sp for sp in event["speakers"] if sp["name"] == name), None)
            if known:
                known["talk"] = talk
            else:
                event["speakers"].append(person(name, talk=talk))
    events.sort(key=lambda e: e["date"])
    return events


# --------------------------------------------------------------------------
# DevFest editions
# --------------------------------------------------------------------------

# Sessionize handles -> real names where another source in our data confirms them.
NAME_MAP = {
    "@tkuenneth": "Thomas Künneth",
    "gregoriopalama": "Gregorio Palamà",
    "iblancasa": "Israel Blancas",
    "cafonsomota": "Carlos Mota",
    "HatDroid": "Carlo Lucera",
    "Mich": "Michel Murabito",
    "Ivan": "Ivan Morgillo",
    "Seif": "Seifeddin Mansri",
    "fabkru": "Fabian Krumbholz",
    "Haz": "Harry Zhang",
}

TITLE_FIX = {
    "Coffe Break": "Coffee Break",
    "Ceck In": "Check In",
    # Cut off in the export.
    "Understand how to use and reuse GCP's Cloud Foundation Fabric templates for quick and replicable dep":
        "Understand how to use and reuse GCP's Cloud Foundation Fabric templates for quick and replicable deployments",
}


def norm_name(name):
    return NAME_MAP.get(name, name)


def parse_cats(cats):
    out = {"levels": [], "type": None, "languages": [], "tags": []}
    for c in cats:
        key, _, value = c.partition(": ")
        if key == "Level":
            out["levels"].append(value)
        elif key == "Session type":
            out["type"] = value
        elif key == "Language":
            out["languages"].append(value)
        elif key == "Tags":
            out["tags"].append(value)
    return out


def sessionize_edition(block):
    speakers = []
    for sp in block["speakers"]:
        links = {l["type"].lower(): l["url"] for l in sp.get("links", [])}
        entry = {"name": norm_name(sp["name"]), "tagline": sp["tagLine"], "bio": sp["bio"], "links": links, "photo": sp["photo"]}
        if norm_name(sp["name"]) != sp["name"]:
            entry["handle"] = sp["name"]
        speakers.append({k: v for k, v in entry.items() if v})
    sessions, breaks = [], {}
    for s in block["sessions"]:
        title = TITLE_FIX.get(s["title"], s["title"])
        if s["service"]:
            breaks[(s["start"], s["end"], title)] = None
            continue
        meta = parse_cats(s["cats"])
        item = {
            "title": title,
            "description": (s["desc"] or "").replace("\r\n", "\n").strip() or None,
            "speakers": [norm_name(n) for n in s["speakers"]],
            "track": s["room"],
            "start": s["start"],
            "end": s["end"],
            "format": meta["type"],
            "levels": meta["levels"],
            "languages": meta["languages"],
            "tags": meta["tags"],
        }
        sessions.append({k: v for k, v in item.items() if v not in (None, [], "")})
    sessions.sort(key=lambda s: (s.get("start") or "", s.get("track") or "", s["title"]))
    schedule_breaks = [dict(start=a, end=b, title=t) for (a, b, t) in sorted(breaks)]
    return sessions, speakers, schedule_breaks


def manual_edition(sessions_spec):
    sessions, speakers = [], {}
    for title, track, start, people in sessions_spec:
        sessions.append({"title": title, "track": track, "start": start, "speakers": [p[0] for p in people]})
        for name, role in people:
            speakers.setdefault(name, {"name": name, "tagline": role})
    return sessions, list(speakers.values())


S2022 = [
    ("Running ML Pipelines on Vertex AI: From zero to hero", "Talk", "09:45",
     [("Ivan Nardini", "Customer Engineer, Smart Analytics, AI and ML @ Google Cloud")]),
    ("Chopping the monolith", "Talk", "10:45", [("Nicolas Fränkel", "Developer Advocate @ Hazelcast")]),
    ("Road to Web3", "Talk", "11:45", [("Soumaya Erradi", "Lead Software Developer @ Scaling Parrots")]),
    ("The Google way to start a project without infrastructure", "Talk", "13:45",
     [("Andrea Cervesato", "Sales Engineer, Infrastructure Modernization @ Google Cloud"),
      ("Andrea Mascia", "Customer Engineer, Infrastructure Modernization @ Google Cloud")]),
    ("Boost your career by coding your soft skills", "Talk", "14:45",
     [("Giovanna Reggina Galleno Malaga", "Project Manager & Data Analyst @ BIP xTech")]),
    ("Smart speaker, ancora più smart, con Home Assistant", "Workshop", "09:45", [("Alfredo Morresi", "DevRel @ Google")]),
    ("Fraudfinder: a workshop on how to build a real-time fraud detection system on Google Cloud", "Workshop", "11:30",
     [("Ivan Nardini", "Customer Engineer, Smart Analytics, AI and ML @ Google Cloud")]),
    ("Wasmer Things: An Upside-Down Guide to WebAssembly", "Workshop", "13:45", [("Edoardo Vacchi", None)]),
    ("Mastering Migrations: From Monolith to Microservices with Golden Master Testing", "Workshop", "14:45",
     [("Andriy Frankevych", "Software Engineer @ Docebo")]),
]

S2023 = [
    ("Guida Galattica per Platform Engineers (e non)", None, None, [("Michel Murabito", "Developer Advocate @ Mia-Platform")]),
    ("Building an AI Chatbot using Flutter with Makersuite and Palm API", None, None, [("Sayed Ali Alkamel", "GDE in Dart & Flutter")]),
    ("Cloud Tasks: best practices and lessons learned", None, None,
     [("Giacomo Debidda", "Freelance full-stack developer, cloud consultant on GCP")]),
    ("Tales of Dockerfile and Buildpacks", None, None,
     [("Gregorio Palamà", "DevOps & Senior Cloud Engineer @ Lutech, Community Manager @ GDG Pescara")]),
    ("Cut your Google Cloud bill with Cloud Workflow", None, None, [("Danilo Trombino", "Cloud & Data Architect @ BIP")]),
    ("Introduction to Quantum Computing", None, None,
     [("Giacomo Ranieri", "GDG Lead @ GDG Torino, Quantum Software Engineer @ Intesa Sanpaolo")]),
    ("Developers in Danger: How supply chain attacks target them, not production", None, None,
     [("Marco Ippolito", "Developer Experience Engineer @ NearForm, Node.js core member")]),
    ("Code Like A Superhero with Duet AI", None, None, [("Giovanni Galloro", "Customer Engineer @ Google Cloud")]),
    ("Machine Learning pipelines @Facile.it, How to keep models always trained", None, None,
     [("Cesare Bassu", "Data Engineering Manager")]),
    ("How do you navigate an accessible site?", None, None,
     [("Sebastien Aucanot", None), ("Lisa Zerbin", None), ("Anna Lynn Henny Linkage", None)]),
    ("FinOps: The key factor to succeed", None, None, [("Giovanna Reggina Galleno Malaga", "IT Project Manager & Soft Skills specialist")]),
]

RANDSTAD = dict(name="Randstad Box", address="Via San Vigilio 5", city="Milano", transit="M2 Famagosta")


def build_devfest():
    sz = load("sessionize-devfest-milano.json")["editions"]
    s22, sp22 = manual_edition(S2022)
    s23, sp23 = manual_edition(S2023)
    s24, sp24, _ = sessionize_edition(sz["2024"])
    s25, sp25, _ = sessionize_edition(sz["2025"])
    s26, sp26, br26 = sessionize_edition(sz["2026"])

    editions = [
        dict(year=2018, id="devfest-2018", name="DevFest Milano 2018", date=None, venue=None, organizers=[], sessions=[], speakers=[],
             status="to-research", todo="Citata nella timeline del sito 2026. Nessun dettaglio recuperato: serve Wayback Machine o ricordi di chi c'era."),
        dict(year=2019, id="devfest-2019", name="DevFest Milano 2019", date=None, venue=None, organizers=[], sessions=[], speakers=[],
             status="to-research", todo="Come 2018."),
        dict(year=2022, id="devfest-2022", name="DevFest Milano 2022", date="2023-01-21", start="09:00", end="15:30",
             timezone="Europe/Rome", status="past",
             publicNote="The 2022 edition took place in January 2023, with two parallel tracks: talks and workshops.",
             venue=dict(name="Novotel Milano Nord Ca' Granda", address="Viale Suzzani 13", city="Milano"),
             organizers=["GDG Cloud Milano", "GDGSC Pavia", "GDG Milano"], partners=["Fudeo"], tracks=["Talk", "Workshop"],
             cfp=dict(opened="2022-12-23", closed="2023-01-12", url="https://sessionize.com/devfest-milano-2022"),
             links=dict(gdg=GDG_EVENT_BASE + "google-gdg-cloud-milano-presents-devfest-milano-2022/",
                        meetup="https://www.meetup.com/it-IT/gdg-cloud-milano/events/290574135/"),
             sessions=s22, speakers=sp22),
        dict(year=2023, id="devfest-2023", name="DevFest GDG Cloud Milano 2023", date="2023-11-25", start="09:30", end="14:30",
             timezone="Europe/Rome", status="past", publicNote="A half day of talks and workshops.", todo="Orari dei talk non recuperati.",
             venue=dict(name="Anteo City Life", address="Piazza Tre Torri 1/l", city="Milano"),
             organizers=["GDG Cloud Milano"], partners=["Sticker Mule", "Data Science Milan", "AI Heroes 2023"],
             rsvp=181,
             cfp=dict(opened="2023-09-15", closed="2023-10-31", url="https://sessionize.com/devfest-milano-2023"),
             links=dict(gdg=GDG_EVENT_BASE + "google-gdg-cloud-milano-presents-devfest-gdg-cloud-milano-2023/",
                        meetup="https://www.meetup.com/it-IT/gdg-cloud-milano/events/296126618/"),
             sessions=s23, speakers=sp23),
        dict(year=2024, id="devfest-2024", name="DevFest Milano 2024", date="2024-11-23", start="09:00", end="18:30",
             timezone="Europe/Rome", status="past",
             todo="Sessionize 2024 non ha orari né sale. Elenco = sessioni accettate esportate da Sessionize.",
             venue=RANDSTAD, organizers=["GDG Milano", "GDG Cloud Milano", "GDG on Campus PoliMi"], rsvp=276,
             speakersDinner=dict(date="2024-11-22", time="19:00", venue="Google Milan, Via Federico Confalonieri 4"),
             cfp=dict(opened="2024-06-26", closed="2024-09-22", url="https://sessionize.com/devfest-milano-2024/"),
             links=dict(gdg=GDG_EVENT_BASE + "google-gdg-milano-presents-devfest-milano-2024-1"),
             sessions=s24, speakers=sp24),
        dict(year=2025, id="devfest-2025", name="DevFest Milano 2025", date="2025-10-11", start="09:00", end="18:30",
             timezone="Europe/Rome", status="past", tracks=["Nexus", "Coworking", "Workshop"],
             venue=RANDSTAD, organizers=["GDG Milano", "GDG Cloud Milano"], rsvp=365,
             cfp=dict(opened="2025-05-20", closed="2025-07-06", url="https://sessionize.com/devfest-milano-2025"),
             links=dict(gdg=GDG_EVENT_BASE + "google-gdg-milano-presents-devfest-milano-2025"),
             sessions=s25, speakers=sp25),
        dict(year=2026, id="devfest-2026", name="DevFest Milano 2026", date="2026-10-10", start="09:00", end="19:00",
             timezone="Europe/Rome", status="past", tracks=["Nexus", "Coworking", "Workshop", "Secret Track"],
             theme="Dalla generative AI agli agenti",
             todo=("Chiusura CFP: 30 lug su Sessionize, 31 lug sul sito; da allineare."),
             venue=RANDSTAD, organizers=["GDG Cloud Milano", "GDG Milano"], rsvp=462, seats=300,
             sponsors=[dict(name="Google", tier="Platinum"), dict(name="Datwave", tier="Gold"),
                       dict(name="Randstad Box", tier="Location Partner"), dict(name="Bizzynow", tier="Community Partner")],
             cfp=dict(opened="2026-05-01", closed="2026-07-30", url="https://sessionize.com/devfest-milano-2026"),
             links=dict(site="https://2026.devfestmilano.it/it/", gdg=GDG_EVENT_BASE + "google-gdg-cloud-milano-presents-devfest-milano-2026/",
                        linkedin="https://www.linkedin.com/company/devfestmilano/"),
             schedule=br26, sessions=s26, speakers=sp26),
    ]
    return editions


def main():
    events = build_events()
    (OUT / "events.json").write_text(json.dumps(events, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    editions = build_devfest()
    export = load_gdg()
    if export:
        merge_gdg_editions(editions, export)
        community_path = OUT / "community.json"
        community = json.loads(community_path.read_text(encoding="utf-8"))
        community["stats"]["gdgPlatformEvents"] = gdg_totals(export)
        community_path.write_text(json.dumps(community, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT / "devfest.json").write_text(json.dumps(editions, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"events.json: {len(events)} events")
    for e in editions:
        print(f"devfest {e['year']}: {len(e['sessions'])} sessions, {len(e['speakers'])} speakers")


if __name__ == "__main__":
    main()
