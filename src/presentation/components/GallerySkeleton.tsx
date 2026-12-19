import type { ReactElement } from 'react';

export function GallerySkeleton(): ReactElement {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat ruang pameran digital NusaLoka"
      className="min-h-screen bg-[#F7F4EE]"
    >
      <div className="border-b border-[#DDD6C7] bg-[#FDFBF7] px-6 py-4">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between">
          <div className="h-9 w-56 animate-pulse rounded bg-[#E4DDD0]" />
          <div className="flex gap-2">
            <div className="h-8 w-36 animate-pulse rounded bg-[#E4DDD0]" />
            <div className="h-8 w-28 animate-pulse rounded bg-[#E4DDD0]" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1380px] px-6 py-6">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <div className="aspect-[16/10] animate-pulse rounded-lg border border-[#DDD6C7] bg-[#EFEAE0]" />
          <div className="h-[460px] animate-pulse rounded-lg border border-[#DDD6C7] bg-[#FDFBF7]" />
        </div>
      </div>
    </div>
  );
}
