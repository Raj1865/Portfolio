# RAJ.EXE: Raj Kokate's playable portfolio

Live at **https://rajkokate.vercel.app**

An arcade-style portfolio built from scratch with React 19, TypeScript and Vite, with a hand-written canvas mini game ("Bug Run") and a lazy-loaded Three.js hero scene.

## Highlights

- **Consistent game on every device:** fixed-timestep (120 Hz) physics, a scaled logical world and width-independent obstacle spawning give the same outcome on 60/90/120/144 Hz screens and on phone, tablet or desktop widths. The game auto-pauses when scrolled away or the tab is hidden.
- **All content in one file:** every word on the site lives in `src/data/content.ts`.
- **Fast:** self-hosted fonts, WebP portrait (79 KB, down from 7 MB), Three.js loaded only after first paint and skipped for reduced-motion users.
- **Secure by default:** strict Content-Security-Policy and security headers in `vercel.json` (mirrored in `vite preview`), no third-party requests, no inline scripts, 0 known dependency vulnerabilities.
- **Accessible:** semantic sections, skip link, keyboard-playable game, visible focus styles, `prefers-reduced-motion` support.

## Scripts

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # typecheck + production build to dist/
npm run preview    # serve dist/ with production security headers
npm run lint
npm run audit:prod # npm audit for runtime dependencies
```

## Structure

```
src/
  data/content.ts      all site copy (from the resume)
  game/runner.ts       Bug Run engine (canvas, fixed timestep)
  game/GameContext.tsx score, coins, loot crates, sound
  components/          HUD, BonusStage, LootCrate, PixelArt, ThreeScene
  sections/            Hero, Play, About, Skills, Projects, Trophies, Journey, Contact
  art/sprites.ts       original pixel icons and sprites
```

© 2026 Raj Kokate. All rights reserved. See [LICENSE](LICENSE).
