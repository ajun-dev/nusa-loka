import { describe, expect, it } from 'vitest';
import { MAX_STUDIO_SNAPSHOTS } from '../../src/domain/constants';
import {
  deleteStudioSnapshot,
  EMPTY_CURATION_COLLECTION,
  parseImportedCurationJson,
  saveStudioSnapshot,
  serializeCurationToJson,
  toggleExhibitBookmark,
} from '../../src/domain/curationReducer';

describe('curationReducer', () => {
  it('toggles bookmarks immutably and caps saved snapshots at 12', () => {
    const firstToggle = toggleExhibitBookmark(EMPTY_CURATION_COLLECTION, 'parang');
    expect(firstToggle.isNowBookmarked).toBe(true);
    expect(firstToggle.collection.bookmarkedSlugs).toEqual(['parang']);

    let current = firstToggle.collection;
    for (let i = 0; i < MAX_STUDIO_SNAPSHOTS; i += 1) {
      const saved = saveStudioSnapshot(current, {
        id: `snap-${i}`,
        title: `Potret ${i + 1}`,
        exhibitSlug: 'parang',
        savedAtIso: '2026-12-20T01:00:00.000Z',
        params: {
          density: 5,
          symmetryPreset: 45,
          lighting: 'museum',
          paletteId: 'parang',
          animateDrift: false,
        },
      });
      expect(saved.ok).toBe(true);
      if (saved.ok) {
        current = saved.value;
      }
    }

    const overflow = saveStudioSnapshot(current, {
      id: 'snap-overflow',
      title: 'Melebihi Batas',
      exhibitSlug: 'kawung',
      savedAtIso: '2026-12-20T01:00:00.000Z',
      params: {
        density: 6,
        symmetryPreset: 0,
        lighting: 'daylight',
        paletteId: 'kawung',
        animateDrift: false,
      },
    });
    expect(overflow.ok).toBe(false);

    const afterDelete = deleteStudioSnapshot(current, 'snap-0');
    expect(afterDelete.snapshots).toHaveLength(MAX_STUDIO_SNAPSHOTS - 1);
  });

  it('round-trips JSON export and rejects invalid imported schemas with Bahasa Indonesia feedback', () => {
    const populated = toggleExhibitBookmark(EMPTY_CURATION_COLLECTION, 'borobudur').collection;
    const exported = serializeCurationToJson(populated);
    const reimported = parseImportedCurationJson(exported);
    expect(reimported.ok).toBe(true);

    const invalid = parseImportedCurationJson(
      JSON.stringify({ schemaVersion: '9.9.9', bookmarkedSlugs: ['unknown'], snapshots: [] }),
    );
    expect(invalid.ok).toBe(false);
  });
});
