# MD Sahimuzzaman · Portfolio

[**View the live portfolio**](https://sahim-portfolio-vgpu-preview.vercel.app/) · [GitHub profile](https://github.com/sahim99)

A personal portfolio for an Associate AI Engineer, built around useful AI applications, reliable backend systems and practical product engineering. This is the isolated redesign preview branch; the original main branch remains unchanged.

## Experience

- Premium editorial hero with the official VGPU Black Hole renderer, an immediate static fallback, and optional GPU animation.
- Native-scroll vertical project helix centered around the approved full-body portrait. Projects move through the arc as you scroll, not as an autoplay loop.
- Five real public project demo screenshots, with matching descriptions, technologies and source/demo links.
- Responsive fieldnotes at mobile and desktop sizes, keyboard-friendly controls, reduced-motion support and native touch scrolling.
- Lazy GPU bundle and capped opt-in rendering; moving cards use compositor-friendly transforms rather than continuous React renders.

## Screenshots

**Desktop project helix**

![Desktop scroll-driven project helix](docs/screenshots/desktop-helix.webp)

**Mobile project helix and matched project detail**

| Scroll-driven mobile helix | Project fieldnote |
| --- | --- |
| ![Mobile helix, full-body portrait](docs/screenshots/mobile-helix.webp) | ![RepoGuard AI fieldnote](docs/screenshots/mobile-fieldnote.webp) |

Screenshots are actual Chromium renders of this preview, not conceptual mockups.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · shadcn-compatible component structure · VGPU/WGSL · Lucide · Geist

## Run locally

Use Node.js 22+.

```bash
npm ci
npm run dev
npm run build
npm run preview
```

Components are in `components/ui`, global styles in `src/index.css`. The upstream MIT-licensed VGPU renderer and manifest are retained in `components/ui/black-hole-utils` with documented host-only changes. See [integration and verification notes](INTEGRATION.md).

## Verification

Strict TypeScript and production build, plus browser regression across 360×780, 390×844, 768×1024, 925×2048 and 1440×900 viewports. The regression checks forward/backward project selection, image/title agreement, native emulated touch gestures, reduced idle work and natural exit from the helix.

To reproduce the browser checks:

```bash
npm i --no-save playwright
npx playwright install chromium
npm run preview
# In a second terminal:
node tests/helix-regression.cjs
```

The trading and financial evaluation demos are labelled synthetic research experiences. Physical-device and hardware-WebGPU performance are not represented as independently verified.
