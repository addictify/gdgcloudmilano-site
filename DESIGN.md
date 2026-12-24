---
name: GDG Cloud Milano
description: The Google Cloud developer community in Milan.
colors:
  graphite: "#2f3540"
  graphite-showcase: "#383f4c"
  graphite-ink: "#f8fafc"
  graphite-muted: "#cbd2dc"
  graphite-card: "rgb(255 255 255 / 0.08)"
  graphite-border: "rgb(255 255 255 / 0.18)"
  sky-on-graphite: "#93c5fd"
  paper: "#ffffff"
  mist: "#f6f7f9"
  ink: "#181c24"
  ink-muted: "#525a66"
  rule: "#e2e5ea"
  control-rule: "#7c8491"
  cobalt: "#2563eb"
  cobalt-deep: "#1d4ed8"
  cobalt-ink: "#1a56db"
  gdg-blue: "#1a73e8"
  gdg-red: "#d93025"
  gdg-red-ink: "#b91c1c"
  gdg-red-soft: "#fca5a5"
  gdg-green: "#188038"
  gdg-green-ink: "#137333"
  gdg-green-soft: "#86efac"
  gdg-amber: "#f9ab00"
  gdg-amber-ink: "#b45309"
typography:
  display:
    fontFamily: "'Inter Variable', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif"
    fontSize: "clamp(1.75rem, 1.1rem + 2.5vw, 2.75rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "'Inter Variable', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif"
    fontSize: "clamp(1.35rem, 1.05rem + 1.2vw, 2rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "'Inter Variable', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.28
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Inter Variable', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  item-title:
    fontFamily: "'Inter Variable', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.35
  body-small:
    fontFamily: "'Inter Variable', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Inter Variable', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif"
    fontSize: "0.8rem"
    fontWeight: 600
    lineHeight: 1.2
  button:
    fontFamily: "'Inter Variable', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.2
  figure:
    fontFamily: "'Inter Variable', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif"
    fontSize: "2.15rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
    fontFeature: "'tnum'"
rounded:
  tag: "0.35rem"
  tile: "0.5rem"
  control: "0.65rem"
  panel: "0.85rem"
  pill: "999px"
spacing:
  gutter: "clamp(1rem, 3.5vw, 2.5rem)"
  section: "clamp(2.25rem, 5vw, 4.75rem)"
  page-head: "clamp(1.25rem, 4vw, 3.25rem)"
  wrap: "65rem"
  measure: "64ch"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0.65rem 1.15rem"
    height: "2.6rem"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-deep}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0.65rem 1.15rem"
  button-light:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0.65rem 1.15rem"
  button-ghost-dark:
    backgroundColor: "transparent"
    textColor: "{colors.graphite-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0.65rem 1.15rem"
  button-quiet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0.65rem 1.15rem"
  button-quiet-hover:
    backgroundColor: "{colors.mist}"
  button-compact:
    padding: "0.4rem 0.85rem"
    height: "2.25rem"
  filter-chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    padding: "0.35rem 0.85rem"
    height: "2.5rem"
  filter-chip-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  pill:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.28rem 0.7rem"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0.6rem 0.8rem"
    height: "2.75rem"
  list-row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "0.95rem 1.25rem"
  list-row-hover:
    backgroundColor: "{colors.mist}"
  pillar-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "1.5rem"
  panel-on-graphite:
    backgroundColor: "{colors.graphite-card}"
    textColor: "{colors.graphite-ink}"
    rounded: "{rounded.panel}"
    padding: "1.35rem"
---

# Design System: GDG Cloud Milano

## Overview

**Creative North Star: "Architectural Graphite"**

The site is built like a drawing set: graphite sheets carry the titles, white sheets carry the record, and thin rules organize everything in between. Graphite appears in three places only: the sticky header, the band behind every page title (with a faint 20px dot grid, like drafting paper), and the DevFest Milano showcase. Everything else is white paper and a pale mist grey, divided by hairlines.

The proportions are the thesis: about 90% architectural neutrals, 8% cobalt for actions, 2% GDG colors as signals. Cobalt marks what can be clicked. The four GDG colors never decorate; each one says what kind of event something is, and each is paired with a shape so the meaning survives without color. Figures are set in tabular numerals and sit in ruled cells, so counts, dates and years read as data.

