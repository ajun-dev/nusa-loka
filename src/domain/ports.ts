import type {
  CurationCollection,
  ExhibitionCatalog,
  ExhibitSlug,
  PatternRenderRequest,
  ProblemDetails,
  Result,
} from './types';

export type StorageLoadResult<T> =
  | { readonly status: 'found'; readonly value: T }
  | { readonly status: 'empty' }
  | { readonly status: 'corrupted'; readonly reason: string };

export interface ExhibitCatalogProvider {
  fetchCatalog(signal?: AbortSignal): Promise<Result<ExhibitionCatalog, ProblemDetails>>;
}

export interface CurationRepository {
  load(): StorageLoadResult<CurationCollection>;
  save(collection: CurationCollection): void;
  clear(): void;
}

export interface AmbientAudioPlayer {
  playExhibitChime(exhibitIndex: number): void;
  dispose(): void;
}

export interface UrlExhibitSyncPort {
  readSlug(): ExhibitSlug | null;
  writeSlug(slug: ExhibitSlug): void;
  subscribe(listener: (slug: ExhibitSlug | null) => void): () => void;
}

export interface PatternRenderer {
  readonly slug: ExhibitSlug;
  render(request: PatternRenderRequest): void;
}
