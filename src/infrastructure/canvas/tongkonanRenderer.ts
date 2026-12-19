import type { PatternRenderer } from '../../domain/ports';
import type { PatternRenderRequest } from '../../domain/types';
import {
  applyGalleryLightingOverlay,
  drawArchivalWeaveGrain,
  drawFramedMuseumBorder,
} from './drawHelpers';

function drawPabarreAlloSun(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rayCount: number,
  palette: PatternRenderRequest['palette'],
): void {
  ctx.save();
  ctx.translate(cx, cy);

  for (let i = 0; i < rayCount; i += 1) {
    const startAngle = (i / rayCount) * Math.PI * 2;
    const midAngle = ((i + 0.5) / rayCount) * Math.PI * 2;
    const endAngle = ((i + 1) / rayCount) * Math.PI * 2;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(startAngle) * radius * 0.58, Math.sin(startAngle) * radius * 0.58);
    ctx.lineTo(Math.cos(midAngle) * radius, Math.sin(midAngle) * radius);
    ctx.lineTo(Math.cos(endAngle) * radius * 0.58, Math.sin(endAngle) * radius * 0.58);
    ctx.closePath();

    ctx.fillStyle = i % 2 === 0 ? palette.primary : palette.accent;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = palette.ink;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.36, 0, Math.PI * 2);
  ctx.fillStyle = palette.background;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = palette.ink;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = palette.primary;
  ctx.fill();

  ctx.restore();
}

export const tongkonanRenderer: PatternRenderer = {
  slug: 'tongkonan',
  render({ ctx, width, height, palette, params, phase }: PatternRenderRequest): void {
    ctx.fillStyle = palette.background;
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const rayCount = Math.max(12, params.density * 3);
    const sunRadius = Math.min(width, height) * 0.25;
    const angleRad = (params.symmetryPreset * Math.PI) / 180;

    ctx.save();
    if (angleRad !== 0) {
      ctx.translate(cx, height / 2);
      ctx.rotate(angleRad);
      ctx.translate(-cx, -height / 2);
    }

    // Sweeping Tongkonan saddle-roof silhouette at upper third
    const roofY = height * 0.25;
    const roofSpan = width * 0.72;
    ctx.beginPath();
    ctx.moveTo(cx - roofSpan / 2, roofY - height * 0.14);
    ctx.quadraticCurveTo(cx, roofY + height * 0.08, cx + roofSpan / 2, roofY - height * 0.14);
    ctx.lineTo(cx + roofSpan * 0.42, roofY + height * 0.04);
    ctx.quadraticCurveTo(cx, roofY + height * 0.14, cx - roofSpan * 0.42, roofY + height * 0.04);
    ctx.closePath();
    ctx.fillStyle = palette.ink;
    ctx.fill();

    // Terracotta inner roof trim
    ctx.beginPath();
    ctx.moveTo(cx - roofSpan * 0.46, roofY - height * 0.08);
    ctx.quadraticCurveTo(cx, roofY + height * 0.1, cx + roofSpan * 0.46, roofY - height * 0.08);
    ctx.lineWidth = 3;
    ctx.strokeStyle = palette.accent;
    ctx.stroke();

    // Central Pa'barre Allo solar carving
    ctx.save();
    ctx.translate(cx, height * 0.56);
    ctx.rotate(phase * 0.06);
    drawPabarreAlloSun(ctx, 0, 0, sunRadius, rayCount, palette);
    ctx.restore();

    // Lower geometric Toraja diamond-fretwork band
    const bandY = height * 0.84;
    const bandHeight = height * 0.11;
    ctx.fillStyle = palette.ink;
    ctx.fillRect(width * 0.07, bandY - bandHeight / 2, width * 0.86, bandHeight);

    const tileW = Math.max(24, (width * 0.86) / (params.density * 3));
    for (let x = width * 0.07 + tileW / 2; x < width * 0.93; x += tileW) {
      ctx.beginPath();
      ctx.moveTo(x, bandY - bandHeight * 0.36);
      ctx.lineTo(x + tileW * 0.38, bandY);
      ctx.lineTo(x, bandY + bandHeight * 0.36);
      ctx.lineTo(x - tileW * 0.38, bandY);
      ctx.closePath();
      ctx.fillStyle = palette.primary;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = palette.background;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, bandY, Math.max(2.5, tileW * 0.09), 0, Math.PI * 2);
      ctx.fillStyle = palette.accent;
      ctx.fill();
    }

    ctx.restore();

    drawArchivalWeaveGrain({ ctx, width, height, inkColor: palette.ink });
    applyGalleryLightingOverlay({ ctx, width, height, lighting: params.lighting });
    drawFramedMuseumBorder({
      ctx,
      width,
      height,
      accentColor: palette.primary,
      inkColor: palette.ink,
    });
  },
};
