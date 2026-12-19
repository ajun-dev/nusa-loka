import { MAX_STUDIO_SNAPSHOTS, SCHEMA_VERSION } from './constants';
import { curationCollectionSchema, formatZodIssues } from './schemas';
import type { CurationCollection, CurationSnapshot, ExhibitSlug, Result } from './types';

export const EMPTY_CURATION_COLLECTION: CurationCollection = {
  schemaVersion: SCHEMA_VERSION,
  bookmarkedSlugs: [],
  snapshots: [],
};

export function toggleExhibitBookmark(
  collection: CurationCollection,
  slug: ExhibitSlug,
): { readonly collection: CurationCollection; readonly isNowBookmarked: boolean } {
  const exists = collection.bookmarkedSlugs.includes(slug);
  const nextSlugs = exists
    ? collection.bookmarkedSlugs.filter((item) => item !== slug)
    : [...collection.bookmarkedSlugs, slug];

  return {
    isNowBookmarked: !exists,
    collection: {
      ...collection,
      bookmarkedSlugs: nextSlugs,
    },
  };
}

export function saveStudioSnapshot(
  collection: CurationCollection,
  snapshot: CurationSnapshot,
): Result<CurationCollection, string> {
  if (collection.snapshots.length >= MAX_STUDIO_SNAPSHOTS) {
    return {
      ok: false,
      error: `Koleksi potret studio penuh (maksimal ${MAX_STUDIO_SNAPSHOTS}). Hapus salah satu potret lama terlebih dahulu.`,
    };
  }

  return {
    ok: true,
    value: {
      ...collection,
      snapshots: [snapshot, ...collection.snapshots],
    },
  };
}

export function deleteStudioSnapshot(
  collection: CurationCollection,
  snapshotId: string,
): CurationCollection {
  return {
    ...collection,
    snapshots: collection.snapshots.filter((item) => item.id !== snapshotId),
  };
}

export function serializeCurationToJson(collection: CurationCollection): string {
  return `${JSON.stringify(collection, null, 2)}\n`;
}

export function parseImportedCurationJson(
  rawJson: string,
): Result<CurationCollection, readonly string[]> {
  if (rawJson.trim().length === 0) {
    return {
      ok: false,
      error: ['Berkas JSON kosong. Tempel atau pilih berkas koleksi kurasi NusaLoka yang valid.'],
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error: ['Sintaks JSON tidak valid. Periksa tanda kutip dan struktur kurung kurawal.'],
    };
  }

  const validation = curationCollectionSchema.safeParse(parsed);
  if (!validation.success) {
    return {
      ok: false,
      error: formatZodIssues(validation.error),
    };
  }

  return { ok: true, value: validation.data };
}
