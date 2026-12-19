import type { PatternRenderer } from '../../domain/ports';
import type { PatternRenderRequest } from '../../domain/types';
import {
  applyGalleryLightingOverlay,
  drawArchivalWeaveGrain,
  drawFramedMuseumBorder,
} from './drawHelpers';

function drawKawungCell(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cellSize: number,
  palette: PatternRenderRequest['palette'],
): void {
  const lobeDist = cellSize * 0.27;
  const rx = cellSize * 0.25;
  const ry = cellSize * 0.145;

  const angles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4] as const;

  ctx.save();
  ctx.translate(cx, cy);

  for (const angle of angles) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(lobeDist, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = palette.primary;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = palette.ink;
    ctx.stroke();

    // Inner cecek pistil dots
    ctx.beginPath();
    ctx.arc(lobeDist + rx * 0.34, 0, Math.max(1.8, cellSize * 0.025), 0, Math.PI * 2);
    ctx.arc(lobeDist - rx * 0.22, 0, Math.max(1.5, cellSize * 0.02), 0, Math.PI * 2);
    ctx.fillStyle = palette.background;
    ctx.fill();
    ctx.restore();
  }

  // Central pancer diamond anchor
  const diamond = cellSize * 0.1;
  ctx.beginPath();
  ctx.moveTo(0, -diamond);
  ctx.lineTo(diamond, 0);
  ctx.lineTo(0, diamond);
  ctx.lineTo(-diamond, 0);
  ctx.closePath();
  ctx.fillStyle = palette.accent;
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = palette.ink;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, diamond * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = palette.background;
  ctx.fill();

  ctx.restore();
}

export const kawungRenderer: PatternRenderer = {
  slug: 'kawung',
  render({ ctx, width, height, palette, params, phase }: PatternRenderRequest): void {
    ctx.fillStyle = palette.background;
    ctx.fillRect(0, 0, width, height);

    const cell = Math.max(52, Math.min(118, Math.min(width, height) / params.density));
    const angleRad = (params.symmetryPreset * Math.PI) / 180;
    const drift = (phase * 7) % cell;

    ctx.save();
    if (angleRad !== 0) {
      ctx.translate(width / 2, height / 2);
      ctx.rotate(angleRad);
      ctx.translate(-width / 2, -height / 2);
    }

    const pad = cell * 2;
    for (let x = -pad; x <= width + pad; x += cell) {
      for (let y = -pad; y <= height + pad; y += cell) {
        drawKawungCell(ctx, x + drift, y + drift * 0.5, cell, palette);
      }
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
