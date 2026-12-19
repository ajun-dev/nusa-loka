import { useCallback, useMemo, useState, type ReactElement } from 'react';
import { GALLERY_COPY } from './application/copy';
import { useAmbientAudio } from './application/useAmbientAudio';
import { useCurationCollection } from './application/useCurationCollection';
import { useExhibitionCatalog } from './application/useExhibitionCatalog';
import { useStudioState } from './application/useStudioState';
import { serializeCssVariables, serializeW3cDesignTokens } from './domain/designTokens';
import type {
  AmbientAudioPlayer,
  CurationRepository,
  ExhibitCatalogProvider,
  UrlExhibitSyncPort,
} from './domain/ports';
import type { CurationSnapshot } from './domain/types';
import { exportStudioWallpaperBlob } from './infrastructure/canvas/rendererRegistry';
import { downloadBlobFile, downloadTextFile } from './infrastructure/fileDownload';
import { HttpExhibitCatalogProvider } from './infrastructure/httpExhibitProvider';
import { LocalStorageCurationRepository } from './infrastructure/localStorageCurationRepository';
import { BrowserUrlExhibitAdapter } from './infrastructure/urlExhibitAdapter';
import { WebAudioChimePlayer } from './infrastructure/webAudioChimePlayer';
import { ArtworkCanvasStage } from './presentation/components/ArtworkCanvasStage';
import { CuratorialEssayPanel } from './presentation/components/CuratorialEssayPanel';
import { CurationDrawer } from './presentation/components/CurationDrawer';
import { ExhibitSelectorStrip } from './presentation/components/ExhibitSelectorStrip';
import { GallerySkeleton } from './presentation/components/GallerySkeleton';
import { GenerativeStudioSection } from './presentation/components/GenerativeStudioSection';
import { MuseumHeader } from './presentation/components/MuseumHeader';
import { Button } from './presentation/primitives/Button';
import { ErrorBoundary } from './presentation/primitives/ErrorBoundary';
import { Toast } from './presentation/primitives/Toast';

export interface AppDependencies {
  readonly catalogProvider?: ExhibitCatalogProvider;
  readonly curationRepository?: CurationRepository;
  readonly audioPlayer?: AmbientAudioPlayer;
  readonly urlAdapter?: UrlExhibitSyncPort;
}

function createDefaultDependencies(): Required<AppDependencies> {
  return {
    catalogProvider: new HttpExhibitCatalogProvider(),
    curationRepository: new LocalStorageCurationRepository(),
    audioPlayer: new WebAudioChimePlayer(),
    urlAdapter: new BrowserUrlExhibitAdapter(),
  };
}

