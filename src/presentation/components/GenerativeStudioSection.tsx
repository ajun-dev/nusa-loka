import { useState, type ReactElement, type SyntheticEvent } from 'react';
import { GALLERY_COPY, LIGHTING_LABEL } from '../../application/copy';
import { DENSITY_BOUNDS, LIGHTING_MODES, SYMMETRY_PRESETS } from '../../domain/constants';
import type {
  Exhibit,
  ExhibitSlug,
  LightingMode,
  StudioParams,
  SymmetryPreset,
} from '../../domain/types';
import { Button } from '../primitives/Button';
import { Slider } from '../primitives/Slider';

export interface GenerativeStudioSectionProps {
  readonly activeExhibit: Exhibit;
  readonly allExhibits: readonly Exhibit[];
  readonly params: StudioParams;
  readonly prefersReducedMotion: boolean;
  readonly isExportingPng: boolean;
  readonly onChangeDensity: (value: number) => void;
  readonly onChangeSymmetry: (preset: SymmetryPreset) => void;
  readonly onChangeLighting: (lighting: LightingMode) => void;
  readonly onChangePaletteId: (paletteId: ExhibitSlug) => void;
  readonly onToggleAnimateDrift: (enabled: boolean) => void;
  readonly onSaveSnapshot: (customTitle: string) => void;
  readonly onResetStudio: () => void;
  readonly onDownloadHdPng: () => void;
  readonly onCopyCssVariables: () => void;
  readonly onExportW3cTokens: () => void;
}

