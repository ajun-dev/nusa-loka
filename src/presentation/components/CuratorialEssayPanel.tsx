import type { ReactElement } from 'react';
import { formatContrastRatioId, GALLERY_COPY, PIGMENT_ROLE_LABEL } from '../../application/copy';
import { auditPigmentContrast } from '../../domain/colorContrast';
import type { Exhibit, PigmentSwatch } from '../../domain/types';
import { Badge } from '../primitives/Badge';
import { Button } from '../primitives/Button';

export interface CuratorialEssayPanelProps {
  readonly exhibit: Exhibit;
  readonly activePalette: readonly PigmentSwatch[];
  readonly isBookmarked: boolean;
  readonly onToggleBookmark: () => void;
}

export function CuratorialEssayPanel({
  exhibit,
  activePalette,
  isBookmarked,
  onToggleBookmark,
}: CuratorialEssayPanelProps): ReactElement {
  return (
    <aside
      aria-label={`Catatan kuratorial ${exhibit.title}`}
      className="flex flex-col justify-between gap-5 rounded-lg border border-[#D7CEBC] bg-[#FDFBF7] p-5"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5C564D]">
            {exhibit.region}
          </span>
          <Badge tone="neutral">{exhibit.era}</Badge>
        </div>

        <h2 className="font-editorial mt-2.5 text-2xl font-normal leading-tight tracking-tight text-[#171614] sm:text-[28px]">
          {exhibit.title}
        </h2>
        <p className="mt-1 text-sm font-medium text-[#4A463F]">{exhibit.subtitle}</p>

        <p className="mt-2 inline-block rounded border border-[#E4DDD0] bg-[#F7F4EE] px-2.5 py-1 text-[11px] font-medium text-[#4A463F]">
          Medium Asli: {exhibit.medium}
        </p>

        <p className="mt-4 text-sm leading-relaxed text-[#2C2925]">{exhibit.curatorialEssay}</p>

        <div className="mt-4">
          <Button
            variant={isBookmarked ? 'primary' : 'secondary'}
            size="sm"
            aria-pressed={isBookmarked}
            onClick={onToggleBookmark}
          >
            {isBookmarked
              ? GALLERY_COPY.inspector.bookmarkSaved
              : GALLERY_COPY.inspector.bookmarkAdd}
          </Button>
        </div>
      </div>

      {/* Natural Pigment Swatches & Live W3C WCAG 2.2 Relative Luminance Contrast Audit */}
      <section aria-labelledby="pigment-audit-heading" className="border-t border-[#E4DDD0] pt-4">
        <h3
          id="pigment-audit-heading"
          className="text-[11px] font-semibold uppercase tracking-wider text-[#4A463F]"
        >
          {GALLERY_COPY.inspector.pigmentHeading}
        </h3>

        <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {activePalette.map((swatch) => {
            const audit = auditPigmentContrast(swatch);
            return (
              <li
                key={swatch.id}
                className="flex items-start gap-2.5 rounded-md border border-[#E4DDD0] bg-[#F7F4EE] p-2.5"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: swatch.hex }}
                  className="mt-0.5 h-8 w-8 shrink-0 rounded border border-[#171614]/20"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-semibold text-[#171614]">
                      {swatch.name}
                    </span>
                    <span className="tabular-nums font-mono text-[10px] text-[#4A463F]">
                      {swatch.hex}
                    </span>
                  </div>
                  <p className="truncate text-[10px] text-[#5C564D]">
                    {PIGMENT_ROLE_LABEL[swatch.role]} · {swatch.source}
                  </p>
                  <div className="mt-1">
                    <Badge
                      tone={audit.bestRatio >= 4.5 ? 'pass' : 'neutral'}
                      className="tabular-nums font-mono text-[10px]"
                    >
                      WCAG {audit.grade} · {formatContrastRatioId(audit.bestRatio)}
                    </Badge>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </aside>
  );
}
