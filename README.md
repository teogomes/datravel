# D.A. TRAVEL — Redesign

Modern, animated redesign of [datravel.gr](https://www.datravel.gr), built with **Vite + React + Framer Motion** and **Lenis** smooth scroll. Bilingual **EN / ΕΛ**.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build -> dist/
npm run preview  # preview the build
```

## What's inside

- **Smooth scroll** (Lenis) + top scroll-progress bar
- **Parallax hero** with the real ship photo, rotating 24/7 badge, staggered intro
- **Count-up stats** (1948 · 70+ · 365 · 100%)
- **Scroll-reveal** on every section (Framer Motion `useInView`)
- **Parallax** about & crew images
- **Hover-zoom** portfolio grid (original titles/images kept as requested)
- Floating-label **contact form** + newsletter, real contact details
- Glassmorphic sticky **navbar**, mobile menu, EN/ΕΛ toggle, back-to-top

## Structure

```
src/
  App.jsx        # all components + animations
  content.js     # bilingual EN/EL copy
  index.css      # design system + styles
  assets/img/    # real assets pulled from datravel.gr
```

## Notes / open items

- Contact form + newsletter are **front-end only** (no backend wired). Hook up to
  email / an endpoint when ready.
- Portfolio section keeps the original placeholder titles ("Progressively harness",
  etc.) per request — swap for real project names/photos anytime in `content.js`.
- Greek copy is a professional translation (the live site's `/el/` was unreachable).
```
