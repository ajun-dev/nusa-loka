import type { CurationRepository, StorageLoadResult } from '../domain/ports';
import type { CurationCollection } from '../domain/types';

export class InMemoryCurationRepository implements CurationRepository {
  private current: CurationCollection | null;

  constructor(initial: CurationCollection | null = null) {
    this.current = initial;
  }

  load(): StorageLoadResult<CurationCollection> {
    if (this.current === null) {
      return { status: 'empty' };
    }
    return { status: 'found', value: this.current };
  }

  save(collection: CurationCollection): void {
    this.current = collection;
  }

  clear(): void {
    this.current = null;
  }
}
