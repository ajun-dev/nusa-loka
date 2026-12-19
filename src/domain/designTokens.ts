import { SCHEMA_VERSION } from './constants';
import { auditPigmentContrast } from './colorContrast';
import type { Exhibit, PigmentSwatch, StudioParams } from './types';

export function serializeCssVariables(params: {
  readonly exhibit: Exhibit;
  readonly activePalette: readonly PigmentSwatch[];
}): string {
  const { exhibit, activePalette } = params;
  const lines = [`/* NusaLoka — Palet Pigmen ${exhibit.title} (${exhibit.region}) */`, ':root {'];

  for (const swatch of activePalette) {
    lines.push(
      `  --nusaloka-${swatch.role}: ${swatch.hex}; /* ${swatch.name} — ${swatch.source} */`,
    );
  }

  lines.push('}');
  return `${lines.join('\n')}\n`;
}

/**
 * Serializes active exhibit pigments and studio parameters into the W3C Design Tokens
 * Community Group (DTCG) JSON format ($value, $type, $description).
 */
export function serializeW3cDesignTokens(params: {
  readonly exhibit: Exhibit;
  readonly activePalette: readonly PigmentSwatch[];
  readonly studioParams: StudioParams;
}): string {
  const { exhibit, activePalette, studioParams } = params;
  const colorGroup: Record<string, unknown> = {};

  for (const swatch of activePalette) {
    const contrast = auditPigmentContrast(swatch);
    colorGroup[swatch.role] = {
      $value: swatch.hex,
      $type: 'color',
      $description: `${swatch.name} (${swatch.source}) — WCAG ${contrast.grade} (${contrast.bestRatio}:1)`,
    };
  }

  const document = {
    $schema: 'https://tr.designtokens.org/format/',
    nusaloka: {
      $description: `Token warna & parameter generatif ${exhibit.title} (${exhibit.region})`,
      $extensions: {
        'id.nusaloka.meta': {
          schemaVersion: SCHEMA_VERSION,
          exhibitSlug: exhibit.slug,
          density: studioParams.density,
          symmetryPreset: studioParams.symmetryPreset,
          lighting: studioParams.lighting,
        },
      },
      color: colorGroup,
    },
  };

  return `${JSON.stringify(document, null, 2)}\n`;
}
