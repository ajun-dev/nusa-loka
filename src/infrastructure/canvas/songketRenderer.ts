import type { PatternRenderer } from '../../domain/ports';
import type { PatternRenderRequest } from '../../domain/types';
import {
  applyGalleryLightingOverlay,
  drawArchivalWeaveGrain,
  drawFramedMuseumBorder,
} from './drawHelpers';

function drawBintangBerantai(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  palette: PatternRenderRequest['palette'],
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer 8-point gold star
  ctx.beginPath();
  for (let i = 0; i < 16; i += 1) {
    const a = (i * Math.PI) / 8;
    const r = i % 2 === 0 ? radius : radius * 0.44;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fillStyle = palette.accent;
  ctx.fill();

  // Inner silk diamond cutout
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.34);
  ctx.lineTo(radius * 0.34, 0);
  ctx.lineTo(0, radius * 0.34);
  ctx.lineTo(-radius * 0.34, 0);
  ctx.closePath();
  ctx.fillStyle = palette.ink;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = palette.background;
  ctx.fill();

  ctx.restore();
}

function drawPucukRebungBorder(params: {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly yBase: number;
  readonly spikeHeight: number;
  readonly toothWidth: number;
  readonly pointingDown: boolean;
  readonly palette: PatternRenderRequest['palette'];
}): void {
  const { ctx, width, yBase, spikeHeight, toothWidth, pointingDown, palette } = params;
  const dir = pointingDown ? 1 : -1;

  ctx.save();
  for (let x = 0; x <= width + toothWidth; x += toothWidth) {
    ctx.beginPath();
    ctx.moveTo(x, yBase);
    ctx.lineTo(x + toothWidth / 2, yBase + spikeHeight * dir);
    ctx.lineTo(x + toothWidth, yBase);
    ctx.closePath();
    ctx.fillStyle = palette.accent;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = palette.background;
    ctx.stroke();
  }
  ctx.restore();
}

export const songketRenderer: PatternRenderer = {
  slug: 'songket',
  render({ ctx, width, height, palette, params, phase }: PatternRenderRequest): void {
    // Songket Lepus rests on a rich emerald-silk ground
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, width, height);

    const cell = Math.max(52, Math.min(124, Math.min(width, height) / params.density));
    const angleRad = (params.symmetryPreset * Math.PI) / 180;
    const drift = (phase * 8) % cell;

    ctx.save();
    if (angleRad !== 0) {
      ctx.translate(width / 2, height / 2);
      ctx.rotate(angleRad);
      ctx.translate(-width / 2, -height / 2);
    }

    // Golden diamond trellis grid
    ctx.strokeStyle = palette.accent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.2;

    for (let x = -cell; x <= width + cell * 2; x += cell) {
      for (let y = -cell; y <= height + cell * 2; y += cell) {
        const cx = x + drift;
        ctx.beginPath();
        ctx.moveTo(cx, y - cell / 2);
        ctx.lineTo(cx + cell / 2, y);
        ctx.lineTo(cx, y + cell / 2);
        ctx.lineTo(cx - cell / 2, y);
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Interlocking Bintang Berantai stars
    for (let x = -cell; x <= width + cell * 2; x += cell) {
      for (let y = -cell; y <= height + cell * 2; y += cell) {
        drawBintangBerantai(ctx, x + drift, y, cell * 0.34, palette);
      }
    }

    ctx.restore();

    // Top and bottom Pucuk Rebung borders
    const borderSpike = Math.max(26, height * 0.085);
    const toothWidth = Math.max(24, cell * 0.5);
    drawPucukRebungBorder({
      ctx,
      width,
      yBase: 14,
      spikeHeight: borderSpike,
      toothWidth,
      pointingDown: true,
      palette,
    });
    drawPucukRebungBorder({
      ctx,
      width,
      yBase: height - 14,
      spikeHeight: borderSpike,
      toothWidth,
      pointingDown: false,
      palette,
    });

    drawArchivalWeaveGrain({
      ctx,
      width,
      height,
      inkColor: palette.background,
      spacing: 7,
      alpha: 0.045,
    });
    applyGalleryLightingOverlay({ ctx, width, height, lighting: params.lighting });
    drawFramedMuseumBorder({
      ctx,
      width,
      height,
      accentColor: palette.accent,
      inkColor: palette.background,
    });
  },
};
