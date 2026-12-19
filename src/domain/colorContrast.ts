import {
  GALLERY_REFERENCE_INK,
  GALLERY_REFERENCE_PAPER,
  WCAG_CONTRAST_THRESHOLDS,
  WCAG_LUMINANCE_COEFFICIENTS,
} from './constants';
import type { ContrastAudit, PigmentSwatch, WcagGrade } from './types';

function parseHexChannel(hex: string, offset: number): number {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  return Number.parseInt(clean.slice(offset, offset + 2), 16);
}

/**
 * Linearizes a single 8-bit sRGB channel according to W3C WCAG 2.2 relative luminance spec.
 */
function linearizeSrgbChannel(channel255: number): number {
  const normalized = channel255 / 255;
  if (normalized <= 0.04045) {
    return normalized / 12.92;
  }
  return Math.pow((normalized + 0.055) / 1.055, 2.4);
}

export function computeRelativeLuminance(hexColor: string): number {
  const red = linearizeSrgbChannel(parseHexChannel(hexColor, 0));
  const green = linearizeSrgbChannel(parseHexChannel(hexColor, 2));
  const blue = linearizeSrgbChannel(parseHexChannel(hexColor, 4));

  return (
    WCAG_LUMINANCE_COEFFICIENTS.red * red +
    WCAG_LUMINANCE_COEFFICIENTS.green * green +
    WCAG_LUMINANCE_COEFFICIENTS.blue * blue
  );
}

export function computeWcagContrastRatio(hexFirst: string, hexSecond: string): number {
  const lumFirst = computeRelativeLuminance(hexFirst);
  const lumSecond = computeRelativeLuminance(hexSecond);
  const lighter = Math.max(lumFirst, lumSecond);
  const darker = Math.min(lumFirst, lumSecond);
  const rawRatio = (lighter + 0.05) / (darker + 0.05);
  return Math.round(rawRatio * 100) / 100;
}

export function classifyWcagGrade(ratio: number): WcagGrade {
  if (ratio >= WCAG_CONTRAST_THRESHOLDS.aaaNormal) {
    return 'AAA';
  }
  if (ratio >= WCAG_CONTRAST_THRESHOLDS.aaNormal) {
    return 'AA';
  }
  if (ratio >= WCAG_CONTRAST_THRESHOLDS.aaLarge) {
    return 'AA Large';
  }
  return 'Rendah';
}

export function auditPigmentContrast(swatch: PigmentSwatch): ContrastAudit {
  const ratioAgainstPaper = computeWcagContrastRatio(swatch.hex, GALLERY_REFERENCE_PAPER);
  const ratioAgainstInk = computeWcagContrastRatio(swatch.hex, GALLERY_REFERENCE_INK);

  const paperIsStronger = ratioAgainstPaper >= ratioAgainstInk;
  const bestRatio = paperIsStronger ? ratioAgainstPaper : ratioAgainstInk;
  const bestCompanionHex = paperIsStronger ? GALLERY_REFERENCE_PAPER : GALLERY_REFERENCE_INK;

  return {
    ratioAgainstPaper,
    ratioAgainstInk,
    bestRatio,
    bestCompanionHex,
    grade: classifyWcagGrade(bestRatio),
  };
}
