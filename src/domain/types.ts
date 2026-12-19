import type {
  EXHIBIT_SLUGS,
  LIGHTING_MODES,
  PIGMENT_ROLES,
  SCHEMA_VERSION,
  SYMMETRY_PRESETS,
  ZOOM_LEVELS,
} from './constants';

export type ExhibitSlug = (typeof EXHIBIT_SLUGS)[number];
export type LightingMode = (typeof LIGHTING_MODES)[number];
export type SymmetryPreset = (typeof SYMMETRY_PRESETS)[number];
export type ZoomLevel = (typeof ZOOM_LEVELS)[number];
export type PigmentRole = (typeof PIGMENT_ROLES)[number];

export interface PigmentSwatch {
  readonly id: string;
  readonly name: string;
  readonly source: string;
  readonly hex: string;
  readonly role: PigmentRole;
}

export interface AnnotationHotspot {
  readonly id: string;
  readonly xPercent: number;
  readonly yPercent: number;
  readonly label: string;
  readonly note: string;
}

export interface StudioParams {
  readonly density: number;
  readonly symmetryPreset: SymmetryPreset;
  readonly lighting: LightingMode;
  readonly paletteId: ExhibitSlug;
  readonly animateDrift: boolean;
}

export interface StudioDefaults {
  readonly density: number;
  readonly symmetryPreset: SymmetryPreset;
  readonly lighting: LightingMode;
  readonly paletteId: ExhibitSlug;
}

export interface Exhibit {
  readonly slug: ExhibitSlug;
  readonly plateNumber: string;
  readonly title: string;
  readonly subtitle: string;
  readonly region: string;
  readonly era: string;
  readonly medium: string;
  readonly curatorialEssay: string;
  readonly accentHex: string;
  readonly ambientHex: string;
  readonly inkOnAccentHex: string;
  readonly palette: readonly PigmentSwatch[];
  readonly hotspots: readonly AnnotationHotspot[];
  readonly defaultStudio: StudioDefaults;
}

export interface ExhibitionCatalog {
  readonly schemaVersion: typeof SCHEMA_VERSION;
  readonly exhibitionTitle: string;
  readonly curatorialStatement: string;
  readonly exhibits: readonly Exhibit[];
}

export type WcagGrade = 'AAA' | 'AA' | 'AA Large' | 'Rendah';

export interface ContrastAudit {
  readonly ratioAgainstPaper: number;
  readonly ratioAgainstInk: number;
  readonly bestRatio: number;
  readonly bestCompanionHex: string;
  readonly grade: WcagGrade;
}

export interface CurationSnapshot {
  readonly id: string;
  readonly title: string;
  readonly exhibitSlug: ExhibitSlug;
  readonly savedAtIso: string;
  readonly params: StudioParams;
}

export interface CurationCollection {
  readonly schemaVersion: typeof SCHEMA_VERSION;
  readonly bookmarkedSlugs: readonly ExhibitSlug[];
  readonly snapshots: readonly CurationSnapshot[];
}

export interface CanvasPaletteColors {
  readonly background: string;
  readonly primary: string;
  readonly accent: string;
  readonly ink: string;
}

export interface PatternRenderRequest {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
  readonly palette: CanvasPaletteColors;
  readonly params: StudioParams;
  readonly phase: number;
}

/** RFC 9457 Problem Details for HTTP APIs */
export interface ProblemDetails {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail: string;
  readonly instance?: string;
}

export type Result<TValue, TError> =
  { readonly ok: true; readonly value: TValue } | { readonly ok: false; readonly error: TError };