function ExhibitionGalleryShell({
  dependencies,
}: {
  readonly dependencies: Required<AppDependencies>;
}): ReactElement {
  const audio = useAmbientAudio(dependencies.audioPlayer);
  const exhibition = useExhibitionCatalog({
    catalogProvider: dependencies.catalogProvider,
    urlAdapter: dependencies.urlAdapter,
    onExhibitNavigate: audio.playForExhibitIndex,
  });

  const studio = useStudioState(exhibition.activeExhibit);
  const curation = useCurationCollection(dependencies.curationRepository);

  const [isCurationOpen, setIsCurationOpen] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activePalette = useMemo(() => {
    if (exhibition.catalog === null || exhibition.activeExhibit === null) {
      return [];
    }
    const paletteOwner = exhibition.catalog.exhibits.find(
      (item) => item.slug === studio.params.paletteId,
    );
    return paletteOwner?.palette ?? exhibition.activeExhibit.palette;
  }, [exhibition.activeExhibit, exhibition.catalog, studio.params.paletteId]);

  const handleToggleBookmark = useCallback((): void => {
    if (exhibition.activeExhibit === null) {
      return;
    }
    const added = curation.toggleBookmark(exhibition.activeExhibit.slug);
    setToastMessage(
      added
        ? `${exhibition.activeExhibit.title} disimpan ke Koleksi Kurasi.`
        : `${exhibition.activeExhibit.title} dihapus dari Koleksi Kurasi.`,
    );
  }, [curation, exhibition.activeExhibit]);

  const handleSaveSnapshot = useCallback(
    (customTitle: string): void => {
      if (exhibition.activeExhibit === null) {
        return;
      }
      const outcome = curation.saveCurrentSnapshot({
        title: customTitle,
        exhibitSlug: exhibition.activeExhibit.slug,
        studioParams: studio.params,
      });
      if (!outcome.ok) {
        setToastMessage(outcome.error);
        return;
      }
      setToastMessage(`Potret "${outcome.value.title}" tersimpan di Koleksi Kurasi.`);
    },
    [curation, exhibition.activeExhibit, studio.params],
  );

  const handleRestoreSnapshot = useCallback(
    (snapshot: CurationSnapshot): void => {
      exhibition.selectExhibit(snapshot.exhibitSlug);
      window.setTimeout(() => {
        studio.applyStudioParams(snapshot.params);
      }, 0);
      setToastMessage(`Potret "${snapshot.title}" dimuat kembali ke Studio.`);
    },
    [exhibition, studio],
  );

  const handleDownloadHdPng = useCallback((): void => {
    if (exhibition.activeExhibit === null) {
      return;
    }
    const exhibit = exhibition.activeExhibit;
    setIsExportingPng(true);

    void exportStudioWallpaperBlob({
      exhibitSlug: exhibit.slug,
      paletteSwatches: activePalette,
      studioParams: studio.params,
    }).then((blob) => {
      setIsExportingPng(false);
      if (blob === null) {
        setToastMessage('Gagal merender berkas PNG HD di peramban ini.');
        return;
      }
      downloadBlobFile(blob, `nusaloka-${exhibit.slug}-1920x1080.png`);
      setToastMessage(`Wallpaper PNG HD (1920×1080) ${exhibit.title} berhasil diunduh.`);
    });
  }, [activePalette, exhibition.activeExhibit, studio.params]);

  const handleCopyCssVariables = useCallback((): void => {
    if (exhibition.activeExhibit === null) {
      return;
    }
    const cssText = serializeCssVariables({
      exhibit: exhibition.activeExhibit,
      activePalette,
    });

    if (typeof navigator !== 'undefined' && typeof navigator.clipboard !== 'undefined') {
      void navigator.clipboard.writeText(cssText).then(
        () => {
          setToastMessage('Palet CSS Variables berhasil disalin ke papan klip.');
        },
        () => {
          downloadTextFile({
            content: cssText,
            filename: `nusaloka-${exhibition.activeExhibit?.slug ?? 'palette'}.css`,
            mimeType: 'text/css;charset=utf-8',
          });
          setToastMessage('Palet CSS Variables diunduh sebagai berkas .css.');
        },
      );
    } else {
      downloadTextFile({
        content: cssText,
        filename: `nusaloka-${exhibition.activeExhibit.slug}.css`,
        mimeType: 'text/css;charset=utf-8',
      });
      setToastMessage('Palet CSS Variables diunduh sebagai berkas .css.');
    }
  }, [activePalette, exhibition.activeExhibit]);

  const handleExportW3cTokens = useCallback((): void => {
    if (exhibition.activeExhibit === null) {
      return;
    }
    const tokensJson = serializeW3cDesignTokens({
      exhibit: exhibition.activeExhibit,
      activePalette,
      studioParams: studio.params,
    });
    downloadTextFile({
      content: tokensJson,
      filename: `nusaloka-${exhibition.activeExhibit.slug}.tokens.json`,
      mimeType: 'application/json;charset=utf-8',
    });
    setToastMessage(
      `W3C Design Tokens JSON untuk ${exhibition.activeExhibit.title} berhasil diekspor.`,
    );
  }, [activePalette, exhibition.activeExhibit, studio.params]);

  const handleExportCuration = useCallback((): void => {
    downloadTextFile({
      content: curation.exportJsonText(),
      filename: `nusaloka-koleksi-kurasi.json`,
      mimeType: 'application/json;charset=utf-8',
    });
    setToastMessage('Koleksi Kurasi Pribadi berhasil diekspor sebagai JSON.');
  }, [curation]);

  if (
    exhibition.status === 'loading' ||
    exhibition.catalog === null ||
    exhibition.activeExhibit === null
  ) {
    return <GallerySkeleton />;
  }

  const activeExhibit = exhibition.activeExhibit;
  const isBookmarked = curation.collection.bookmarkedSlugs.includes(activeExhibit.slug);
  const curationTotalCount =
    curation.collection.bookmarkedSlugs.length + curation.collection.snapshots.length;

  return (
    <div
      style={{ backgroundColor: 'var(--exhibit-ambient)' }}
      className="min-h-screen text-[#171614] transition-colors duration-300"
    >
      <a
        href="#nusaloka-exhibit-stage"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#171614] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#FDFBF7]"
      >
        {GALLERY_COPY.skipToExhibit}
      </a>

      <MuseumHeader
        plateNumber={activeExhibit.plateNumber}
        totalExhibits={exhibition.catalog.exhibits.length}
        isAudioEnabled={audio.isAudioEnabled}
        curationTotalCount={curationTotalCount}
        onPrevious={exhibition.goPrevious}
        onNext={exhibition.goNext}
        onToggleAudio={audio.toggleAudio}
        onOpenCuration={() => {
          setIsCurationOpen(true);
        }}
      />

      <ExhibitSelectorStrip
        exhibits={exhibition.catalog.exhibits}
        activeSlug={activeExhibit.slug}
        onSelectExhibit={exhibition.selectExhibit}
      />

      <main id="nusaloka-exhibit-stage" className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6">
        {exhibition.notice !== null ? (
          <div
            role="status"
            className="mb-4 flex items-start justify-between gap-4 rounded-md border border-[#E5CFA8] bg-[#FDF7EC] px-4 py-2.5 text-xs text-[#6B3A1E]"
          >
            <div>
              <p className="font-semibold">{exhibition.notice.title}</p>
              <p className="mt-0.5">{exhibition.notice.detail}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={exhibition.dismissNotice} aria-label="Tutup">
              ×
            </Button>
          </div>
        ) : null}

        {curation.storageWarning !== null ? (
          <p
            role="status"
            className="mb-4 rounded-md border border-[#E5CFA8] bg-[#FDF7EC] px-4 py-2 text-xs text-[#6B3A1E]"
          >
            {curation.storageWarning}
          </p>
        ) : null}

        {/* Curated Artwork Stage & Curatorial Monograph Panel */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr]">
          <ArtworkCanvasStage
            exhibit={activeExhibit}
            activePalette={activePalette}
            studioParams={studio.params}
          />

          <CuratorialEssayPanel
            exhibit={activeExhibit}
            activePalette={activePalette}
            isBookmarked={isBookmarked}
            onToggleBookmark={handleToggleBookmark}
          />
        </div>

        {/* Live 60 FPS Generative Pattern & Design Token Studio */}
        <GenerativeStudioSection
          activeExhibit={activeExhibit}
          allExhibits={exhibition.catalog.exhibits}
          params={studio.params}
          prefersReducedMotion={studio.prefersReducedMotion}
          isExportingPng={isExportingPng}
          onChangeDensity={studio.setDensity}
          onChangeSymmetry={studio.setSymmetryPreset}
          onChangeLighting={studio.setLighting}
          onChangePaletteId={studio.setPaletteId}
          onToggleAnimateDrift={studio.setAnimateDrift}
          onSaveSnapshot={handleSaveSnapshot}
          onResetStudio={studio.resetToExhibitDefault}
          onDownloadHdPng={handleDownloadHdPng}
          onCopyCssVariables={handleCopyCssVariables}
          onExportW3cTokens={handleExportW3cTokens}
        />
      </main>

      <footer className="mt-8 border-t border-[#DDD6C7] bg-[#FDFBF7]">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-1 px-4 py-4 text-xs text-[#4A463F] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>{exhibition.catalog.curatorialStatement}</p>
          <p className="tabular-nums shrink-0 font-mono text-[11px] text-[#6B6459]">
            NusaLoka v{exhibition.catalog.schemaVersion} · Panah ←/→ untuk berpindah karya
          </p>
        </div>
      </footer>

      <CurationDrawer
        isOpen={isCurationOpen}
        collection={curation.collection}
        exhibits={exhibition.catalog.exhibits}
        onClose={() => {
          setIsCurationOpen(false);
        }}
        onJumpToExhibit={exhibition.selectExhibit}
        onRestoreSnapshot={handleRestoreSnapshot}
        onDeleteSnapshot={curation.removeSnapshot}
        onExportCollectionJson={handleExportCuration}
        onImportCollectionJson={(rawJson) => {
          const result = curation.importJsonText(rawJson);
          if (result.ok) {
            setToastMessage('Koleksi Kurasi JSON berhasil divalidasi dan dimuat.');
          }
          return result;
        }}
      />

      <Toast
        message={toastMessage}
        onDismiss={() => {
          setToastMessage(null);
        }}
      />
    </div>
  );
}

export function App({
  dependencies,
}: { readonly dependencies?: AppDependencies } = {}): ReactElement {
  const resolvedDeps = useMemo<Required<AppDependencies>>(() => {
    const defaults = createDefaultDependencies();
    return {
      catalogProvider: dependencies?.catalogProvider ?? defaults.catalogProvider,
      curationRepository: dependencies?.curationRepository ?? defaults.curationRepository,
      audioPlayer: dependencies?.audioPlayer ?? defaults.audioPlayer,
      urlAdapter: dependencies?.urlAdapter ?? defaults.urlAdapter,
    };
  }, [dependencies]);

  return (
    <ErrorBoundary>
      <ExhibitionGalleryShell dependencies={resolvedDeps} />
    </ErrorBoundary>
  );
}
