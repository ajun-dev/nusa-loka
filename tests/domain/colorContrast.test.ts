import { describe, expect, it } from 'vitest';
import {
  auditPigmentContrast,
  classifyWcagGrade,
  computeRelativeLuminance,
  computeWcagContrastRatio,
} from '../../src/domain/colorContrast';

describe('colorContrast (W3C WCAG 2.2)', () => {
  it('computes exact relative luminance for black and white boundaries', () => {
    expect(computeRelativeLuminance('#000000')).toBeCloseTo(0, 5);
    expect(computeRelativeLuminance('#FFFFFF')).toBeCloseTo(1, 5);
    expect(computeWcagContrastRatio('#000000', '#FFFFFF')).toBe(21);
    expect(computeWcagContrastRatio('#5B341B', '#5B341B')).toBe(1);
  });

  it('classifies WCAG AA/AAA grades accurately and audits natural pigments', () => {
    expect(classifyWcagGrade(7.5)).toBe('AAA');
    expect(classifyWcagGrade(5.2)).toBe('AA');
    expect(classifyWcagGrade(3.4)).toBe('AA Large');
    expect(classifyWcagGrade(2.1)).toBe('Rendah');

    const sogaAudit = auditPigmentContrast({
      id: 'soga',
      name: 'Cokelat Soga',
      source: 'Kulit kayu tingi',
      hex: '#5B341B',
      role: 'primary',
    });

    expect(sogaAudit.bestRatio).toBeGreaterThanOrEqual(7.0);
    expect(sogaAudit.grade).toBe('AAA');
  });
});
