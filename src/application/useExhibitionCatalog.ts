import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ExhibitCatalogProvider, UrlExhibitSyncPort } from '../domain/ports';
import type { Exhibit, ExhibitionCatalog, ExhibitSlug, ProblemDetails } from '../domain/types';
import { OFFLINE_FALLBACK_EXHIBITION } from '../infrastructure/fallbackExhibits';

export interface GalleryNotice {
  readonly tone: 'warning' | 'info';
  readonly title: string;
  readonly detail: string;
  readonly problemDetails?: ProblemDetails;
}

export interface UseExhibitionCatalogDeps {
  readonly catalogProvider: ExhibitCatalogProvider;
  readonly urlAdapter: UrlExhibitSyncPort;
  readonly onExhibitNavigate?: (index: number) => void;
  readonly fallbackCatalog?: ExhibitionCatalog;
}

export interface UseExhibitionCatalogResult {
  readonly status: 'loading' | 'ready';
  readonly catalog: ExhibitionCatalog | null;
  readonly activeExhibit: Exhibit | null;
  readonly activeIndex: number;
  readonly notice: GalleryNotice | null;
  readonly selectExhibit: (slug: ExhibitSlug) => void;
  readonly goPrevious: () => void;
  readonly goNext: () => void;
  readonly dismissNotice: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export function useExhibitionCatalog(deps: UseExhibitionCatalogDeps): UseExhibitionCatalogResult {
  const {
    catalogProvider,
    urlAdapter,
    onExhibitNavigate,
    fallbackCatalog = OFFLINE_FALLBACK_EXHIBITION,
  } = deps;

  const [catalog, setCatalog] = useState<ExhibitionCatalog | null>(null);
  const [activeSlug, setActiveSlug] = useState<ExhibitSlug>(
    () => urlAdapter.readSlug() ?? 'parang',
  );
  const [notice, setNotice] = useState<GalleryNotice | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadCatalog = async (): Promise<void> => {
      const result = await catalogProvider.fetchCatalog(controller.signal);
      if (controller.signal.aborted) {
        return;
      }

      if (result.ok) {
        setCatalog(result.value);
        setNotice(null);
      } else {
        setCatalog(fallbackCatalog);
        setNotice({
          tone: 'warning',
          title: result.error.title,
          detail: `${result.error.detail} Pameran tetap dapat dijelajahi penuh melalui arsip luring.`,
          problemDetails: result.error,
        });
      }
    };

    void loadCatalog();
    return () => {
      controller.abort();
    };
  }, [catalogProvider, fallbackCatalog]);

  const activeIndex = useMemo(() => {
    if (catalog === null) {
      return 0;
    }
    const found = catalog.exhibits.findIndex((item) => item.slug === activeSlug);
    return found >= 0 ? found : 0;
  }, [activeSlug, catalog]);

  const activeExhibit = catalog?.exhibits[activeIndex] ?? null;

  // Reflect exhibit-reactive CSS custom properties onto :root
  useEffect(() => {
    if (activeExhibit === null || typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    root.style.setProperty('--exhibit-accent', activeExhibit.accentHex);
    root.style.setProperty('--exhibit-ambient', activeExhibit.ambientHex);
    root.style.setProperty('--exhibit-ink-on-accent', activeExhibit.inkOnAccentHex);
  }, [activeExhibit]);

  useEffect(() => {
    if (catalog !== null) {
      urlAdapter.writeSlug(activeSlug);
    }
  }, [activeSlug, catalog, urlAdapter]);

  useEffect(() => {
    return urlAdapter.subscribe((nextSlug) => {
      if (nextSlug !== null) {
        setActiveSlug(nextSlug);
      }
    });
  }, [urlAdapter]);

  const selectExhibit = useCallback(
    (slug: ExhibitSlug): void => {
      setActiveSlug(slug);
      if (catalog !== null) {
        const idx = catalog.exhibits.findIndex((item) => item.slug === slug);
        if (idx >= 0) {
          onExhibitNavigate?.(idx);
        }
      }
    },
    [catalog, onExhibitNavigate],
  );

  const goPrevious = useCallback((): void => {
    if (catalog === null) {
      return;
    }
    const prevIndex = (activeIndex - 1 + catalog.exhibits.length) % catalog.exhibits.length;
    const prevExhibit = catalog.exhibits[prevIndex];
    if (prevExhibit !== undefined) {
      selectExhibit(prevExhibit.slug);
    }
  }, [activeIndex, catalog, selectExhibit]);

  const goNext = useCallback((): void => {
    if (catalog === null) {
      return;
    }
    const nextIndex = (activeIndex + 1) % catalog.exhibits.length;
    const nextExhibit = catalog.exhibits[nextIndex];
    if (nextExhibit !== undefined) {
      selectExhibit(nextExhibit.slug);
    }
  }, [activeIndex, catalog, selectExhibit]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (isEditableTarget(event.target)) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        goPrevious();
      } else if (event.key === 'ArrowRight') {
        goNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [goNext, goPrevious]);

  const dismissNotice = useCallback((): void => {
    setNotice(null);
  }, []);

  return {
    status: catalog === null ? 'loading' : 'ready',
    catalog,
    activeExhibit,
    activeIndex,
    notice,
    selectExhibit,
    goPrevious,
    goNext,
    dismissNotice,
  };
}
