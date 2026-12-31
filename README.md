# MD Sahimuzzaman · Portfolio

[**View the live portfolio**](https://sahim-portfolio-vgpu-preview.vercel.app/) · [GitHub profile](https://github.com/sahim99)

A personal portfolio for an Associate AI Engineer, built around useful AI applications, reliable backend systems and practical product engineering. This is the isolated redesign preview branch; the original main branch remains unchanged.

## Experience

- Premium editorial hero with the official VGPU Black Hole renderer, default-on motion, and a lightweight animated fallback when GPU rendering is unsupported or impractical.
- Six-card editorial orbit around the full-body portrait. The cards follow a continuous scroll-linked wave along a single ribbon, retain stable reading order, and never disappear mid-scroll. No sticky runway or trapped scroll. Project cards link to their corresponding full-size fieldnotes.
- Six genuine project interface screenshots, with matching descriptions, technologies and source/demo links. AM Investment uses the credited public launch screenshot of its web dashboard; the owner contributed to its Portfolio module (backend, web UI and Android).
- Responsive fieldnotes at mobile and desktop sizes, keyboard-friendly controls, reduced-motion support and native touch scrolling.
- Lazy GPU bundle and capped rendering that pauses during scrolling or when offscreen; moving cards use compositor-friendly transforms rather than continuous React renders.

## Screenshots

**Desktop six-card gallery**

![Desktop scroll-linked project gallery](docs/screenshots/desktop-helix.webp)

**Mobile six-card gallery and matched project detail**

| Scroll-linked mobile gallery | Project fieldnote |
| --- | --- |
| ![Mobile gallery, full-body portrait](docs/screenshots/mobile-helix.webp) | ![AM Investment fieldnote](docs/screenshots/mobile-fieldnote.webp) |

![AI Web Scraper project fieldnote](docs/screenshots/mobile-scraper-fieldnote.webp)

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

Strict TypeScript and production build, plus browser regression across 360×780, 390×844, 768×1024, 925×2048 and 1440×900 viewports. The regression checks continuous forward/backward card movement, six visible cards, image/title agreement, card clipping and overlap, native touch gestures, reduced motion and a natural section exit. The fallback animation starts automatically when motion preferences permit, pauses on scroll, resumes on idle, and pauses offscreen.

To reproduce the browser checks:

```bash
npm i --no-save playwright
npx playwright install chromium
npm run preview
# In a second terminal:
node tests/helix-regression.cjs
node tests/hero-scroll.cjs
```

The Agentic Trading demo is labelled a synthetic paper research experience. AI Web Scraper links to its public source repository; its screenshot is the repository’s actual Streamlit UI image, not a hosted-demo claim. AM Investment is an Asrax Technologies product; the official web app and store links are provided. The public launch image shows the web dashboard, not the exact signed-in Portfolio tab. Physical-device and hardware-WebGPU performance are not represented as independently verified.
