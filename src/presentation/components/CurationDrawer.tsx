import { useState, type ReactElement } from 'react';
import { formatSavedTimestampWib, GALLERY_COPY, LIGHTING_LABEL } from '../../application/copy';
import { MAX_STUDIO_SNAPSHOTS } from '../../domain/constants';
import type {
  CurationCollection,
  CurationSnapshot,
  Exhibit,
  ExhibitSlug,
  Result,
} from '../../domain/types';
import { Button } from '../primitives/Button';
import { Drawer } from '../primitives/Drawer';

export interface CurationDrawerProps {
  readonly isOpen: boolean;
  readonly collection: CurationCollection;
  readonly exhibits: readonly Exhibit[];
  readonly onClose: () => void;
  readonly onJumpToExhibit: (slug: ExhibitSlug) => void;
  readonly onRestoreSnapshot: (snapshot: CurationSnapshot) => void;
  readonly onDeleteSnapshot: (snapshotId: string) => void;
  readonly onExportCollectionJson: () => void;
  readonly onImportCollectionJson: (
    rawJson: string,
  ) => Result<CurationCollection, readonly string[]>;
}

export function CurationDrawer({
  isOpen,
  collection,
  exhibits,
  onClose,
  onJumpToExhibit,
  onRestoreSnapshot,
  onDeleteSnapshot,
  onExportCollectionJson,
  onImportCollectionJson,
}: CurationDrawerProps): ReactElement | null {
  const [importText, setImportText] = useState('');
  const [importErrors, setImportErrors] = useState<readonly string[]>([]);

  const findExhibitTitle = (slug: ExhibitSlug): string =>
    exhibits.find((item) => item.slug === slug)?.title ?? slug;

  const handleImportClick = (): void => {
    const result = onImportCollectionJson(importText);
    if (!result.ok) {
      setImportErrors(result.error);
      return;
    }
    setImportErrors([]);
    setImportText('');
  };

  return (
    <Drawer
      isOpen={isOpen}
      title={GALLERY_COPY.curation.drawerTitle}
      subtitle={GALLERY_COPY.curation.drawerSubtitle}
      onClose={onClose}
    >
      <div className="flex flex-col gap-6">
        {/* Bookmarked Exhibits */}
        <section aria-labelledby="curation-bookmarks-heading">
          <h3
            id="curation-bookmarks-heading"
            className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]"
          >
            {GALLERY_COPY.curation.bookmarksHeading} ({collection.bookmarkedSlugs.length})
          </h3>

          {collection.bookmarkedSlugs.length === 0 ? (
            <p className="mt-2 rounded border border-dashed border-[#D7CEBC] p-3 text-xs text-[#5C564D]">
              {GALLERY_COPY.curation.emptyBookmarks}
            </p>
          ) : (
            <ul className="mt-2 flex flex-col gap-2">
              {collection.bookmarkedSlugs.map((slug) => {
                const exhibit = exhibits.find((item) => item.slug === slug);
                if (exhibit === undefined) {
                  return null;
                }
                return (
                  <li
                    key={slug}
                    className="flex items-center justify-between gap-2 rounded-md border border-[#E4DDD0] bg-[#F7F4EE] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#171614]">
                        {exhibit.plateNumber} · {exhibit.title}
                      </p>
                      <p className="truncate text-[11px] text-[#5C564D]">{exhibit.region}</p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        onJumpToExhibit(slug);
                        onClose();
                      }}
                    >
                      Buka
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Saved Studio Snapshots */}
        <section
          aria-labelledby="curation-snapshots-heading"
          className="border-t border-[#E4DDD0] pt-4"
        >
          <h3
            id="curation-snapshots-heading"
            className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]"
          >
            {GALLERY_COPY.curation.snapshotsHeading} ({collection.snapshots.length}/
            {MAX_STUDIO_SNAPSHOTS})
          </h3>

          {collection.snapshots.length === 0 ? (
            <p className="mt-2 rounded border border-dashed border-[#D7CEBC] p-3 text-xs text-[#5C564D]">
              {GALLERY_COPY.curation.emptySnapshots}
            </p>
          ) : (
            <ul className="mt-2 flex flex-col gap-2.5">
              {collection.snapshots.map((snapshot) => (
                <li
                  key={snapshot.id}
                  className="rounded-md border border-[#E4DDD0] bg-[#F7F4EE] p-3"
                >
                  <p className="text-xs font-semibold text-[#171614]">{snapshot.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#4A463F]">
                    {findExhibitTitle(snapshot.exhibitSlug)} · Skala {snapshot.params.density} ·{' '}
                    {snapshot.params.symmetryPreset}° · {LIGHTING_LABEL[snapshot.params.lighting]}
                  </p>
                  <p className="tabular-nums mt-0.5 font-mono text-[10px] text-[#6B6459]">
                    {formatSavedTimestampWib(snapshot.savedAtIso)}
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        onRestoreSnapshot(snapshot);
                        onClose();
                      }}
                    >
                      {GALLERY_COPY.curation.restoreSnapshot}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        onDeleteSnapshot(snapshot.id);
                      }}
                    >
                      {GALLERY_COPY.curation.deleteSnapshot}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Portable JSON Export / Import */}
        <section
          aria-labelledby="curation-portability-heading"
          className="border-t border-[#E4DDD0] pt-4"
        >
          <h3
            id="curation-portability-heading"
            className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]"
          >
            {GALLERY_COPY.curation.importHeading}
          </h3>
          <div className="mt-2 flex flex-col gap-2.5">
            <Button variant="secondary" size="sm" onClick={onExportCollectionJson}>
              {GALLERY_COPY.curation.exportJson}
            </Button>

            <label htmlFor="curation-import-json" className="text-xs font-medium text-[#35312B]">
              Tempel JSON Koleksi Kurasi (Skema v1.0.0)
            </label>
            <textarea
              id="curation-import-json"
              rows={4}
              value={importText}
              placeholder='{"schemaVersion": "1.0.0", "bookmarkedSlugs": [...], "snapshots": [...]}'
              onChange={(event) => {
                setImportText(event.target.value);
                if (importErrors.length > 0) {
                  setImportErrors([]);
                }
              }}
              className="w-full rounded-md border border-[#CFC6B4] bg-white p-2.5 font-mono text-[11px] text-[#171614] placeholder:text-[#787165] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#171614]"
            />

            {importErrors.length > 0 ? (
              <div
                role="alert"
                className="rounded-md border border-[#F3C6BE] bg-[#FDF2F0] p-2.5 text-xs text-[#8A2B22]"
              >
                <p className="font-semibold">Validasi impor gagal:</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 font-mono text-[11px]">
                  {importErrors.slice(0, 4).map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <Button variant="primary" size="sm" onClick={handleImportClick}>
              {GALLERY_COPY.curation.importButton}
            </Button>
          </div>
        </section>
      </div>
    </Drawer>
  );
}
