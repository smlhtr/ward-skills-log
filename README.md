# Ward Skills Log

A phone-friendly PWA for tracking Duke-NUS Y4 procedure skills on the ward.

Live: https://smlhtr.github.io/ward-skills-log/

- Tappable attempt checkboxes, with date and supervisor
- Baseline: 2 Oct 2026 snapshot plus ePADS entries from 23 Nov–5 Dec 2026 (31 of 56 target slots filled; 34 logged attempts including 2 extra venepunctures and 1 extra IM injection beyond their targets)
- Migrations (`epads-2026-12-05`, `epads-2026-12-05-bp`, `epads-2026-12-05b`, then `epads-2026-12-05c`) merge those ePADS attempts into any already-saved phone state without wiping later ticks. Dedup is by count per skill+date+supervisor, so two same-day attempts are allowed. `epads-2026-12-05-bp` moves the 29 Nov postural BP attempt off APGAR onto Blood pressure. `epads-2026-12-05b` adds the 5 Dec morning Consultant Emergency posting attempts (IV drip x2, venepuncture x2). `epads-2026-12-05c` adds the 5 Dec afternoon Medical Officer Emergency posting attempts (wound care, basic suturing, IM injection; extras append beyond a met target)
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

Vite `base`, the web app manifest `start_url` / `scope`, and the service worker are all set to `/ward-skills-log/`. The service worker cache id is `ward-skills-log-v5`.
