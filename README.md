# gdgcloudmilano.it

Sito della community GDG Cloud Milano. Astro, sito statico ospitato su Vercel. Solo `/api/apply/` gira come funzione serverless.

## Comandi

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # genera dist/
npm run preview   # serve dist/
npm run data      # rigenera data/events.json e data/devfest.json dai file in data/raw/
```

Serve Node 24 (`engines.node` è `24.x`, lo stesso runtime della funzione su Vercel).

## Dati

Tutti i contenuti vengono da `data/`:

- `community.json`: descrizione, link, partner, storia. Si modifica a mano.
- `events.json` e `devfest.json`: generati da `scripts/build-data.py` a partire da `data/raw/` (export di Meetup e Sessionize). I dati curati a mano (speaker dei meetup, agenda DevFest 2022 e 2023, metadati delle edizioni) stanno nello script, non nei JSON.
- Le note interne sono nel campo `todo` e non vengono mai mostrate. Sul sito compaiono solo `note` (eventi) e `publicNote` (edizioni DevFest).

Un evento annunciato ma mai tenuto va in `NOT_HELD_MEETUP_IDS`, nello stesso script: Meetup lo segna comunque come passato.

Per aggiungere un evento: modifica `EXTRA_EVENTS` in `scripts/build-data.py` (o aggiorna l'export Meetup in `data/raw/`), poi `npm run data`.

`/talks/` si genera dagli stessi dati (`src/lib/talks.ts`), solo per eventi passati. Due cose si aggiornano a mano:

- Nomi degli speaker: gli speaker sono contati per nome, quindi la stessa persona va scritta sempre nello stesso modo. Se Meetup e Sessionize la scrivono diversamente, correggi il nome in `data/` e in `scripts/build-data.py`.
- `data/topics.json`: gli argomenti di ogni talk, per titolo (`[]` se nessuno è adatto). Se un talk nuovo non c'è, il sito prova a indovinare dal titolo e la build lo segnala con `[talks]`. L'elenco degli argomenti è `TOPICS` in `src/lib/talks.ts`.

Se un evento ha più talk, indica in `scripts/build-data.py` quale talk ha tenuto ogni speaker: terzo valore in `speakers` per gli eventi Meetup, `GDG_TALKS` per quelli di gdg.community.dev. Senza, il talk prende il titolo dell'evento.

Per aggiungere un'edizione di DevFest: aggiorna `data/raw/sessionize-devfest-milano.json` e la lista `editions` in `build_devfest()`.

La griglia oraria in cima all'agenda compare da sola quando ogni sessione ha inizio, fine e track (oggi 2025 e 2026). Le pause vengono dal campo `schedule`.

## Iscrizioni

Ogni pulsante di iscrizione porta alla pagina GDG: <https://gdg.community.dev/gdg-cloud-milano/>. L'URL è in `data/community.json` (`registrationUrl`).

## Pubblicazione su Vercel

1. Importa il repo su Vercel (framework Astro, rilevato in automatico). Ogni push su `main` pubblica. Node 24.
2. Project Settings, Domains: aggiungi `gdgcloudmilano.it`. Nel DNS su Register.it cambia i record `A`/`CNAME` come indicato da Vercel. I record `MX` e `TXT` della posta non si toccano.
3. Project Settings, Git, Deploy Hooks: crea un hook e salvalo come secret `VERCEL_DEPLOY_HOOK` del repo GitHub. Il workflow `.github/workflows/rebuild.yml` ("Daily rebuild") lo chiama ogni giorno alle 23:17 UTC (00:17 a Milano d'inverno, 01:17 d'estate: subito dopo il cambio di data), così "prossimo evento" e gli elenchi passato/futuro restano aggiornati. Il workflow accetta solo un URL `https://api.vercel.com/`, usa solo HTTPS (`--retry 3 --max-time 30`) e non scrive la risposta nel log, che è pubblico. GitHub può avviare in ritardo i run pianificati: con l'orario precedente (04:00 UTC) a dicembre 2026 partivano da 6 a 20 ore dopo. L'ora effettiva si legge in Actions, "Daily rebuild". Su un repo pubblico GitHub disattiva i run pianificati dopo 60 giorni senza attività nel repo: in quel caso si riattivano dalla stessa pagina.
4. Disattiva GitHub Pages (Settings, Pages) dopo il passaggio del dominio. I file `CNAME` non servono più e sono stati rimossi.

Configurazione:

