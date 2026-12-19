import { useEffect, useRef, useState, type ReactElement } from 'react';
import { GALLERY_COPY } from '../../application/copy';
import { ZOOM_LEVELS } from '../../domain/constants';
import type {
  AnnotationHotspot,
  Exhibit,
  PigmentSwatch,
  StudioParams,
  ZoomLevel,
} from '../../domain/types';
import { renderExhibitArtwork } from '../../infrastructure/canvas/rendererRegistry';

export interface ArtworkCanvasStageProps {
  readonly exhibit: Exhibit;
  readonly activePalette: readonly PigmentSwatch[];
  readonly studioParams: StudioParams;
}

export function ArtworkCanvasStage({
  exhibit,
  activePalette,
  studioParams,
}: ArtworkCanvasStageProps): ReactElement {
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dimensions, setDimensions] = useState<{ readonly width: number; readonly height: number }>(
    {
      width: 720,
      height: 450,
    },
  );
  const [zoom, setZoom] = useState<ZoomLevel>(1);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    () => exhibit.hotspots[0]?.id ?? null,
  );

  // Reset active hotspot and zoom when switching exhibits
  useEffect(() => {
    setZoom(1);
    setActiveHotspotId(exhibit.hotspots[0]?.id ?? null);
  }, [exhibit]);

  // Observe responsive canvas frame dimensions
  useEffect(() => {
    const element = stageContainerRef.current;
    if (element === null || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const updateSize = (): void => {
      const rect = element.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setDimensions({
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  // High-DPI procedural canvas render loop (static frame or smooth 60 FPS subtle drift)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return undefined;
    }

    if (!studioParams.animateDrift) {
      renderExhibitArtwork({
        canvas,
        exhibitSlug: exhibit.slug,
        paletteSwatches: activePalette,
        studioParams,
        cssWidth: dimensions.width,
        cssHeight: dimensions.height,
        phase: 0,
      });
      return undefined;
    }

    let rafId = 0;
    const startTime = performance.now();

    const drawFrame = (now: number): void => {
      const elapsedSec = (now - startTime) / 1000;
      renderExhibitArtwork({
        canvas,
        exhibitSlug: exhibit.slug,
        paletteSwatches: activePalette,
        studioParams,
        cssWidth: dimensions.width,
        cssHeight: dimensions.height,
        phase: elapsedSec,
      });
      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [activePalette, dimensions.height, dimensions.width, exhibit.slug, studioParams]);

  const activeHotspot: AnnotationHotspot | null =
    exhibit.hotspots.find((item) => item.id === activeHotspotId) ?? null;

  return (
    <figure className="flex flex-col gap-3">
      {/* Archival Museum Mat & Framed High-DPI Canvas */}
      <div className="relative rounded-lg border border-[#D7CEBC] bg-[#FDFBF7] p-3 shadow-[0_2px_12px_rgba(23,22,20,0.05)] sm:p-4">
        {/* Precision Architectural SVG Corner Registration Ticks */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-1.5 h-[calc(100%-12px)] w-[calc(100%-12px)] text-[#A39A8A]"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
          <path d="M0 4 L0 0 L4 0" fill="none" stroke="currentColor" strokeWidth="0.4" />
          <path d="M96 0 L100 0 L100 4" fill="none" stroke="currentColor" strokeWidth="0.4" />
          <path d="M0 96 L0 100 L4 100" fill="none" stroke="currentColor" strokeWidth="0.4" />
          <path d="M96 100 L100 100 L100 96" fill="none" stroke="currentColor" strokeWidth="0.4" />
        </svg>

        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4A463F]">
          <span className="tabular-nums font-mono uppercase tracking-wider">
            PLAT {exhibit.plateNumber} · KANVAS PROSEDURAL HIGH-DPI
          </span>

          <div
            role="group"
            aria-label={GALLERY_COPY.inspector.zoomLabel}
            className="inline-flex items-center gap-1 rounded border border-[#DDD6C7] bg-[#F7F4EE] p-0.5"
          >
            {ZOOM_LEVELS.map((level) => {
              const active = zoom === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setZoom(level);
                  }}
                  className={`tabular-nums rounded px-2 py-0.5 font-mono text-[11px] font-semibold cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#171614] ${
                    active
                      ? 'bg-[#171614] text-[#FDFBF7]'
                      : 'text-[#4A463F] hover:bg-[#EFEAE0] hover:text-[#171614]'
                  }`}
                >
                  {level}×
                </button>
              );
            })}
          </div>
        </div>

        <div
          ref={stageContainerRef}
          className="relative aspect-[16/10] w-full overflow-hidden rounded border border-[#CFC6B4] bg-[#F4EBDC]"
        >
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
            }}
            className="relative h-full w-full transition-transform duration-300 ease-out"
          >
            <div
              role="img"
              aria-label={`Karya prosedural ${exhibit.title} dari ${exhibit.region} — ${exhibit.subtitle}`}
              className="h-full w-full"
            >
              <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
            </div>

            {/* Interactive Curatorial Annotation Hotspot Pins */}
            {exhibit.hotspots.map((hotspot, index) => {
              const isSelected = hotspot.id === activeHotspotId;
              return (
                <button
                  key={hotspot.id}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`Anotasi ${index + 1}: ${hotspot.label}`}
                  onClick={() => {
                    setActiveHotspotId(hotspot.id);
                  }}
                  style={{
                    left: `${hotspot.xPercent}%`,
                    top: `${hotspot.yPercent}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 font-mono text-xs font-bold shadow-md transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDFBF7] ${
                    isSelected
                      ? 'scale-110 border-[#FDFBF7] bg-[#171614] text-[#FDFBF7]'
                      : 'border-[#171614] bg-[#FDFBF7]/95 text-[#171614] hover:scale-105'
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Hotspot Curatorial Note Bar */}
        <figcaption className="mt-3 rounded-md border border-[#E4DDD0] bg-[#F7F4EE] px-3.5 py-2.5">
          {activeHotspot !== null ? (
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
              <span className="shrink-0 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#171614]">
                Anotasi · {activeHotspot.label}
              </span>
              <p className="text-xs leading-relaxed text-[#35312B]">{activeHotspot.note}</p>
            </div>
          ) : (
            <p className="text-xs text-[#4A463F]">{GALLERY_COPY.inspector.hotspotHint}</p>
          )}
        </figcaption>
      </div>
    </figure>
  );
}
