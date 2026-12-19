import { describe, expect, it } from 'vitest';
import { EMPTY_CURATION_COLLECTION } from '../../src/domain/curationReducer';
import { LocalStorageCurationRepository } from '../../src/infrastructure/localStorageCurationRepository';

function createFakeStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('LocalStorageCurationRepository', () => {
  it('saves, loads, and recovers safely from corrupted localStorage entries', () => {
    const storage = createFakeStorage();
    const repo = new LocalStorageCurationRepository('test.curation', storage);

    expect(repo.load().status).toBe('empty');

    repo.save({
      ...EMPTY_CURATION_COLLECTION,
      bookmarkedSlugs: ['songket'],
    });
    const loaded = repo.load();
    expect(loaded.status).toBe('found');

    storage.setItem('test.curation', '{bad-json');
    expect(repo.load().status).toBe('corrupted');
    expect(storage.getItem('test.curation')).toBeNull();
  });
});
