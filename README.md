# gdgcloudmilano.it

Sito della community GDG Cloud Milano. Astro, sito statico ospitato su Vercel. Solo `/api/apply` gira come funzione serverless.

## Comandi

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # genera dist/
npm run preview   # serve dist/
npm run data      # rigenera data/events.json e data/devfest.json dai file in data/raw/
```

Serve Node 22.23.4 o più recente.

## Dati

Tutti i contenuti vengono da `data/`:

- `community.json`: descrizione, link, partner, storia. Si modifica a mano.
- `events.json` e `devfest.json`: generati da `scripts/build-data.py` a partire da `data/raw/` (export di Meetup e Sessionize). I dati curati a mano (speaker dei meetup, agenda DevFest 2022 e 2023, metadati delle edizioni) stanno nello script, non nei JSON.
- Le note interne sono nel campo `todo` e non vengono mai mostrate. Sul sito compaiono solo `note` (eventi) e `publicNote` (edizioni DevFest).

Per aggiungere un evento: modifica `EXTRA_EVENTS` in `scripts/build-data.py` (o aggiorna l'export Meetup in `data/raw/`), poi `npm run data`.

Per aggiungere un'edizione di DevFest: aggiorna `data/raw/sessionize-devfest-milano.json` e la lista `editions` in `build_devfest()`.

## Iscrizioni

Ogni pulsante di iscrizione porta alla pagina GDG: <https://gdg.community.dev/gdg-cloud-milano/>. L'URL è in `data/community.json` (`registrationUrl`).

## Pubblicazione su Vercel

1. Importa il repo su Vercel (framework Astro, rilevato in automatico). Ogni push su `main` pubblica.
2. Project Settings, Domains: aggiungi `gdgcloudmilano.it`. Nel DNS su Register.it cambia i record `A`/`CNAME` come indicato da Vercel. I record `MX` e `TXT` della posta non si toccano.
3. Project Settings, Git, Deploy Hooks: crea un hook e salvalo come secret `VERCEL_DEPLOY_HOOK` del repo GitHub. Il workflow `.github/workflows/deploy.yml` lo chiama ogni giorno alle 04:00 UTC, così "prossimo evento" e gli elenchi passato/futuro restano aggiornati.
4. Disattiva GitHub Pages (Settings, Pages) dopo il passaggio del dominio.

## Form di candidatura

I form (talk su `/speaker/`, partnership su `/sponsor/`) inviano a `src/pages/api/apply.ts`. Flusso:

1. Validazione e antispam (honeypot, tempo minimo, controllo origin, limite per IP).
2. Resend manda una mail a `candidature@` (corpo `chiave: valore`) e una conferma al candidato.
3. n8n legge `candidature@` via IMAP e pubblica sul gruppo Telegram degli organizzatori e su un Google Sheet. Workflow importabile: `ops/n8n-applications.json`.

I campi di ogni form sono in `src/lib/applications.ts`. Se cambi il formato del corpo mail, aggiorna anche il nodo "Parse submission" del workflow.

Variabili d'ambiente (vedi `.env.example`, da impostare su Vercel): `RESEND_API_KEY`, `APPLICATIONS_TO`, `MAIL_FROM`, `REPLY_TO`.

Setup una tantum:

- Resend: verifica il dominio `send.gdgcloudmilano.it` (sottodominio, così SPF e MX di Register.it restano intatti) aggiungendo i record DNS che Resend indica. Crea una API key con permesso di solo invio.
- Register.it: crea la casella `candidature@gdgcloudmilano.it` con accesso IMAP.
- n8n: importa `ops/n8n-applications.json`, collega credenziali IMAP, Telegram (bot nel gruppo organizzatori, imposta il chat id) e Google Sheets (foglio `Applications` con le colonne del nodo).
- Retention: le candidature si cancellano dopo 12 mesi (vedi `/privacy/`). Ricordati di ripulire casella e foglio.

## Da completare

- DevFest Milano 2018 e 2019 (vedi `todo` in `data/devfest.json`).
- Conferma di anno di fondazione e data del cambio di nome (`data/community.json`, `history`).

## Foto

Le foto stanno in `public/images/photos/<gruppo>/`, una cartella per evento (stesso slug di `events.json` o id di `devfest.json`) più `generic/` per le foto generiche (hero, chi siamo). Ogni foto ha la versione grande (`<nome>.webp`, max 1920 px) e la miniatura (`<nome>-thumb.webp`, max 600 px). L'elenco con dimensioni, album di origine e data di scatto è in `data/photos.json`.
