export const SCHEMA_VERSION = '1.0.0' as const;

export const EXHIBIT_SLUGS = [
  'parang',
  'sumba',
  'borobudur',
  'tongkonan',
  'songket',
  'kawung',
] as const;

export const LIGHTING_MODES = ['daylight', 'museum', 'twilight'] as const;

export const SYMMETRY_PRESETS = [0, 30, 45, 90] as const;

export const ZOOM_LEVELS = [1, 1.5, 2] as const;

export const PIGMENT_ROLES = ['primary', 'background', 'ink', 'accent'] as const;

export const DENSITY_BOUNDS = {
  min: 3,
  max: 9,
} as const;

export const MAX_STUDIO_SNAPSHOTS = 12;

export const HD_EXPORT_DIMENSIONS = {
  width: 1920,
  height: 1080,
} as const;

/** W3C WCAG 2.2 Relative Luminance sRGB channel coefficients */
export const WCAG_LUMINANCE_COEFFICIENTS = {
  red: 0.2126,
  green: 0.7152,
  blue: 0.0722,
} as const;

export const WCAG_CONTRAST_THRESHOLDS = {
  aaaNormal: 7.0,
  aaNormal: 4.5,
  aaLarge: 3.0,
} as const;

export const EXHIBITS_ENDPOINT = '/api/v1/exhibits.json';

export const STORAGE_CURATION_KEY = 'nusa_loka.curation.v1';

export const GALLERY_REFERENCE_INK = '#171614';
export const GALLERY_REFERENCE_PAPER = '#FDFBF7';
