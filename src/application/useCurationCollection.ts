import { useCallback, useState } from 'react';
import {
  deleteStudioSnapshot,
  EMPTY_CURATION_COLLECTION,
  parseImportedCurationJson,
  saveStudioSnapshot,
  serializeCurationToJson,
  toggleExhibitBookmark,
} from '../domain/curationReducer';
import type { CurationRepository } from '../domain/ports';
import type {
  CurationCollection,
  CurationSnapshot,
  ExhibitSlug,
  Result,
  StudioParams,
} from '../domain/types';

export interface UseCurationCollectionResult {
  readonly collection: CurationCollection;
  readonly storageWarning: string | null;
  readonly toggleBookmark: (slug: ExhibitSlug) => boolean;
  readonly saveCurrentSnapshot: (params: {
    readonly title: string;
    readonly exhibitSlug: ExhibitSlug;
    readonly studioParams: StudioParams;
  }) => Result<CurationSnapshot, string>;
  readonly removeSnapshot: (snapshotId: string) => void;
  readonly exportJsonText: () => string;
  readonly importJsonText: (rawJson: string) => Result<CurationCollection, readonly string[]>;
}

export function useCurationCollection(repository: CurationRepository): UseCurationCollectionResult {
  const [initial] = useState(() => {
    const loaded = repository.load();
    if (loaded.status === 'found') {
      return { collection: loaded.value, warning: null };
    }
    if (loaded.status === 'corrupted') {
      return { collection: EMPTY_CURATION_COLLECTION, warning: loaded.reason };
    }
    return { collection: EMPTY_CURATION_COLLECTION, warning: null };
  });

  const [collection, setCollection] = useState<CurationCollection>(initial.collection);

  const toggleBookmark = useCallback(
    (slug: ExhibitSlug): boolean => {
      let nowBookmarked = false;
      setCollection((prev) => {
        const outcome = toggleExhibitBookmark(prev, slug);
        nowBookmarked = outcome.isNowBookmarked;
        repository.save(outcome.collection);
        return outcome.collection;
      });
      return nowBookmarked;
    },
    [repository],
  );

  const saveCurrentSnapshot = useCallback(
    (params: {
      readonly title: string;
      readonly exhibitSlug: ExhibitSlug;
      readonly studioParams: StudioParams;
    }): Result<CurationSnapshot, string> => {
      const snapshot: CurationSnapshot = {
        id: `snap-${params.exhibitSlug}-${Date.now()}`,
        title: params.title.trim(),
        exhibitSlug: params.exhibitSlug,
        savedAtIso: new Date().toISOString(),
        params: params.studioParams,
      };

      const outcome = saveStudioSnapshot(collection, snapshot);
      if (!outcome.ok) {
        return outcome;
      }

      setCollection(outcome.value);
      repository.save(outcome.value);
      return { ok: true, value: snapshot };
    },
    [collection, repository],
  );

  const removeSnapshot = useCallback(
    (snapshotId: string): void => {
      setCollection((prev) => {
        const next = deleteStudioSnapshot(prev, snapshotId);
        repository.save(next);
        return next;
      });
    },
    [repository],
  );

  const exportJsonText = useCallback(
    (): string => serializeCurationToJson(collection),
    [collection],
  );

  const importJsonText = useCallback(
    (rawJson: string): Result<CurationCollection, readonly string[]> => {
      const parsed = parseImportedCurationJson(rawJson);
      if (!parsed.ok) {
        return parsed;
      }
      setCollection(parsed.value);
      repository.save(parsed.value);
      return parsed;
    },
    [repository],
  );

  return {
    collection,
    storageWarning: initial.warning,
    toggleBookmark,
    saveCurrentSnapshot,
    removeSnapshot,
    exportJsonText,
    importJsonText,
  };
}
