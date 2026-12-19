import type { ReactElement } from 'react';
import type { Exhibit, ExhibitSlug } from '../../domain/types';

export interface ExhibitSelectorStripProps {
  readonly exhibits: readonly Exhibit[];
  readonly activeSlug: ExhibitSlug;
  readonly onSelectExhibit: (slug: ExhibitSlug) => void;
}

export function ExhibitSelectorStrip({
  exhibits,
  activeSlug,
  onSelectExhibit,
}: ExhibitSelectorStripProps): ReactElement {
  return (
    <nav
      aria-label="Indeks enam karya pameran Nusantara"
      className="border-b border-[#DDD6C7] bg-[#F7F4EE]"
    >
      <div className="mx-auto max-w-[1380px] overflow-x-auto px-4 sm:px-6">
        <ul className="grid min-w-[780px] grid-cols-6 divide-x divide-[#E4DDD0]">
          {exhibits.map((exhibit) => {
            const isActive = exhibit.slug === activeSlug;
            return (
              <li key={exhibit.slug}>
                <button
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    onSelectExhibit(exhibit.slug);
                  }}
                  style={isActive ? { borderBottomColor: exhibit.accentHex } : undefined}
                  className={`flex w-full flex-col gap-0.5 border-b-2 px-3 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#171614] ${
                    isActive
                      ? 'bg-[#FDFBF7] text-[#171614]'
                      : 'border-b-transparent text-[#4A463F] hover:bg-[#EFEAE0]/70 hover:text-[#171614]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums font-mono text-[10px] font-semibold tracking-wider text-[#6B6459]">
                      {exhibit.plateNumber}
                    </span>
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: exhibit.accentHex }}
                      className="h-2 w-2 rounded-full"
                    />
                  </div>
                  <span className="truncate text-xs font-semibold">{exhibit.title}</span>
                  <span className="truncate text-[10px] text-[#5C564D]">{exhibit.region}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
