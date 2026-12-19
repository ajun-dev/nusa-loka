import { describe, expect, it } from 'vitest';
import { serializeCssVariables, serializeW3cDesignTokens } from '../../src/domain/designTokens';
import { OFFLINE_FALLBACK_EXHIBITION } from '../../src/infrastructure/fallbackExhibits';

describe('designTokens', () => {
  const firstExhibit = OFFLINE_FALLBACK_EXHIBITION.exhibits[0];
  if (firstExhibit === undefined) {
    throw new Error('Expected fallback exhibit');
  }

  it('serializes clean CSS Custom Properties for the active pigment palette', () => {
    const css = serializeCssVariables({
      exhibit: firstExhibit,
      activePalette: firstExhibit.palette,
    });

    expect(css).toContain(':root {');
    expect(css).toContain('--nusaloka-primary: #5B341B;');
    expect(css).toContain('--nusaloka-background: #F4EBDC;');
  });

  it('serializes valid W3C Design Tokens JSON with $value, $type, and WCAG metadata', () => {
    const json = serializeW3cDesignTokens({
      exhibit: firstExhibit,
      activePalette: firstExhibit.palette,
      studioParams: {
        ...firstExhibit.defaultStudio,
        animateDrift: false,
      },
    });

    const parsed = JSON.parse(json) as {
      $schema: string;
      nusaloka: {
        color: { primary: { $value: string; $type: string; $description: string } };
      };
    };

    expect(parsed.$schema).toBe('https://tr.designtokens.org/format/');
    expect(parsed.nusaloka.color.primary.$value).toBe('#5B341B');
    expect(parsed.nusaloka.color.primary.$type).toBe('color');
    expect(parsed.nusaloka.color.primary.$description).toContain('WCAG');
  });
});
