import { STORAGE_CURATION_KEY } from '../domain/constants';
import type { CurationRepository, StorageLoadResult } from '../domain/ports';
import { curationCollectionSchema } from '../domain/schemas';
import type { CurationCollection } from '../domain/types';

export class LocalStorageCurationRepository implements CurationRepository {
  private readonly storageKey: string;
  private readonly storage: Storage | null;

  constructor(storageKey: string = STORAGE_CURATION_KEY, storage?: Storage | null) {
    this.storageKey = storageKey;
    this.storage = storage !== undefined ? storage : this.resolveBrowserStorage();
  }

  private resolveBrowserStorage(): Storage | null {
    try {
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
      return null;
    }
  }

  load(): StorageLoadResult<CurationCollection> {
    if (this.storage === null) {
      return { status: 'empty' };
    }

    let rawValue: string | null = null;
    try {
      rawValue = this.storage.getItem(this.storageKey);
    } catch {
      return {
        status: 'corrupted',
        reason: 'Penyimpanan koleksi lokal tidak dapat diakses.',
      };
    }

    if (rawValue === null) {
      return { status: 'empty' };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawValue);
    } catch {
      this.clear();
      return {
        status: 'corrupted',
        reason: 'Berkas koleksi kurasi lokal rusak dan telah diatur ulang dengan aman.',
      };
    }

    const validation = curationCollectionSchema.safeParse(parsed);
    if (!validation.success) {
      this.clear();
      return {
        status: 'corrupted',
        reason: 'Struktur koleksi kurasi lokal tidak valid dan telah dipulihkan.',
      };
    }

    return { status: 'found', value: validation.data };
  }

  save(collection: CurationCollection): void {
    try {
      this.storage?.setItem(this.storageKey, JSON.stringify(collection));
    } catch {
      // Ignore quota or restricted storage errors gracefully.
    }
  }

  clear(): void {
    try {
      this.storage?.removeItem(this.storageKey);
    } catch {
      // Ignore restricted contexts.
    }
  }
}
