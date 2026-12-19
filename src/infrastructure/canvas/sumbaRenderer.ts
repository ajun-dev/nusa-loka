import type { PatternRenderer } from '../../domain/ports';
import type { PatternRenderRequest } from '../../domain/types';
import {
  applyGalleryLightingOverlay,
  drawArchivalWeaveGrain,
  drawFramedMuseumBorder,
} from './drawHelpers';

/** 9x7 stepped matrix capturing the iconic geometric Sumba Njara (Sandelwood horse) silhouette. */
const NJARA_MATRIX: readonly string[] = [
  '......##.',
  '.....###.',
  '..####.#.',
  '.######..',
  '.##..##..',
  '.#....#..',
  '#......#.',
];

function drawSteppedHorse(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  pixelSize: number,
  flipped: boolean,
  color: string,
): void {
  const rows = NJARA_MATRIX.length;
  const cols = NJARA_MATRIX[0]?.length ?? 9;
  const originX = centerX - (cols * pixelSize) / 2;
  const originY = centerY - (rows * pixelSize) / 2;

  ctx.save();
  ctx.fillStyle = color;

  for (let row = 0; row < rows; row += 1) {
    const line = NJARA_MATRIX[row] ?? '';
    for (let col = 0; col < cols; col += 1) {
      if (line.charAt(col) === '#') {
        const mappedCol = flipped ? cols - 1 - col : col;
        ctx.fillRect(
          originX + mappedCol * pixelSize,
          originY + row * pixelSize,
          pixelSize + 0.4,
          pixelSize + 0.4,
        );
      }
    }
  }
  ctx.restore();
}

function drawAndokaStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  fill: string,
  stroke: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let point = 0; point < 16; point += 1) {
    const angle = (point * Math.PI) / 8;
    const dist = point % 2 === 0 ? radius : radius * 0.42;
    const px = Math.cos(angle) * dist;
    const py = Math.sin(angle) * dist;
    if (point === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = stroke;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = stroke;
  ctx.fill();
  ctx.restore();
}

export const sumbaRenderer: PatternRenderer = {
  slug: 'sumba',
  render({ ctx, width, height, palette, params, phase }: PatternRenderRequest): void {
    ctx.fillStyle = palette.background;
    ctx.fillRect(0, 0, width, height);

    const angleRad = (params.symmetryPreset * Math.PI) / 180;
    const bandCount = Math.max(4, params.density);
    const bandHeight = height / bandCount;
    const pixelSize = Math.max(4, Math.min(11, bandHeight * 0.088));
    const motifStride = pixelSize * 16;
    const driftX = (phase * 10) % motifStride;

    ctx.save();
    if (angleRad !== 0) {
      ctx.translate(width / 2, height / 2);
      ctx.rotate(angleRad);
      ctx.translate(-width / 2, -height / 2);
    }

    for (let band = -1; band <= bandCount + 1; band += 1) {
      const yTop = band * bandHeight;
      const isPrimaryBand = Math.abs(band) % 2 === 0;

      // Woven band background
      ctx.fillStyle = isPrimaryBand ? palette.primary : palette.accent;
      ctx.fillRect(-width * 0.3, yTop + bandHeight * 0.12, width * 1.6, bandHeight * 0.76);

      // Stepped kaliuda hairline dividers
      ctx.fillStyle = palette.background;
      ctx.fillRect(-width * 0.3, yTop + bandHeight * 0.16, width * 1.6, 2.5);
      ctx.fillRect(-width * 0.3, yTop + bandHeight * 0.82, width * 1.6, 2.5);

      // Motifs inside each band
      const midY = yTop + bandHeight * 0.5;
      let colIndex = 0;
      for (let x = -motifStride; x <= width + motifStride * 2; x += motifStride) {
        const cx = x + driftX;
        if (isPrimaryBand) {
          drawSteppedHorse(ctx, cx, midY, pixelSize, colIndex % 2 === 1, palette.background);
          drawAndokaStar(
            ctx,
            cx + motifStride * 0.5,
            midY,
            pixelSize * 2.2,
            palette.accent,
            palette.background,
          );
        } else {
          drawAndokaStar(ctx, cx, midY, pixelSize * 2.4, palette.background, palette.ink);
          drawSteppedHorse(
            ctx,
            cx + motifStride * 0.5,
            midY,
            pixelSize * 0.88,
            colIndex % 2 === 0,
            palette.background,
          );
        }
        colIndex += 1;
      }
    }

    ctx.restore();

    drawArchivalWeaveGrain({ ctx, width, height, inkColor: palette.ink, spacing: 6, alpha: 0.06 });
    applyGalleryLightingOverlay({ ctx, width, height, lighting: params.lighting });
    drawFramedMuseumBorder({
      ctx,
      width,
      height,
      accentColor: palette.accent,
      inkColor: palette.ink,
    });
  },
};
