# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-20

### Added

- Museum-grade digital exhibition showcasing 6 curated Nusantara architectural and textile masterpieces (`Parang Rusak Barong`, `Tenun Ikat Kuda Sumba`, `Stupa & Geometri Borobudur`, `Ukiran & Atap Tongkonan`, `Songket Lepus Palembang`, `Kawung Keraton`) loaded from `/api/v1/exhibits.json` with OpenAPI 3.1.0 schema validation and RFC 9457 Problem Details error normalization.
- High-DPI (`devicePixelRatio`-aware) procedural HTML5 `<canvas>` rendering engine with OCP strategy registry (`parang`, `sumba`, `borobudur`, `tongkonan`, `songket`, `kawung`) and zero external image dependencies.
- Interactive Artwork Inspector featuring zoom (`1×`, `1.5×`, `2×`), 3 keyboard-focusable curatorial annotation hotspots per exhibit, and live W3C WCAG 2.2 Relative Luminance Contrast Ratio telemetry for every natural pigment swatch.
- Real-time 60 FPS Generative Pattern Studio with pattern density slider, symmetry rotation presets (`0°`, `30°`, `45°`, `90°`), gallery lighting modes (`Cahaya Pagi`, `Lampu Museum Hangat`, `Senja Teduh`), authentic Indonesian pigment palette switcher, `prefers-reduced-motion`-respecting subtle drift toggle, one-click `1920×1080` HD PNG wallpaper download (`canvas.toBlob()`), CSS Custom Properties copy, and W3C Design Tokens JSON export.
- Personal Curation Gallery Pass drawer (`localStorage` backed with Zod validation and corrupted-storage recovery) supporting favorite exhibit bookmarks, up to 12 saved Studio parameter snapshots, and validated JSON export/import.
- Optional synthesized Web Audio API Slendro pentatonic ambient exhibition chime (strictly OFF by default per WCAG 1.4.2), keyboard navigation (`ArrowLeft`/`ArrowRight`), URL deep-linking (`?karya=<slug>`), OWASP HTTP security headers in `vercel.json`, and full Technical SEO (`robots.txt`, `sitemap.xml`, Open Graph, Schema.org `WebApplication`).
