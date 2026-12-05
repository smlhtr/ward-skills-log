# Ward Skills Log

A phone-friendly PWA for tracking Duke-NUS Y4 procedure skills on the ward.

Live: https://smlhtr.github.io/ward-skills-log/

- Tappable attempt checkboxes, with date and supervisor
- Baseline: 2 Oct 2026 snapshot plus ePADS entries from 23 Nov–2 Dec 2026 (27 of 56 target attempts done, 29 left)
- Migrations (`epads-2026-12-05`, then `epads-2026-12-05-bp`) merge those ePADS attempts into any already-saved phone state without wiping later ticks or doubling a skill already logged on the same date. The follow-up moves the 29 Nov postural BP attempt off APGAR onto Blood pressure for phones that already ran the first seed
- Met badges, search, filters, dark mode
- Works offline; state is saved in this browser (`localStorage`)
- Export / Import JSON, and Reset to the current baseline

Source lives in this repository (and in `/workspace/ward-skills-log-src` on the box). GitHub Pages serves the built site from the `main` branch root, same pattern as [Popcorn](https://smlhtr.github.io/popcorn/).

```bash
npm install
npm test
npm run dev
npm run build
```

Vite `base`, the web app manifest `start_url` / `scope`, and the service worker are all set to `/ward-skills-log/`. The service worker cache id is `ward-skills-log-v3`.
