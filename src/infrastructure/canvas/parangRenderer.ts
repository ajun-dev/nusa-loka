import type { PatternRenderer } from '../../domain/ports';
import type { PatternRenderRequest } from '../../domain/types';
import {
  applyGalleryLightingOverlay,
  drawArchivalWeaveGrain,
  drawFramedMuseumBorder,
} from './drawHelpers';

function drawParangBlade(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  stepX: number,
  bandHeight: number,
  palette: PatternRenderRequest['palette'],
): void {
  const bladeWidth = stepX * 0.88;
  const bladeHeight = bandHeight * 0.62;

  ctx.save();
  ctx.translate(x, y);

  // Outer sculpted S-curve blade (ombak parang)
  ctx.beginPath();
  ctx.moveTo(-bladeWidth * 0.48, bladeHeight * 0.42);
  ctx.bezierCurveTo(
    -bladeWidth * 0.34,
    -bladeHeight * 0.56,
    bladeWidth * 0.14,
    -bladeHeight * 0.52,
    bladeWidth * 0.48,
    -bladeHeight * 0.36,
  );
  ctx.bezierCurveTo(
    bladeWidth * 0.22,
    bladeHeight * 0.54,
    -bladeWidth * 0.16,
    bladeHeight * 0.52,
    -bladeWidth * 0.48,
    bladeHeight * 0.42,
  );
  ctx.closePath();

  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = palette.ink;
  ctx.stroke();

  // Inner gilded contour ribbon
  ctx.beginPath();
  ctx.moveTo(-bladeWidth * 0.32, bladeHeight * 0.24);
  ctx.bezierCurveTo(
    -bladeWidth * 0.18,
    -bladeHeight * 0.26,
    bladeWidth * 0.08,
    -bladeHeight * 0.24,
    bladeWidth * 0.31,
    -bladeHeight * 0.18,
  );
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = palette.accent;
  ctx.stroke();

  // Ivory highlight vein
  ctx.beginPath();
  ctx.moveTo(-bladeWidth * 0.22, bladeHeight * 0.12);
  ctx.quadraticCurveTo(0, -bladeHeight * 0.12, bladeWidth * 0.22, -bladeHeight * 0.08);
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = palette.background;
  ctx.stroke();

  ctx.restore();
}

function drawMlinjonRow(
  ctx: CanvasRenderingContext2D,
  y: number,
  span: number,
  stepX: number,
  palette: PatternRenderRequest['palette'],
): void {
  const diamondRadius = Math.max(4, stepX * 0.11);
  for (let x = -span; x <= span; x += stepX * 0.5) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -diamondRadius);
    ctx.lineTo(diamondRadius * 1.25, 0);
    ctx.lineTo(0, diamondRadius);
    ctx.lineTo(-diamondRadius * 1.25, 0);
    ctx.closePath();
    ctx.fillStyle = palette.accent;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = palette.ink;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, diamondRadius * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = palette.background;
    ctx.fill();
    ctx.restore();
  }
}

export const parangRenderer: PatternRenderer = {
  slug: 'parang',
  render({ ctx, width, height, palette, params, phase }: PatternRenderRequest): void {
    ctx.fillStyle = palette.background;
    ctx.fillRect(0, 0, width, height);

    const diagonal = Math.hypot(width, height);
    const bandHeight = Math.max(54, Math.min(130, diagonal / (params.density * 2.1)));
    const stepX = bandHeight * 1.12;
    const angleRad = ((params.symmetryPreset === 0 ? 45 : params.symmetryPreset) * Math.PI) / 180;
    const driftOffset = (phase * 14) % stepX;

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(-angleRad);

    const span = diagonal * 0.85;
    let rowIndex = 0;

    for (let y = -span; y <= span; y += bandHeight) {
      // Corridor hairline rails
      ctx.strokeStyle = palette.ink;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-span, y - bandHeight * 0.44);
      ctx.lineTo(span, y - bandHeight * 0.44);
      ctx.stroke();
      ctx.globalAlpha = 1;

      const parityOffset = rowIndex % 2 === 0 ? 0 : stepX * 0.5;
      for (let x = -span - stepX; x <= span + stepX; x += stepX) {
        drawParangBlade(ctx, x + parityOffset + driftOffset, y, stepX, bandHeight, palette);
      }

      drawMlinjonRow(ctx, y + bandHeight * 0.5, span, stepX, palette);
      rowIndex += 1;
    }

    ctx.restore();

    drawArchivalWeaveGrain({ ctx, width, height, inkColor: palette.ink });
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
