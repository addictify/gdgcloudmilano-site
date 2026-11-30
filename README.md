# gdgcloudmilano.it

Sito della community GDG Cloud Milano. Astro, sito statico, ospitato su GitHub Pages.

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

## Pubblicazione su GitHub Pages

1. Su GitHub: Settings, Pages, Source = GitHub Actions.
2. Settings, Pages, Custom domain = `gdgcloudmilano.it`, poi attiva "Enforce HTTPS".
3. Nel DNS del dominio: quattro record `A` verso `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` e un `CNAME` per `www` verso `<utente>.github.io`.

Il workflow `.github/workflows/deploy.yml` pubblica a ogni push su `main` e ogni giorno alle 04:00 UTC, così "prossimo evento" e gli elenchi passato/futuro restano aggiornati.

## Da completare

- DevFest Milano 2018 e 2019 (vedi `todo` in `data/devfest.json`).
- Conferma di anno di fondazione e data del cambio di nome (`data/community.json`, `history`).

## Foto

Le foto stanno in `public/images/photos/<gruppo>/`, una cartella per evento (stesso slug di `events.json` o id di `devfest.json`) più `generic/` per le foto generiche (hero, chi siamo). Ogni foto ha la versione grande (`<nome>.webp`, max 1920 px) e la miniatura (`<nome>-thumb.webp`, max 600 px). L'elenco con dimensioni, album di origine e data di scatto è in `data/photos.json`.
