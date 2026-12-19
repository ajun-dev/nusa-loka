import type { ReactElement } from 'react';
import { GALLERY_COPY } from '../../application/copy';
import { Button } from '../primitives/Button';

export interface MuseumHeaderProps {
  readonly plateNumber: string;
  readonly totalExhibits: number;
  readonly isAudioEnabled: boolean;
  readonly curationTotalCount: number;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
  readonly onToggleAudio: () => void;
  readonly onOpenCuration: () => void;
}

export function MuseumHeader({
  plateNumber,
  totalExhibits,
  isAudioEnabled,
  curationTotalCount,
  onPrevious,
  onNext,
  onToggleAudio,
  onOpenCuration,
}: MuseumHeaderProps): ReactElement {
  return (
    <header className="border-b border-[#DDD6C7] bg-[#FDFBF7]">
      <div className="mx-auto flex max-w-[1380px] flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5">
          <div
            aria-hidden="true"
            style={{ backgroundColor: 'var(--exhibit-accent)' }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors duration-300"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <ellipse cx="12" cy="7.5" rx="2.5" ry="3.8" fill="#FDFBF7" />
              <ellipse cx="12" cy="16.5" rx="2.5" ry="3.8" fill="#FDFBF7" />
              <ellipse cx="7.5" cy="12" rx="3.8" ry="2.5" fill="#E7DAC6" />
              <ellipse cx="16.5" cy="12" rx="3.8" ry="2.5" fill="#E7DAC6" />
              <circle cx="12" cy="12" r="1.6" fill="#171614" />
            </svg>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-editorial text-xl font-normal tracking-tight text-[#171614]">
                {GALLERY_COPY.brandName}
              </h1>
              <span className="tabular-nums rounded border border-[#D7CEBC] bg-[#F7F4EE] px-2 py-0.5 font-mono text-[11px] font-medium text-[#4A463F]">
                PLAT {plateNumber} / 0{totalExhibits}
              </span>
            </div>
            <p className="truncate text-xs text-[#4A463F]">{GALLERY_COPY.brandSubtitle}</p>
          </div>
        </div>

        <nav aria-label="Navigasi ruang galeri" className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Navigasi antar karya"
            className="inline-flex items-center rounded-md border border-[#D7CEBC] bg-[#F7F4EE] p-0.5"
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={onPrevious}
              aria-label={GALLERY_COPY.nav.previousExhibit}
              title="Karya Sebelumnya (Panah Kiri)"
            >
              ← Sebelumnya
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onNext}
              aria-label={GALLERY_COPY.nav.nextExhibit}
              title="Karya Berikutnya (Panah Kanan)"
            >
              Berikutnya →
            </Button>
          </div>

          <Button
            variant="secondary"
            size="sm"
            aria-pressed={isAudioEnabled}
            onClick={onToggleAudio}
          >
            {isAudioEnabled ? GALLERY_COPY.nav.audioOn : GALLERY_COPY.nav.audioOff}
          </Button>

          <Button variant="primary" size="sm" onClick={onOpenCuration}>
            <span>{GALLERY_COPY.nav.curationPass}</span>
            <span className="tabular-nums rounded bg-[#FDFBF7]/15 px-1.5 py-0.5 font-mono text-[11px]">
              {curationTotalCount}
            </span>
          </Button>
        </nav>
      </div>
    </header>
  );
}
