import { HD_EXPORT_DIMENSIONS } from '../../domain/constants';
import type { PatternRenderer } from '../../domain/ports';
import type { ExhibitSlug, PigmentSwatch, StudioParams } from '../../domain/types';
import { borobudurRenderer } from './borobudurRenderer';
import { extractCanvasPalette } from './drawHelpers';
import { kawungRenderer } from './kawungRenderer';
import { parangRenderer } from './parangRenderer';
import { songketRenderer } from './songketRenderer';
import { sumbaRenderer } from './sumbaRenderer';
import { tongkonanRenderer } from './tongkonanRenderer';

const RENDERER_REGISTRY: Readonly<Record<ExhibitSlug, PatternRenderer>> = {
  parang: parangRenderer,
  sumba: sumbaRenderer,
  borobudur: borobudurRenderer,
  tongkonan: tongkonanRenderer,
  songket: songketRenderer,
  kawung: kawungRenderer,
};

export function getPatternRenderer(slug: ExhibitSlug): PatternRenderer {
  return RENDERER_REGISTRY[slug];
}

export function renderExhibitArtwork(params: {
  readonly canvas: HTMLCanvasElement;
  readonly exhibitSlug: ExhibitSlug;
  readonly paletteSwatches: readonly PigmentSwatch[];
  readonly studioParams: StudioParams;
  readonly cssWidth: number;
  readonly cssHeight: number;
  readonly phase: number;
}): void {
  const { canvas, exhibitSlug, paletteSwatches, studioParams, cssWidth, cssHeight, phase } = params;
  const ctx = canvas.getContext('2d');
  if (ctx === null) {
    return;
  }

  const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
  const backingWidth = Math.max(1, Math.round(cssWidth * dpr));
  const backingHeight = Math.max(1, Math.round(cssHeight * dpr));

  if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
    canvas.width = backingWidth;
    canvas.height = backingHeight;
  }

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const renderer = getPatternRenderer(exhibitSlug);
  renderer.render({
    ctx,
    width: cssWidth,
    height: cssHeight,
    palette: extractCanvasPalette(paletteSwatches),
    params: studioParams,
    phase,
  });
  ctx.restore();
}

export function exportStudioWallpaperBlob(params: {
  readonly exhibitSlug: ExhibitSlug;
  readonly paletteSwatches: readonly PigmentSwatch[];
  readonly studioParams: StudioParams;
}): Promise<Blob | null> {
  return new Promise((resolve) => {
    const offscreen = document.createElement('canvas');
    offscreen.width = HD_EXPORT_DIMENSIONS.width;
    offscreen.height = HD_EXPORT_DIMENSIONS.height;

    const ctx = offscreen.getContext('2d');
    if (ctx === null) {
      resolve(null);
      return;
    }

    const renderer = getPatternRenderer(params.exhibitSlug);
    renderer.render({
      ctx,
      width: HD_EXPORT_DIMENSIONS.width,
      height: HD_EXPORT_DIMENSIONS.height,
      palette: extractCanvasPalette(params.paletteSwatches),
      params: params.studioParams,
      phase: 0,
    });

    offscreen.toBlob((blob) => {
      resolve(blob);
    }, 'image/png');
  });
}
