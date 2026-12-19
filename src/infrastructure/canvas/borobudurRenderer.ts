import type { PatternRenderer } from '../../domain/ports';
import type { PatternRenderRequest } from '../../domain/types';
import {
  applyGalleryLightingOverlay,
  drawArchivalWeaveGrain,
  drawFramedMuseumBorder,
} from './drawHelpers';

function drawStupaUnit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  palette: PatternRenderRequest['palette'],
): void {
  ctx.save();
  ctx.translate(x, y);

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = palette.ink;
  ctx.stroke();

  // Inner lozenge perforation
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.55);
  ctx.lineTo(radius * 0.45, 0);
  ctx.lineTo(0, radius * 0.55);
  ctx.lineTo(-radius * 0.45, 0);
  ctx.closePath();
  ctx.fillStyle = palette.accent;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = palette.background;
  ctx.fill();

  ctx.restore();
}

export const borobudurRenderer: PatternRenderer = {
  slug: 'borobudur',
  render({ ctx, width, height, palette, params, phase }: PatternRenderRequest): void {
    ctx.fillStyle = palette.background;
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const baseRadius = Math.min(width, height) * 0.44;
    const rotationRad = (params.symmetryPreset * Math.PI) / 180 + phase * 0.04;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotationRad);

    // Subtle 8-way cardinal architectural axes
    ctx.strokeStyle = palette.ink;
    ctx.globalAlpha = 0.14;
    ctx.lineWidth = 1;
    for (let axis = 0; axis < 8; axis += 1) {
      const a = (axis * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -baseRadius * 1.15, Math.sin(a) * -baseRadius * 1.15);
      ctx.lineTo(Math.cos(a) * baseRadius * 1.15, Math.sin(a) * baseRadius * 1.15);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Rupadhatu stepped square terraces
    const terraceCount = Math.max(3, Math.min(5, Math.floor(params.density * 0.65)));
    for (let t = 0; t < terraceCount; t += 1) {
      const half = baseRadius * (1.0 - t * 0.12);
      ctx.fillStyle = t % 2 === 0 ? palette.background : palette.primary;
      ctx.globalAlpha = t % 2 === 0 ? 1 : 0.12;
      ctx.fillRect(-half, -half, half * 2, half * 2);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = t === 0 ? palette.ink : palette.primary;
      ctx.lineWidth = t === 0 ? 2 : 1.3;
      ctx.strokeRect(-half, -half, half * 2, half * 2);

      // Cardinal gateway protrusions
      const gateW = half * 0.24;
      const gateD = half * 0.07;
      ctx.fillStyle = palette.accent;
      ctx.fillRect(-gateW / 2, -half - gateD / 2, gateW, gateD);
      ctx.fillRect(-gateW / 2, half - gateD / 2, gateW, gateD);
      ctx.fillRect(-half - gateD / 2, -gateW / 2, gateD, gateW);
      ctx.fillRect(half - gateD / 2, -gateW / 2, gateD, gateW);
    }

    // Three circular Arupadhatu rings of bell stupas (32, 24, 16 proportionally scaled)
    const ringSpecs = [
      { radiusFactor: 0.52, count: Math.max(16, params.density * 4), unitScale: 0.036 },
      { radiusFactor: 0.37, count: Math.max(12, params.density * 3), unitScale: 0.038 },
      { radiusFactor: 0.23, count: Math.max(8, params.density * 2), unitScale: 0.04 },
    ] as const;

    for (const ring of ringSpecs) {
      const r = baseRadius * ring.radiusFactor;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = palette.ink;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.globalAlpha = 1;

      for (let i = 0; i < ring.count; i += 1) {
        const angle = (i / ring.count) * Math.PI * 2;
        drawStupaUnit(
          ctx,
          Math.cos(angle) * r,
          Math.sin(angle) * r,
          baseRadius * ring.unitScale,
          palette,
        );
      }
    }

    // Central Grand Stupa Pinnacle
    const coreRadius = baseRadius * 0.135;
    ctx.beginPath();
    ctx.arc(0, 0, coreRadius * 1.18, 0, Math.PI * 2);
    ctx.fillStyle = palette.ink;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, coreRadius, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, coreRadius * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = palette.background;
    ctx.fill();

    ctx.restore();

    drawArchivalWeaveGrain({ ctx, width, height, inkColor: palette.ink, spacing: 12, alpha: 0.03 });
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
