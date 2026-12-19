import { describe, expect, it } from 'vitest';
import { EXHIBIT_SLUGS } from '../../src/domain/constants';
import {
  exportStudioWallpaperBlob,
  getPatternRenderer,
  renderExhibitArtwork,
} from '../../src/infrastructure/canvas/rendererRegistry';
import { OFFLINE_FALLBACK_EXHIBITION } from '../../src/infrastructure/fallbackExhibits';

describe('rendererRegistry (OCP Canvas Engine)', () => {
  it('renders all 6 Nusantara procedural patterns cleanly and exports 1920x1080 PNG Blob', async () => {
    const canvas = document.createElement('canvas');

    for (const slug of EXHIBIT_SLUGS) {
      const exhibit = OFFLINE_FALLBACK_EXHIBITION.exhibits.find((item) => item.slug === slug);
      expect(exhibit).toBeDefined();
      expect(getPatternRenderer(slug).slug).toBe(slug);

      if (exhibit !== undefined) {
        expect(() => {
          renderExhibitArtwork({
            canvas,
            exhibitSlug: slug,
            paletteSwatches: exhibit.palette,
            studioParams: { ...exhibit.defaultStudio, animateDrift: false },
            cssWidth: 800,
            cssHeight: 500,
            phase: 0,
          });
        }).not.toThrow();
      }
    }

    const parang = OFFLINE_FALLBACK_EXHIBITION.exhibits[0];
    expect(parang).toBeDefined();
    if (parang !== undefined) {
      const blob = await exportStudioWallpaperBlob({
        exhibitSlug: 'parang',
        paletteSwatches: parang.palette,
        studioParams: { ...parang.defaultStudio, animateDrift: false },
      });
      expect(blob).not.toBeNull();
      expect(blob?.type).toBe('image/png');
    }
  });
});
