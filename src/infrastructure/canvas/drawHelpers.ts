import type { CanvasPaletteColors, LightingMode, PigmentSwatch } from '../../domain/types';

export function extractCanvasPalette(swatches: readonly PigmentSwatch[]): CanvasPaletteColors {
  const byRole = new Map(swatches.map((swatch) => [swatch.role, swatch.hex]));
  return {
    background: byRole.get('background') ?? '#F4EBDC',
    primary: byRole.get('primary') ?? '#5B341B',
    accent: byRole.get('accent') ?? '#B5813B',
    ink: byRole.get('ink') ?? '#1E2530',
  };
}

export function drawArchivalWeaveGrain(params: {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
  readonly inkColor: string;
  readonly spacing?: number;
  readonly alpha?: number;
}): void {
  const { ctx, width, height, inkColor, spacing = 10, alpha = 0.035 } = params;
  ctx.save();
  ctx.strokeStyle = inkColor;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 0.75;

  ctx.beginPath();
  for (let x = 0; x <= width; x += spacing) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0; y <= height; y += spacing) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();
  ctx.restore();
}

export function applyGalleryLightingOverlay(params: {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
  readonly lighting: LightingMode;
}): void {
  const { ctx, width, height, lighting } = params;
  ctx.save();

  if (lighting === 'museum') {
    const gradient = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      Math.min(width, height) * 0.14,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.74,
    );
    gradient.addColorStop(0, 'rgba(255, 246, 224, 0.14)');
    gradient.addColorStop(0.65, 'rgba(255, 246, 224, 0)');
    gradient.addColorStop(1, 'rgba(23, 20, 16, 0.24)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  } else if (lighting === 'twilight') {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, 'rgba(24, 30, 44, 0.24)');
    gradient.addColorStop(0.5, 'rgba(148, 102, 46, 0.08)');
    gradient.addColorStop(1, 'rgba(18, 16, 22, 0.30)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  } else {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.09)');
    gradient.addColorStop(1, 'rgba(23, 22, 20, 0.04)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}

export function drawFramedMuseumBorder(params: {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
  readonly accentColor: string;
  readonly inkColor: string;
}): void {
  const { ctx, width, height, accentColor, inkColor } = params;
  const inset = Math.max(12, Math.round(Math.min(width, height) * 0.024));
  ctx.save();
  ctx.strokeStyle = inkColor;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1;
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.45;
  ctx.strokeRect(inset + 5, inset + 5, width - (inset + 5) * 2, height - (inset + 5) * 2);
  ctx.restore();
}