- `astro.config.mjs`: `trailingSlash: 'always'` (gli URL senza slash finale ricevono un 308), adapter `@astrojs/vercel` con `maxDuration: 30`, `security.checkOrigin: true` (Astro rifiuta con 403 i POST di form da altri siti; è già il default per le route on-demand, è esplicito perché l'endpoint non ha più un controllo suo), image service passthrough (il sito non usa `astro:assets`, così `sharp` resta fuori dalla funzione: bundle da circa 20 MB a 1,3 MB), `vite.build.assetsInlineLimit` (gli script delle pagine escono come file in `/_astro/` e mai come codice inline, perché la CSP rifiuta gli script inline).
- `vercel.json`: header di sicurezza su tutte le pagine (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, Content-Security-Policy), cache di un giorno per `/images/`, `X-Robots-Tag: noindex` per `/apply/` e `/api/`. La CSP rifiuta gli script inline (`script-src 'self'`): uno script nuovo va in un tag `<script>` di un file `.astro` (Astro lo scrive come file) o in `public/`, mai con `is:inline`. Il JSON-LD resta inline perché non è codice eseguito. Se aggiungi risorse esterne aggiorna la CSP.
- `vercel.json`, `installCommand`: `npm install --omit=dev --ignore-scripts`. Il build su Vercel non installa `typescript` e `@astrojs/check` (servono solo a `npm run check`) e non esegue gli script di installazione dei pacchetti. Un pacchetto che serve al build va in `dependencies`.
- Font: `src/styles/global.css` dichiara solo i file Latin e Latin Extended di Inter Variable, e `src/layouts/Base.astro` precarica il file Latin. Se un testo richiede un altro alfabeto (greco, cirillico, vietnamita) aggiungi la regola `@font-face` corrispondente da `@fontsource-variable/inter/index.css`.
- `vercel.json` contiene anche i redirect dai vecchi URL italiani (`/eventi/…`, `/chi-siamo/`) verso quelli nuovi in un solo salto.
- `middleware.ts` (Routing Middleware di Vercel, nella radice) serve `/cli.txt` a chi apre la home con `curl`, `wget` o HTTPie. Una rewrite in `vercel.json` non basta, perché `index.html` ha la precedenza. Si verifica solo su un deploy Vercel: `curl -i https://<anteprima>/`.
- Pagine e file generati dai dati a ogni build: `/faq/` e `/it/` (testi in `src/lib/faq.ts`), `/llms.txt` e `/cli.txt` (`src/lib/text.ts`), `/events.ics` (ultimi dodici mesi più eventi futuri). I dati strutturati condivisi (Organization, WebSite, FAQPage, BreadcrumbList) sono in `src/lib/seo.ts`.
- Card per i social: `src/pages/og/[...card].png.ts` disegna a ogni build un PNG 1200×630 per ogni evento, ogni edizione di DevFest e `/talks/` (layout in `src/lib/og.ts`, con `satori` e `sharp`; i file woff arrivano da `@fontsource/inter`). Non c'è niente da esportare a mano. I tre pacchetti servono al build, quindi stanno in `dependencies`; non entrano nella funzione serverless perché li importa solo una route prerenderizzata.
- `public/robots.txt` ammette motori di ricerca, assistenti AI e crawler di addestramento AI (scelta di dicembre 2026) ed esclude solo `/api/`. Per escludere l'addestramento cambia `Allow` in `Disallow` nel terzo gruppo.

## Form di candidatura

**I form sono spenti per default.** Si accendono con `PUBLIC_FORMS_ENABLED=true` nelle variabili d'ambiente di Vercel, seguito da un nuovo deploy (il valore è letto al build). Da spenti, le pagine mostrano un link email precompilato con i campi utili e il link a Telegram, `/api/apply/` risponde 404, le pagine `/apply/` non vengono generate e `/privacy/` descrive solo il contatto via email e Telegram.

Tre form inviano a `src/pages/api/apply.ts` (URL `/api/apply/`, con lo slash finale): talk su `/speaker/`, partnership su `/sponsor/`, organizer su `/organizer/`. Campi, messaggi di errore (uguali nel browser e sul server) e pagine di arrivo sono in `src/lib/applications.ts`. Flusso:

1. Validazione. Con JavaScript il form mostra gli errori campo per campo e riceve JSON. Senza JavaScript valida il browser; se il server trova errori risponde con una piccola pagina HTML con l'elenco e il link "Go back" (il browser conserva il testo scritto; lo script del link è `public/apply-back.js`).
2. Antispam: campo nascosto `xq_note` (nome senza significato, così l'autofill non lo riempie) e tempo di compilazione misurato nel browser (`elapsed`, meno di 2 secondi è sospetto). Un invio sospetto **non viene scartato**: la mail al team parte con `[suspect]` nell'oggetto e la riga `flag: suspect`, solo la conferma al mittente viene saltata.
3. Limite: 5 invii accettati ogni 10 minuti per IP (`clientAddress`, best effort per istanza calda). Gli invii con errori non contano.
4. Resend manda la mail a `candidature@` (corpo `chiave: valore`, con la riga `token:`). Solo se questa riesce l'invio è valido. La conferma al candidato parte subito dopo: l'endpoint aspetta al massimo 4 secondi per sapere se è partita (`confirmed` nella risposta JSON) e `waitUntil` di `@vercel/functions` la porta a termine in ogni caso.
5. Risposta: JSON `{ ok, confirmed }` per il form con JavaScript; senza JavaScript redirect a `/apply/sent/<tipo>/` (conferma inviata) o `/apply/received/<tipo>/` (conferma fallita o non ancora partita), pagine statiche noindex. In caso di errore di invio o limite superato il redirect porta a `/<pagina>/#apply-error`, dove il box di errore compare anche senza JavaScript (CSS `:target`).
6. n8n legge `candidature@` via IMAP. Workflow importabile: `ops/n8n-applications.json`.

Variabili d'ambiente (vedi `.env.example`, da impostare su Vercel): `RESEND_API_KEY`, `APPLICATIONS_TO`, `MAIL_FROM`, `REPLY_TO`, `APPLICATIONS_SECRET`. Senza le prime tre o senza `APPLICATIONS_SECRET` l'endpoint risponde con errore. `RESEND_API_URL` serve solo ai test, per puntare a un mock locale di Resend.

Workflow n8n:

- "Parse submission" normalizza i ritorni a capo (`\r\n`), accetta solo mail il cui indirizzo From ha esattamente il dominio `send.gdgcloudmilano.it` **e** la riga `token:` uguale a `APPLICATIONS_SECRET` (imposta la costante `TOKEN` nel nodo). Il token non finisce nel foglio.
- Le mail che non passano i controlli non vengono ignorate: il ramo "Unparsed notice" manda al gruppo Telegram un avviso "Unparsed mail in candidature@" con mittente, oggetto e motivo.
- Le candidature valide vanno prima su Google Sheets (valori RAW, celle che iniziano con `=`, `+`, `-`, `@` prefissate da `'`), poi su Telegram. Entrambi i nodi riprovano 3 volte e continuano in caso di errore; se il foglio fallisce il messaggio Telegram lo segnala.
- Imposta in Workflow settings un Error workflow (`settings.errorWorkflow`) che avvisi gli organizzatori se un'esecuzione fallisce.

Se cambi il formato del corpo mail (`toMailBody`), aggiorna anche il nodo "Parse submission".

Setup una tantum:

- Resend: verifica il dominio `send.gdgcloudmilano.it` (sottodominio, così SPF e MX di Register.it restano intatti) aggiungendo i record DNS che Resend indica. Crea una API key con permesso di solo invio.
- Register.it: crea la casella `candidature@gdgcloudmilano.it` con accesso IMAP.
- Segreto: genera `APPLICATIONS_SECRET` (per esempio `openssl rand -hex 24`), mettilo su Vercel e nella costante `TOKEN` del nodo "Parse submission".
- n8n: importa `ops/n8n-applications.json`, collega credenziali IMAP, Telegram (bot nel gruppo organizzatori, imposta il chat id in entrambi i nodi Telegram) e Google Sheets (foglio `Applications` con le colonne `id, received, type, flag, name, email, organization, title, abstract_or_message, format, level, availability, link, status`).
- Retention: le candidature si cancellano dopo 12 mesi (vedi `/privacy/`). Ricordati di ripulire casella e foglio.

Test locale dell'endpoint: avvia un mock HTTP che risponde 200 a `POST /emails`, poi `npm run build` e servi la funzione con `RESEND_API_URL=http://127.0.0.1:<porta>/emails` e le altre variabili impostate.

## Da completare

- DevFest Milano 2018 e 2019 (vedi `todo` in `data/devfest.json`).
- Conferma di anno di fondazione e data del cambio di nome (`data/community.json`, `history`).

## Foto

Le foto stanno in `public/images/photos/<gruppo>/`, una cartella per evento (stesso slug di `events.json` o id di `devfest.json`) più `generic/` per le foto generiche (hero, chi siamo). Ogni foto ha la versione grande (`<nome>.webp`, max 1920 px) e la miniatura (`<nome>-thumb.webp`, max 600 px). L'elenco con dimensioni, album di origine e data di scatto è in `data/photos.json`.
