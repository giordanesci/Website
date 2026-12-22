# Giordano's pics

Photography portfolio. Astro, static output, almost no JavaScript, no UI framework.
Live address: https://giordanesci.github.io/Website/ (GitHub Pages, deployed by `.github/workflows/deploy.yml` on every push to `main`).

## Commands

- `npm run dev`: local site at http://localhost:4321/Website/
- `npm run import`: make web copies from `photos/`
- `npm run todos`: list every TODO left in the content
- `npm run check`, `npm run build`, then `npm run check:links`: run all three before pushing

## Rules that must not be broken

- Never modify, rename or delete anything in `photos/`. It and `references/` stay out of git.
- `references/` is inspiration for layout only. Never copy code, text, logos or photos from those sites.
- Never identify people or guess locations. Write TODO and ask.
- The `example-…` places are invented, at the owner's request, to try out the map. They say nothing about where photos were taken. Replace them with real places, then delete them.
- Only the import script writes to `src/assets/photos/`. It strips GPS and all other metadata.
- The GitHub build must work without `photos/`.
- Build links with `link()` from `src/lib/site.ts`, so they work under `/Website/`.
- Ask before pushing.

## Design

- Minimal and quiet: white background, near-black text (`--ink`), one font (Inter, self-hosted). The photos provide the colour. No shadows, rounded cards, badges or other decoration.
- Header: slim, white, fixed; the current page is underlined; hamburger menu below 700 px.
- Home: the hero photo scrolls up normally while its title stays in place and fades. The title is gone when the first row appears. Half a screen of white separates the hero from the rows.
- Home rows: 3 photos, edge to edge, no gaps, identical sizes within a row; 1 column below 640 px. A last row of 1 or 2 photos fills the width.
- Tiles (Pictures, People): square, small gaps, centred white title, slight dark gradient; 4, 2 or 1 columns; slow zoom of at most 1.08 on hover and keyboard focus.
- Theme pages and the viewer never crop photos.
- Respect `prefers-reduced-motion`, keep focus visible, and avoid layout shift. Only the hero and portraits load eagerly.
- Check changes at 390, 768 and 1440 px.

## Add a photo

1. Put the JPG in `photos/` and run `npm run import`. RAW files are skipped.
2. Fill in the new file in `src/content/photos/`. It has the same name as the photo, in lowercase with dashes:
   - `title`; `alt`: what is visible, in one sentence
   - `themes`: names of files in `themes/`, for example `[landscape, night]`
   - `place`: the name of a file in `places/`, or TODO
   - `focal`: what stays visible when cropped, across then down. `0% 50%` keeps the left edge, `50% 100%` the bottom.
3. If the import reports GPS coordinates, use them only after the owner approves.
4. To show it on Home, add its name to `photos` in `src/content/home.yaml`. That file also sets the order, the hero and the row shapes.

## Add a theme

1. Create `src/content/themes/<name>.yaml` with `title`, `order` (position on the page) and `cover` (a photo's name).
2. Add `<name>` to the `themes` of its photos.

## Add a place

1. Create `src/content/places/<name>.yaml` with `name`, `country`, `latitude` and `longitude` (2 decimals; south and west are negative).
2. Set `place: <name>` in its photos. Photos that share a place share one dot. A place without photos is not shown.

## Add a person

1. Import their portrait as a photo.
2. Create `src/content/people/<name>.md` with `name` and `portrait` (the photo's name) between the `---` lines, and a short paragraph below.

About me works the same way, in `src/content/about.md`.

## Map imagery

EOX Sentinel-2 cloudless **2016**, CC BY 4.0, no key. The credit under the map is required. The layers for 2018 and later are for non-commercial use only, so do not switch to them without checking https://cloudless.eox.at/license-non-commercial. The free service has rate limits and no uptime guarantee, so the widest zoom levels are stored in `public/earth/` (made by `scripts/fetch-earth.mjs`, which only needs running if they are lost). EOX is contacted only when zooming in.
MapLibre is loaded only on Places, and needs the `setWorkerUrl` line in `src/scripts/places-map.ts`.