Imagery is the community itself: photographs taken at events and the official logos of hosts and partners. Motion is brief and functional (state changes in 0.12s to 0.16s, a staggered entrance for the timeline dots, bars that grow as the chart scrolls into view, a title that travels from a list into its page) and is switched off entirely under reduced motion.

This system rejects two things. GDG colors used as fills, gradients or rainbow decoration. Stock photography, illustration and generated images.

**Key Characteristics:**
- Graphite bands for header, page heads and the DevFest showcase; white and mist for everything else.
- Hairline rules and rounded, bordered containers instead of free-floating blocks.
- One typeface, Inter Variable, with tabular numerals for every figure.
- Cobalt for actions; GDG blue, red, green and amber only as event-type signals.
- Marks that pair shape with color: filled circle, larger red circle, hollow ring, rotated square.
- Real event photographs and official logos only.

## Colors

A neutral architectural palette with one action color and four small signals.

### Primary
- **Cobalt** (#2563eb): the action color. Fills the default button, the global focus ring and the form focus border.
- **Cobalt Deep** (#1d4ed8): hover state of Cobalt buttons and of text links.
- **Cobalt Ink** (#1a56db): link text on paper and mist, and the date column of the history list. Darker than Cobalt so body-size text holds contrast.

### Secondary
The GDG signals. Each has a fill value for marks and edges, an ink value for text on light surfaces, and where needed a soft value for text on graphite.
- **GDG Blue** (#1a73e8): meetups. Filled circular mark, top edge of the "propose a talk" card, left edge of the next-event card, blue track swatch.
- **GDG Red** (#d93025): DevFest Milano. Larger filled circular mark and the single peak figure in the KPI strip. **GDG Red Ink** (#b91c1c) for required-field asterisks, error text and invalid input borders. **GDG Red Soft** (#fca5a5) for the latest edition's year on graphite and the error box border.
- **GDG Green** (#188038): online events, drawn as a hollow ring, and the top edge of the "sponsor or host" card. **GDG Green Ink** (#137333) for the "Upcoming" badge text and card call to action. **GDG Green Soft** (#86efac) for the live dot and countdown badge on graphite.
- **GDG Amber** (#f9ab00): hackathons and other events, drawn as a rotated square with an ink outline, and the top edge of the "become an organizer" card. **GDG Amber Ink** (#b45309) for text in that color.

### Neutral
- **Graphite** (#2f3540): header (at 95% opacity over a 10px blur), page-head bands, mobile drawer, browser theme color.
- **Graphite Showcase** (#383f4c): the DevFest Milano band on the home page, one step lighter than the header.
- **Graphite Ink** (#f8fafc): text on graphite. **Graphite Muted** (#cbd2dc): secondary text, breadcrumbs and inactive navigation on graphite.
- **Graphite Card** (white at 8%) and **Graphite Border** (white at 18%): panels and outlines that sit on graphite.
- **Sky on Graphite** (#93c5fd): the current-page underline in the header, the active drawer link and the next-event kicker. The only blue used for text and underlines on graphite.
- **Paper** (#ffffff): page background, cards, list rows, inputs.
- **Mist** (#f6f7f9): alternate section background, table heads and captions, row hover, quiet panels.
- **Ink** (#181c24): text, the pressed filter chip, the ink button, the skip link.
- **Ink Muted** (#525a66): secondary text, dates, captions, placeholder text.
- **Rule** (#e2e5ea): every hairline: section dividers, card borders, row separators.
- **Control Rule** (#7c8491, `--control-line`): outline of interactive controls (filter chips, text inputs, search). Darker than Rule so the boundary reaches 3:1 on paper and on mist.

### Named Rules
**The 90/8/2 Rule.** Roughly 90% of any screen is architectural neutral (graphite, paper, mist, ink, rule), 8% is cobalt action, 2% is GDG signal. If a screen looks colorful, a signal has been promoted to decoration.

**The Signal Rule.** GDG blue, red, green and amber appear only as event-type marks, thin accent edges (3px to 4px), status badges and one peak figure. They are never fills, gradients or rainbow decoration.

**The Shape and Color Rule.** A mark never relies on color alone. Meetup is a filled circle, DevFest a larger filled circle, online a hollow ring, hackathons and other events a rotated square. On graphite every mark gets a 1.5px white edge so it stays above 3:1.

## Typography

**Display, Body and Label Font:** Inter Variable (self-hosted), with -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif as fallback.

One family does everything. Hierarchy comes from weight and size, not from a second typeface. The `.mono` class does not switch to a monospace face; it turns on tabular numerals, so dates, years and counts align in columns while staying in Inter.

### Hierarchy
- **Display** (700, clamp(1.75rem, 1.1rem + 2.5vw, 2.75rem), line-height 1.1, tracking -0.025em, balanced wrap): the page title, one per page, always on a graphite band.
- **Headline** (700, clamp(1.35rem, 1.05rem + 1.2vw, 2rem), line-height 1.1, tracking -0.025em): section titles. Fixed at 1.25rem under 48rem so it stays a clear step below Display.
- **Title** (700, 1.125rem, line-height 1.28, tracking -0.01em): card and group titles. Panel headings inside asides use 1.15rem.
- **Body** (400, 1rem, line-height 1.6, max 64ch, pretty wrap): running text. Hero lead text is 1.05rem at line-height 1.55.
- **Item Title** (600, 0.9375rem, line-height 1.35, `--text-md`): the title of a row, card or pager link, one step below Body. Definition values (weight 500) and the DevFest lead on the home page (weight 400) use the same size.
- **Body Small** (400, 0.875rem, line-height 1.5, `--text-sm`): text inside cards, panels and lists, form labels, the footer.
- **Label** (600, 0.8rem, line-height 1.2, `--text-xs`): pills, tags, table heads, dates, captions, badges and the detail line under an item title. 0.8rem is the floor; nothing is smaller except chart axis text.
- **Button** (600, 0.875rem, line-height 1.2): all button variants; compact buttons drop to 0.8rem.

Text below 1rem has three steps only (0.9375rem, 0.875rem, 0.8rem), set through `--text-md`, `--text-sm` and `--text-xs`. The arrow after an external link is sized in em, relative to its text.
- **Figure** (700, 2.15rem, line-height 1.05, tracking -0.03em, tabular numerals): KPI numbers. DevFest edition years use the same treatment at 1.45rem.

### Named Rules
**The Tabular Rule.** Every date, year, count and time carries `.mono` so its digits are tabular. Numbers are the evidence; they line up.

## Layout

A single centered column, `min(100% - 2 × gutter, 65rem)`, with a fluid gutter (clamp(1rem, 3.5vw, 2.5rem)). Prose is capped at 64ch.

Sections stack vertically with clamp(2.25rem, 5vw, 4.75rem) of padding and a hairline below each. Page heads on graphite use clamp(1.25rem, 4vw, 3.25rem). Inside sections the recurring gaps are 0.5rem to 0.65rem between controls, 1rem to 1.25rem inside cards, 1.5rem below section headings and 2.5rem to 3.5rem between columns.

Two-column sections are asymmetric and alternate sides: hero 7fr/5fr, DevFest showcase 5fr/7fr, partners 4fr/8fr, join pages 7fr/5fr with a sticky aside, FAQ 17rem/1fr with a sticky table of contents. The KPI strip is four equal ruled cells. The photo grid is 12 columns with spans computed so leftover photos fill the last rows.

Breakpoints, as max-widths:
- **64rem**: navigation gaps tighten.
- **56rem**: desktop navigation becomes a "Menu" disclosure with a full-width drawer; the header drops from 4rem to 3.25rem; the FAQ table of contents stops being sticky.
- **48rem**: the main breakpoint. Every two-column section becomes one column, the KPI strip becomes 2×2, list rows restack, the timeline matrix is replaced by a year accordion.
- **40rem**: photo grid goes to two per row; lightbox controls move below the photo.
- **26rem**: the header call to action moves into the drawer.

Standard controls are 2.5rem to 2.75rem tall, and standalone text links grow to 2.75rem on phones. Compact buttons (`.btn--compact`) in the header, heading rows and cards are 2.25rem tall, 2.4rem on phones. The header is sticky; anchors compensate with `scroll-padding-top: 4.5rem`.

## Elevation & Depth

Depth currently comes from tone and line: paper against mist, graphite against paper, and a 1px Rule border around every container. Shadows are few and each has one job.

**Shadow Vocabulary:**
- **Floating menu** (`0 18px 36px rgb(15 23 42 / 0.22)`): the "Get involved" dropdown, the only element that floats above the page.
- **Card lift** (`0 10px 24px rgb(15 23 42 / 0.06)` with a 2px rise): hover state of the three "Get involved" cards.
- **Mark edge on graphite** (`0 0 0 1.5px rgb(255 255 255 / 0.85)`): contrast ring around event marks on dark bands.
- **Future event ring** (`0 0 0 2px #ffffff, 0 0 0 4px` Ink): a timeline dot whose date has not happened yet.
- **Target edge** (`inset 3px 0 0` Cobalt): the session row addressed by the URL fragment.

Two surfaces blur what is behind them: the sticky header (10px) and the next-event card on the hero (8px). The hero band carries one soft radial glow behind the title.

## Shapes

Corners are gently rounded and step with size. Every radius comes from one of five tokens:

- **Tag** (0.35rem, `--radius-tag`): tags, badges, counts.
- **Tile** (0.5rem, `--radius-tile`): photo tiles, avatars, menu items, small note boxes.
- **Control** (0.65rem, `--radius-control`): buttons, inputs, logo tiles and chips, link cards in the drawer.
- **Panel** (0.85rem, `--radius-panel`): cards, lists, panels, the dropdown, pager links.
- **Pill** (999px, `--radius-pill`): pills, filter chips, tab pills, lightbox controls.

Circles (marks, step numbers) use 50%, the diamond mark keeps a 2px corner, and the focus ring its own 4px.

Containers are bordered, not filled: a 1px Rule border on paper, or a Graphite Border on graphite. Lists are a single rounded container with hairline separators between rows. The container does not clip its content; the first and last rows round their own corners, so keyboard focus rings are never cut off.

Accent edges mark a container's subject with a GDG color: a 3px top edge on the "Get involved" cards, a 4px top edge on the application form, a 4px left edge on the next-event card and on the join-page aside.

Marks are the recurring small form: a 0.7rem circle by default, resized through `--size`, drawn as a filled circle, a ring, or a rotated square.

## Components

Every interactive element shares one focus treatment: a 3px Cobalt outline offset by 3px, switching to white on graphite. Inside lists and menus the outline is inset by 3px so it stays within the row.

### Buttons
Compact and squared-off, never pill-shaped. All variants share 0.65rem corners, 0.65rem × 1.15rem padding, a 2.6rem minimum height, Button type and a 0.15s color transition.
- **Primary** (`.btn`): Cobalt fill, white text; Cobalt Deep on hover. The default action on paper and mist.
- **Ink** (`.btn--ink`): Ink fill, white text; #0f172a on hover. Form submit and the timeline "Details" action.
- **Light** (`.btn--light`): white fill, Ink text; #f1f5f9 on hover. The primary action on graphite.
- **Ghost on graphite** (`.btn--ghost-dark`): transparent, white border at 60%, Graphite Ink text; white at 10% fill and 85% border on hover. The secondary action on graphite.
- **Quiet** (`.btn--quiet`): Paper fill, Rule border, Ink text; Mist fill and a Cobalt Deep border on hover, so the hover still reads on a mist panel. The secondary action on paper, and at compact size the link to a full photo album.
- **Compact** (`.btn--compact`): a size modifier for any variant. 2.25rem tall (2.4rem under 48rem), 0.4rem × 0.85rem padding, 0.8rem text. Used for the header call to action, the next-event card, the timeline caption and the album links.
- **Disabled**: 65% opacity with a progress cursor while a form submits.
- Links that leave the site get a small ↗ arrow, added by CSS and silent for screen readers.

### Chips and pills
- **Pill** (`.pill`): a static label. Mist fill, Rule border, Label type, fully rounded; on graphite, white at 10% with a Graphite Border.
- **Filter chip** (`.filter-chip`): a toggle button. Paper fill, Control Rule outline, Ink Muted text, 2.5rem tall; Ink text and outline on hover; Ink fill with white text when `aria-pressed="true"`. Chips wrap onto more lines on phones; they do not scroll sideways.
- **Tab pill** (join pages): the same shape on graphite. Graphite Border and Graphite Muted text; white fill with Ink text for the current page.
- **Badges and tags**: 0.35rem corners, Label type. "Upcoming" is GDG Green at 14% with GDG Green Ink text; tags on graphite are outlined in white at 22%.

### Marks
The event-type legend, used in lists, the timeline, filters and captions. See The Shape and Color Rule. Sizes run from 0.5rem (accordion summaries) to 1.05rem (DevFest dots in the timeline).

### Event list
A ruled ledger of events. One bordered container (0.85rem corners); each row is a single link laid out as mark, date, title with detail line, and status. Padding 0.95rem × 1.25rem. On hover the row turns Mist and the title turns Cobalt Ink. Under 48rem the date moves above the title. The title shares a view-transition name with the page it opens.

### Timeline (signature component)
Every event since 2018 on one sheet. On desktop it is a matrix: one ruled row per year, twelve month columns, a total at the right, with each event a mark placed in its month. Empty months show a faint dot; a year with no events stays visible as a mist row reading "No events recorded". Hovering or focusing a mark scales it (1.38×) and updates the caption bar below with date, title, venue and a "Details" button. Marks enter with a staggered pop (0.4s each, 23ms apart) the first time the matrix is seen. Filter chips above hide and show marks by type and update the yearly totals. Under 48rem the matrix is replaced by a year accordion: year, a row of mini marks, a count, and the events as rows.

### Speaker matrix
The timeline's grammar applied to people, on `/talks/` below the directory: one ruled row per speaker with three or more appearances, one column per year, each appearance a mark linking to its event. Marks sit in 1.5rem targets. Under 48rem the name moves above its row and years shorten to two digits.

### Speaker directory
A ruled ledger, A to Z by first name, with a sticky letter on the left: name and role, then each talk with its mark, title and event. The topic chips carry a count. On phones the list starts folded after two letters, with a Quiet button to show the rest. A search or a topic replaces the directory with one row per talk (title, speakers, event), matches in the title or name first, then newest first.

### Agenda grid
The DevFest day at a glance: a column per track (swatch and name), a row per time slot, each session a bordered Paper cell with 0.5rem corners that jumps to its entry in the session list. Breaks are full-width Mist rows. Shown above 56rem only; phones get the list.

### Topic list
Ruled two-column list on Mist (home page): topic name at weight 600, count at the right in tabular numerals. Each row opens `/talks/` filtered.

### Share cards
1200×630 pictures for link previews, drawn at build time in the same system: Graphite with the dot grid, the wordmark on its white chip, the event kind with its mark, the title in Inter 700, and up to three facts under a hairline.

### KPI strip
Four ruled cells directly under the hero. Each has a Figure number and a Label-size description that states what was counted and as of when. One number, the latest DevFest registration count, is set in GDG Red. A cell whose figure has a page behind it is a link to that page, with its description underlined.

### Cards and panels
- **Pillar card** ("Get involved"): Paper, Rule border, 3px top edge in a GDG color, 1.5rem padding, title, short text and a text call to action in the matching ink color. Lifts 2px with a soft shadow on hover.
- **Panel on graphite** (next event, "Don't miss the next event"): Graphite Card fill, Graphite Border, 0.85rem corners. The next-event card adds a 4px GDG Blue left edge and a countdown badge in GDG Green Soft.
- **Aside panel** (join pages): Mist fill, Rule border, 4px left edge in the page's GDG color, sticky beside the text; it moves above the content on phones.
- **Step list**: numbered circles (1.65rem) in the page's accent color with a title and a muted line.

### Inputs and forms
Plain, full-width fields. Paper fill, 1px Control Rule outline, 0.65rem corners, 2.75rem minimum height, 1rem text. Labels are Body Small at weight 600 above the field; hints are Label size in Ink Muted.
- **Focus**: 3px GDG Blue outline at 1px offset and a Cobalt border.
- **Invalid**: 2px GDG Red Ink border, with padding reduced by 1px so the text does not move, and an error line in GDG Red Ink below the field.
- **Checkbox**: 1.5rem, Ink accent color.
- **Status boxes**: success is #effaf3 with a #86d3a0 border; error is #fef2f2 with a GDG Red Soft border and can be shown without JavaScript through `:target`.
- **Search** (events page): the same field at 2.35rem height with Body Small text.

### Navigation
- **Header**: Graphite at 95% over a 10px blur, 4rem tall, sticky. The wordmark sits on a white chip (0.65rem corners) because its grey text would not reach contrast on graphite. Links are Graphite Muted at weight 500; white on hover; the current page is white with a 2px Sky on Graphite underline. A Light button on the right carries the main call to action.
- **Dropdown**: Paper panel, 0.85rem corners, Floating menu shadow. Each item has a title and a muted hint; hover and current page turn Mist. Built on `<details>`, so it opens without JavaScript.
- **Mobile drawer**: full-width Graphite sheet under the header. Ruled link list, then outlined cards for the join pages, then a Ghost button.
- **Breadcrumbs**: Label size, Graphite Muted, slash separators, current page in Graphite Ink at weight 600.
- **Footer**: Paper, three columns (1.5fr, 1fr, 1fr), Ink Muted links without underline until hover, a ruled legal line at the bottom.

### Logos and photos
- **Logo tile**: white tile with a Rule border and 0.65rem corners. Logos are shown in greyscale at 82% opacity and return to full color on hover. Partners without a logo get a text badge of the same shape.
- **Photo grid**: tiles with 0.5rem corners and a 0.5rem gap, cropped to shared row heights; a photo zooms 3% on hover. Tiles open the lightbox.
- **Lightbox**: a full-screen near-black sheet (rgb(15 18 24 / 0.96)), the photo centered with a caption, and fully rounded outlined controls for previous, next and close.

### Registrations chart
A small bar chart inside a Graphite Card panel on the DevFest band: one neutral bar (#aab4c3) per edition, the value above and the year below. Bars grow as the chart scrolls into view.

## Do's and Don'ts

### Do:
- **Do** keep to the 90/8/2 proportion: neutrals first, Cobalt (#2563eb) for actions, GDG colors as the last 2%.
- **Do** pair every GDG color with its mark shape, and add the 1.5px white edge when a mark sits on graphite.
- **Do** use Cobalt Ink (#1a56db) for link text on light surfaces and Sky on Graphite (#93c5fd) for blue on dark bands.
- **Do** set every date, year, count and time in tabular numerals with `.mono`.
- **Do** put the page title on a graphite band and the content on paper or mist below it.
- **Do** outline filter chips and form fields with Control Rule (#7c8491, `--control-line`) or darker. Rule (#e2e5ea) is for containers, dividers and the Quiet button.
- **Do** take every radius and every text size below 1rem from the tokens in `global.css` (`--radius-*`, `--text-xs`, `--text-sm`, `--text-md`) instead of writing a new value.
- **Do** keep standard controls 2.5rem to 2.75rem tall, and use `.btn--compact` (2.25rem, 2.4rem on phones) for buttons in the header, heading rows and cards.
- **Do** round the first and last row of a list instead of clipping the container, so focus rings stay visible.
- **Do** use photographs from the community's own events and the official logos of hosts and partners.
- **Do** wrap every animation so it is off under `prefers-reduced-motion: reduce`.

### Don't:
- **Don't** use GDG blue, red, green or amber as fills, gradients or rainbow decoration.
- **Don't** use stock photography, illustration or generated images.
- **Don't** rely on color alone to tell event types apart.
- **Don't** use GDG Blue (#1a73e8) for buttons or link text; actions are Cobalt.
- **Don't** set text below 0.8rem.
- **Don't** let filter chips scroll sideways on phones; they wrap.
