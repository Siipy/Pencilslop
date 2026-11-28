# Anti Pencilslop

A dependency-free, single-page studio site. Open `index.html` in a browser or deploy the directory to any static host. No build step or backend is required. Keep `styles.css`, `app.js`, and `assets/` beside `index.html`.

Before public launch, set `studioLinks` near the top of `app.js` to the official HTTPS Discord invite, Roblox community, and Copperfield experience URLs. Without these URLs, the site identifies the channels as unpublished and the hero’s Copperfield button leads to the on-page showcase.

The field illustration and recon maps are original interface art, not screenshots. Telemetry is simulated, and ordnance stats are fictional in-game values. Google Fonts is the only external page dependency; system fonts take over if it is unavailable.

Run `node tests/smoke.mjs` with Node.js 22+ and Chrome to check the widgets, mobile menu, and responsive layout. Set `CHROME_PATH` if Chrome isn't installed at its default location. The `tests/` directory is not required for deployment.