# NusaLoka — Interactive Digital Exhibition & Generative Nusantara Pattern Atelier

**NusaLoka** (`v1.0.0`) is a museum-grade, frontend-only digital exhibition and procedural generative atelier celebrating six iconic Indonesian architectural and textile masterpieces. Built with High-DPI HTML5 `<canvas>`, zero external image dependencies, live W3C WCAG 2.2 pigment contrast auditing, and W3C Design Tokens export, it pairs refined archival gallery typography with strict SOLID TypeScript architecture.

- **Live Production Demo:** [https://nusa-loka-rho.vercel.app/](https://nusa-loka-rho.vercel.app/)
- **Source Code:** [https://github.com/ajun-dev/nusa-loka](https://github.com/ajun-dev/nusa-loka)
- **OpenAPI 3.1 Contract:** [`docs/openapi/exhibition-catalog.openapi.yaml`](./docs/openapi/exhibition-catalog.openapi.yaml)

## Core Engineering & Visual Highlights

- **6 Curated Procedural Nusantara Masterpieces (OCP Renderer Registry):**
  - _Parang Rusak Barong_ (Yogyakarta & Surakarta), _Tenun Ikat Kuda Sumba_ (NTT), _Stupa & Geometri Borobudur_ (Jawa Tengah), _Ukiran & Atap Tongkonan_ (Toraja), _Songket Lepus Palembang_ (Sumatera Selatan), and _Kawung Keraton_ (Jawa).
  - Rendered on `devicePixelRatio`-aware High-DPI HTML5 `<canvas>` with zero fragile external image URLs, keyboard arrow navigation (`ArrowLeft`/`ArrowRight`), URL deep-linking (`?karya=<slug>`), and smooth exhibit-reactive CSS custom properties.
- **Interactive Artwork Inspector & Live W3C WCAG 2.2 Contrast Audit:**
  - Interactive zoom (`1×`, `1.5×`, `2×`) and 3 keyboard-focusable curatorial annotation hotspots per exhibit.
  - Real-time W3C WCAG 2.2 relative luminance calculation (`0.2126 R + 0.7152 G + 0.0722 B`) displaying verified contrast ratios and `AA`/`AAA` badges for every natural Indonesian pigment swatch.
- **60 FPS Generative Pattern Studio & Asset Export:**
  - Real-time controls for pattern density (`3–9`), geometric symmetry rotation (`0°`/`30°`/`45°`/`90°`), gallery lighting (_Cahaya Pagi_, _Lampu Museum Hangat_, _Senja Teduh_), cross-exhibit natural pigment palette remixing, and `prefers-reduced-motion`-respecting subtle drift.
  - One-click **1920×1080 HD PNG Wallpaper Download** via offscreen `<canvas>` (`canvas.toBlob()`), **CSS Custom Properties** clipboard copy, and **W3C Design Tokens JSON** export.
- **Personal Gallery Pass & WCAG 1.4.2 Optional Ambient Chime:**
  - Bookmark favorite exhibits and store up to 12 lightweight studio parameter snapshots in Zod-validated `localStorage` with JSON export/import and corrupted-storage recovery.
  - Optional synthesized Web Audio API Slendro pentatonic harmonic chime — strictly OFF by default per W3C WCAG 1.4.2.

## Layered Architecture (SOLID & DIP)

```text
src/
├── domain/          # W3C WCAG 2.2 luminance math, W3C Design Tokens & CSS serializers, curation reducer, Zod schemas, DIP ports
├── infrastructure/  # 6 OCP canvas renderers + 1920x1080 PNG exporter, RFC 9457 catalog provider, Web Audio chime, localStorage & URL adapters
├── application/     # DI hooks (useExhibitionCatalog, useStudioState, useCurationCollection, useAmbientAudio) & id-ID curatorial copy
└── presentation/    # Archival museum UI primitives (Drawer, Slider, Badge, Toast, ErrorBoundary) & exhibition/studio views
```

## Security & Technical SEO Controls

- **OWASP Top 10 Mitigations:** Strict production CSP (`script-src 'self'`, `img-src 'self' data: blob:`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, Zod runtime validation at every boundary, and zero `dangerouslySetInnerHTML`/`innerHTML`/`eval`.
- **Google Search Console Readiness:** Valid `robots.txt` (RFC 9309), `sitemap.xml` (Sitemaps 0.9), canonical URL, Open Graph (`id_ID`), Twitter Card, Schema.org `WebApplication` JSON-LD, and optional `VITE_GOOGLE_SITE_VERIFICATION` injection via Vite `transformIndexHtml`.

## Tech Stack

- **Core:** React 19, TypeScript 5.x (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), Vite, Tailwind CSS v4
- **Rendering & Validation:** Native High-DPI HTML5 `<canvas>`, precision SVG overlays, Web Audio API, Zod
- **Quality & Testing:** Vitest, React Testing Library, ESLint (`strictTypeChecked` + `stylisticTypeChecked` + `jsx-a11y` strict + Airbnb rules), Prettier

## Local Development & Verification

```bash
npm install
npm run dev          # Starts Vite HMR dev server at http://localhost:5173
npm run typecheck    # Strict TypeScript verification
npm run lint         # Zero-warning ESLint check (--max-warnings=0)
npm run format:check # Prettier verification
npm run test         # Unit & React Testing Library integration suite
npm run build        # Production TypeScript & Vite bundle
```

## License

MIT
