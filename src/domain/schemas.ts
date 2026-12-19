import { z } from 'zod';
import {
  DENSITY_BOUNDS,
  EXHIBIT_SLUGS,
  LIGHTING_MODES,
  MAX_STUDIO_SNAPSHOTS,
  PIGMENT_ROLES,
  SCHEMA_VERSION,
  SYMMETRY_PRESETS,
} from './constants';
import type { SymmetryPreset } from './types';

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export const exhibitSlugSchema = z.enum(EXHIBIT_SLUGS, {
  errorMap: () => ({ message: 'Slug karya pameran tidak dikenali.' }),
});

export const lightingModeSchema = z.enum(LIGHTING_MODES, {
  errorMap: () => ({ message: 'Mode pencahayaan galeri tidak valid.' }),
});

export const pigmentRoleSchema = z.enum(PIGMENT_ROLES);

export const symmetryPresetSchema = z
  .number()
  .refine(
    (value): value is SymmetryPreset => (SYMMETRY_PRESETS as readonly number[]).includes(value),
    { message: 'Sudut simetri harus bernilai 0°, 30°, 45°, atau 90°.' },
  );

export const pigmentSwatchSchema = z
  .object({
    id: z.string().trim().min(2).max(48),
    name: z.string().trim().min(2).max(60),
    source: z.string().trim().min(2).max(120),
    hex: z.string().regex(HEX_COLOR_REGEX, 'Kode warna harus berformat heksadesimal #RRGGBB.'),
    role: pigmentRoleSchema,
  })
  .strict();

export const annotationHotspotSchema = z
  .object({
    id: z.string().trim().min(2).max(64),
    xPercent: z.number().min(5).max(95),
    yPercent: z.number().min(5).max(95),
    label: z.string().trim().min(2).max(80),
    note: z.string().trim().min(5).max(320),
  })
  .strict();

export const studioDefaultsSchema = z
  .object({
    density: z.number().int().min(DENSITY_BOUNDS.min).max(DENSITY_BOUNDS.max),
    symmetryPreset: symmetryPresetSchema,
    lighting: lightingModeSchema,
    paletteId: exhibitSlugSchema,
  })
  .strict();

export const studioParamsSchema = studioDefaultsSchema
  .extend({
    animateDrift: z.boolean(),
  })
  .strict();

export const exhibitSchema = z
  .object({
    slug: exhibitSlugSchema,
    plateNumber: z.string().trim().min(2).max(8),
    title: z.string().trim().min(3).max(80),
    subtitle: z.string().trim().min(3).max(120),
    region: z.string().trim().min(2).max(80),
    era: z.string().trim().min(2).max(80),
    medium: z.string().trim().min(2).max(80),
    curatorialEssay: z.string().trim().min(20).max(800),
    accentHex: z.string().regex(HEX_COLOR_REGEX),
    ambientHex: z.string().regex(HEX_COLOR_REGEX),
    inkOnAccentHex: z.string().regex(HEX_COLOR_REGEX),
    palette: z.array(pigmentSwatchSchema).length(4),
    hotspots: z.array(annotationHotspotSchema).min(3).max(4),
    defaultStudio: studioDefaultsSchema,
  })
  .strict();

export const exhibitionCatalogSchema = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION, {
      errorMap: () => ({ message: `Versi skema katalog harus ${SCHEMA_VERSION}.` }),
    }),
    exhibitionTitle: z.string().trim().min(3).max(120),
    curatorialStatement: z.string().trim().min(10).max(400),
    exhibits: z.array(exhibitSchema).length(6),
  })
  .strict();

export const curationSnapshotSchema = z
  .object({
    id: z.string().trim().min(3).max(64),
    title: z
      .string()
      .trim()
      .min(2, 'Nama potret studio minimal 2 karakter.')
      .max(80, 'Nama potret studio maksimal 80 karakter.'),
    exhibitSlug: exhibitSlugSchema,
    savedAtIso: z.string().datetime({ message: 'Format waktu simpan tidak valid.' }),
    params: studioParamsSchema,
  })
  .strict();

export const curationCollectionSchema = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION, {
      errorMap: () => ({ message: `Versi skema koleksi kurasi harus ${SCHEMA_VERSION}.` }),
    }),
    bookmarkedSlugs: z.array(exhibitSlugSchema).max(6),
    snapshots: z
      .array(curationSnapshotSchema)
      .max(MAX_STUDIO_SNAPSHOTS, `Maksimal ${MAX_STUDIO_SNAPSHOTS} potret studio tersimpan.`),
  })
  .strict();

export function formatZodIssues(error: z.ZodError): readonly string[] {
  return error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join('.') : 'root';
    return `[${path}] ${issue.message}`;
  });
}
