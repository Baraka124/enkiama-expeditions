# Enkiama Expeditions

The website for Enkiama — locally grounded, individually composed journeys through Tanzania.

> **Design governance:** Before redesigning or visually extending any public page, read [`ENKIAMA_DESIGN_BENCHMARK_MASTER.md`](ENKIAMA_DESIGN_BENCHMARK_MASTER.md). It is the canonical benchmark, media, interaction, performance and page-family reference for the public site.

A static site at runtime: plain HTML, JavaScript and compiled CSS. The public
site still deploys directly to GitHub Pages, but the design system is now built
with Tailwind CSS v4. The compiled stylesheet is committed to the repository,
so the host does not need Node or a server-side build step.

## Tailwind design system

The public design system lives in `src/enkiama.css` and compiles to
`assets/css/enkiama.css`.

The Enkiama signature tokens are defined with Tailwind `@theme static`:
warm paper/ivory, bone, clay, sage, olive, forest, brass and ink, together with
Fraunces and Instrument Sans. During migration, Tailwind utilities use the
`tw:` prefix so they cannot collide with existing editorial component names.

For local development:

```bash
npm install
npm run watch:css
```

For a production build:

```bash
npm run build:css
```

The generated `assets/css/enkiama.css` is committed. A GitHub Actions workflow
also recompiles it whenever the Tailwind source, landing page, package metadata
or workflow changes.

### Migration rule

Do not redesign while migrating a page. Preserve the current rendered result,
move reusable layout/spacing/typography into Tailwind first, and keep custom CSS
only for genuinely art-directed components such as the hero, Six Worlds and
media cropping. JavaScript behaviour should target IDs or `data-*` hooks
rather than styling classes.

## Structure

```
/                         (public site — these become the live URLs)
  index.html              →  enkiama.com
  tanzania.html           →  enkiama.com/tanzania
  how.html                →  enkiama.com/how
  family.html             →  enkiama.com/family
  notes.html              →  enkiama.com/notes
  stories.html            →  enkiama.com/stories
  journeys.html           →  enkiama.com/journeys   (public teaser gallery)
  begin.html              →  enkiama.com/begin

/journeys/                (private — unlisted, not linked from the public site)
  styles.css              (stylesheet for the itinerary documents)
```

## The privacy model

This repository is public, so anything committed here can be read by anyone,
including files the site never links to. Never commit a guest's itinerary,
name or link.

Guest journeys belong in the database. Create a booking in `admin.html`; it
generates a private link (`journey.html?k=<token>`) that loads that booking
only when the token matches. Send that link directly to the group.

## Deploying with GitHub Pages

The `.nojekyll` file is included so GitHub Pages serves all files and folders
as-is (without it, Jekyll can ignore some files). In the repo settings, enable
GitHub Pages from the `main` branch, root folder. The site will be live at
`https://baraka124.github.io/enkiama-expeditions/` — or point a custom domain
(enkiama.com) at it.

## Fonts

Fraunces and Instrument Sans load from Google Fonts on the public pages. The
itinerary documents additionally use EB Garamond, Cormorant Garamond, Playfair
Display, and Outfit. All load over the network; no local font files needed.

## How the site is put together (December 2026)

- `scripts/menu.partial` and `scripts/footer.partial` are the only copies to edit. Run `python3 scripts/build_menu.py` to write them into every page.
- `assets/css/voice.css` sets the type. `house.css` is the design of every page about us, help, booking, enquiries and real journeys. `place.css` and `place-sim.css` are the place pages. `dossier.css` covers the Kilimanjaro route pages.
- `assets/css/header.css`, `assets/js/header.js`, `assets/js/talk.js`: the bar, the menu and the letter to Enkiama. The phone number lives only in `talk.js`.
- `data/*.json` holds parks, journeys and routes. Pages read from there, so facts are changed in one place.
- `docs/design-notes/` keeps the older planning notes.
- Before publishing: `python3 scripts/site_integrity.py` and `npx playwright test`.

## Spanish pages

`es/` is written by `python3 scripts/build_es.py` from the English pages. Words on the pages live in
`i18n/es.txt`, words said by scripts in `assets/js/es.js`. After changing an English page run
`build_menu.py`, then `build_es.py`: it stops and lists any sentence that has no Spanish yet.
Do not edit files in `es/` by hand.
