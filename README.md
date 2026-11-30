# Anti Pencilslop

A dependency-free static studio site for [antipencilslop.info](https://antipencilslop.info), deployed with GitHub Pages. No build step or backend is required. Keep the root `CNAME` file in place for the custom domain.

## Pages

- `index.html`: studio home. It has the hero, the manifesto, the Copperfield and Ironfield flagship cards (with AEGIS/OPFOR faction toggles), the Copperfield theater and ordnance briefing, the Ironfield systems overview, the devlog/roadmap timeline, the Pencilslop detector, and the community links.
- `ironfield.html`: the Ironfield unit roster. It lists 19 units across 8 classes, with role filters, an AEGIS / OPFOR / compare view, and Armor, Firepower, Mobility, and Optics ratings.

Shared files: `styles.css`, `app.js` (menu, links, and the index widgets; each one is skipped on pages that don't have it), `ironfield.js` (roster data and rendering), and `assets/`. All paths are relative, so the site works at the domain root and from a local file.

## Editing content

- **Community links**: edit `studioLinks` near the top of `app.js`. An empty entry renders as "not published". `tiktok` and `ironfield` are empty until those destinations are public.
- **Ironfield roster**: edit `ironfieldUnits` in `ironfield.js`. Unit names are working designations and all ratings are provisional placeholder values. The page shows a "Provisional data" notice until you replace them and remove that notice in `ironfield.html`.
- **Logos and gameplay media**: each flagship card has a `.logo-slot` (CF/IF monogram) and a `.media-slot` figure. Drop a logo image into the slot and replace the concept-art `<img>` with a gameplay capture in `assets/`.
- **Devlog**: add or edit `<li>` items in the `.timeline` list in `index.html`. Use the classes `log-done`, `log-active`, or `log-next`.

The field illustrations (`assets/field.svg`, `assets/ironfield-field.svg`) and recon maps are original interface art, not screenshots. Telemetry is simulated, and ordnance stats and unit ratings are fictional in-game values. Google Fonts is the only external page dependency; system fonts take over if it is unavailable.

## Tests

Run `node tests/smoke.mjs` with Node.js 22+ and Chrome to check both pages: widgets, faction toggles, roster filters, the mobile menu, links, and layout from 320 to 1440px. Set `CHROME_PATH` if Chrome isn't installed at its default location. The `tests/` directory is not required for deployment.