export function GenerativeStudioSection({
  activeExhibit,
  allExhibits,
  params,
  prefersReducedMotion,
  isExportingPng,
  onChangeDensity,
  onChangeSymmetry,
  onChangeLighting,
  onChangePaletteId,
  onToggleAnimateDrift,
  onSaveSnapshot,
  onResetStudio,
  onDownloadHdPng,
  onCopyCssVariables,
  onExportW3cTokens,
}: GenerativeStudioSectionProps): ReactElement {
  const [snapshotName, setSnapshotName] = useState('');

  const handleSaveSubmit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const resolvedTitle =
      snapshotName.trim().length >= 2
        ? snapshotName.trim()
        : `${activeExhibit.title} · K${params.density}/${params.symmetryPreset}°`;
    onSaveSnapshot(resolvedTitle);
    setSnapshotName('');
  };

  return (
    <section
      aria-labelledby="studio-heading"
      className="mt-6 rounded-lg border border-[#D7CEBC] bg-[#FDFBF7] p-5"
    >
      <div className="flex flex-col gap-2 border-b border-[#E4DDD0] pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5C564D]">
            ATELIER GENERATIF · 60 FPS CANVAS ENGINE
          </span>
          <h2
            id="studio-heading"
            className="font-editorial mt-1 text-xl font-normal text-[#171614]"
          >
            {GALLERY_COPY.studio.heading}
          </h2>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#4A463F]">
            {GALLERY_COPY.studio.subtitle}
          </p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onResetStudio}
          className="self-start lg:self-auto"
        >
          {GALLERY_COPY.studio.resetStudio}
        </Button>
      </div>

      {/* Interactive Controls Grid */}
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-md border border-[#E4DDD0] bg-[#F7F4EE] p-3.5">
          <Slider
            label={GALLERY_COPY.studio.densityLabel}
            value={params.density}
            min={DENSITY_BOUNDS.min}
            max={DENSITY_BOUNDS.max}
            valueDisplay={`Skala ${params.density}`}
            onChange={onChangeDensity}
          />
          <div className="mt-4 border-t border-[#E4DDD0] pt-3">
            <label className="flex items-center justify-between gap-2 text-xs font-medium text-[#35312B] cursor-pointer">
              <span>{GALLERY_COPY.studio.motionLabel}</span>
              <input
                type="checkbox"
                checked={params.animateDrift}
                disabled={prefersReducedMotion}
                onChange={(event) => {
                  onToggleAnimateDrift(event.target.checked);
                }}
                className="h-4 w-4 accent-[#171614] cursor-pointer disabled:cursor-not-allowed"
              />
            </label>
            {prefersReducedMotion ? (
              <p className="mt-1 text-[11px] text-[#5C564D]">
                {GALLERY_COPY.studio.motionReducedNotice}
              </p>
            ) : null}
          </div>
        </div>

        <fieldset className="rounded-md border border-[#E4DDD0] bg-[#F7F4EE] p-3.5">
          <legend className="text-xs font-medium text-[#35312B]">
            {GALLERY_COPY.studio.symmetryLabel}
          </legend>
          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            {SYMMETRY_PRESETS.map((preset) => {
              const active = params.symmetryPreset === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onChangeSymmetry(preset);
                  }}
                  className={`tabular-nums rounded border px-2.5 py-1.5 font-mono text-xs font-medium cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#171614] ${
                    active
                      ? 'border-[#171614] bg-[#171614] text-[#FDFBF7]'
                      : 'border-[#CFC6B4] bg-[#FDFBF7] text-[#35312B] hover:bg-[#EFEAE0]'
                  }`}
                >
                  {preset}°
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="rounded-md border border-[#E4DDD0] bg-[#F7F4EE] p-3.5">
          <legend className="text-xs font-medium text-[#35312B]">
            {GALLERY_COPY.studio.lightingLabel}
          </legend>
          <div className="mt-2.5 flex flex-col gap-1.5">
            {LIGHTING_MODES.map((mode) => {
              const active = params.lighting === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onChangeLighting(mode);
                  }}
                  className={`rounded border px-2.5 py-1.5 text-left text-xs font-medium cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#171614] ${
                    active
                      ? 'border-[#171614] bg-[#171614] text-[#FDFBF7]'
                      : 'border-[#CFC6B4] bg-[#FDFBF7] text-[#35312B] hover:bg-[#EFEAE0]'
                  }`}
                >
                  {LIGHTING_LABEL[mode]}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="rounded-md border border-[#E4DDD0] bg-[#F7F4EE] p-3.5">
          <legend className="text-xs font-medium text-[#35312B]">
            {GALLERY_COPY.studio.paletteLabel}
          </legend>
          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            {allExhibits.map((item) => {
              const active = params.paletteId === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onChangePaletteId(item.slug);
                  }}
                  className={`flex items-center gap-1.5 rounded border px-2 py-1.5 text-left text-[11px] font-medium cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#171614] ${
                    active
                      ? 'border-[#171614] bg-[#171614] text-[#FDFBF7]'
                      : 'border-[#CFC6B4] bg-[#FDFBF7] text-[#35312B] hover:bg-[#EFEAE0]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: item.accentHex }}
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#FDFBF7]/50"
                  />
                  <span className="truncate">{item.title.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      {/* Save Snapshot & Export Actions */}
      <div className="mt-5 flex flex-col gap-3 border-t border-[#E4DDD0] pt-4 xl:flex-row xl:items-center xl:justify-between">
        <form onSubmit={handleSaveSubmit} className="flex flex-1 flex-wrap items-center gap-2">
          <label htmlFor="studio-snapshot-title" className="sr-only">
            Nama potret studio
          </label>
          <input
            id="studio-snapshot-title"
            type="text"
            maxLength={80}
            value={snapshotName}
            placeholder="Beri nama potret studio (opsional)…"
            onChange={(event) => {
              setSnapshotName(event.target.value);
            }}
            className="h-9 min-w-[220px] flex-1 max-w-xs rounded-md border border-[#CFC6B4] bg-white px-3 text-xs text-[#171614] placeholder:text-[#6B6459] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#171614]"
          />
          <Button variant="secondary" size="sm" type="submit">
            {GALLERY_COPY.studio.saveSnapshot}
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onCopyCssVariables}>
            {GALLERY_COPY.studio.copyCss}
          </Button>
          <Button variant="secondary" size="sm" onClick={onExportW3cTokens}>
            {GALLERY_COPY.studio.exportW3c}
          </Button>
          <Button variant="primary" size="sm" disabled={isExportingPng} onClick={onDownloadHdPng}>
            {isExportingPng ? 'Merender 1920×1080…' : GALLERY_COPY.studio.downloadPng}
          </Button>
        </div>
      </div>
    </section>
  );
}
