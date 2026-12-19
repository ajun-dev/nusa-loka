import type { UrlExhibitSyncPort } from '../domain/ports';
import { exhibitSlugSchema } from '../domain/schemas';
import type { ExhibitSlug } from '../domain/types';

export function parseSlugFromSearch(search: string): ExhibitSlug | null {
  const params = new URLSearchParams(search);
  const raw = params.get('karya');
  if (raw === null) {
    return null;
  }
  const parsed = exhibitSlugSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export class BrowserUrlExhibitAdapter implements UrlExhibitSyncPort {
  readSlug(): ExhibitSlug | null {
    if (typeof window === 'undefined') {
      return null;
    }
    return parseSlugFromSearch(window.location.search);
  }

  writeSlug(slug: ExhibitSlug): void {
    if (typeof window === 'undefined') {
      return;
    }
    const nextSearch = `?karya=${slug}`;
    if (window.location.search === nextSearch) {
      return;
    }
    const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }

  subscribe(listener: (slug: ExhibitSlug | null) => void): () => void {
    if (typeof window === 'undefined') {
      return () => undefined;
    }
    const handlePopState = (): void => {
      listener(this.readSlug());
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }
}

export class InMemoryUrlExhibitAdapter implements UrlExhibitSyncPort {
  private slug: ExhibitSlug | null;

  constructor(initial: ExhibitSlug | null = null) {
    this.slug = initial;
  }

  readSlug(): ExhibitSlug | null {
    return this.slug;
  }

  writeSlug(slug: ExhibitSlug): void {
    this.slug = slug;
  }

  subscribe(): () => void {
    return () => undefined;
  }
}
