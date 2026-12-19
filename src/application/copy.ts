import type { LightingMode, PigmentRole } from '../domain/types';

export const LIGHTING_LABEL: Readonly<Record<LightingMode, string>> = {
  daylight: 'Cahaya Pagi',
  museum: 'Lampu Museum Hangat',
  twilight: 'Senja Teduh',
};

export const PIGMENT_ROLE_LABEL: Readonly<Record<PigmentRole, string>> = {
  primary: 'Pigmen Utama',
  background: 'Dasar Kertas / Kain',
  accent: 'Aksen Ornamen',
  ink: 'Tinta Kontur',
};

const CONTRAST_FORMATTER_ID = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
});

const DATE_FORMATTER_ID = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
  hour12: false,
});

export function formatContrastRatioId(ratio: number): string {
  return `${CONTRAST_FORMATTER_ID.format(ratio)}:1`;
}

export function formatSavedTimestampWib(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return `${DATE_FORMATTER_ID.format(parsed)} WIB`;
}

export const GALLERY_COPY = {
  brandName: 'NusaLoka',
  brandSubtitle: 'Pameran Digital & Atelier Motif Nusantara',
  skipToExhibit: 'Lewati ke ruang pameran karya',
  nav: {
    previousExhibit: 'Karya Sebelumnya',
    nextExhibit: 'Karya Berikutnya',
    audioOff: 'Suara Galeri: Nonaktif',
    audioOn: 'Suara Galeri: Aktif',
    curationPass: 'Koleksi Kurasi',
  },
  inspector: {
    zoomLabel: 'Perbesaran Karya',
    hotspotHint: 'Pilih titik penanda pada karya untuk membaca catatan kuratorial.',
    bookmarkAdd: 'Simpan ke Kurasi',
    bookmarkSaved: 'Tersimpan di Kurasi',
    pigmentHeading: 'Palet Pigmen Alami & Audit Kontras WCAG 2.2',
  },
  studio: {
    heading: 'Studio Motif & Palet Generatif HD',
    subtitle:
      'Sesuaikan kepadatan pola, simetri, pencahayaan galeri, dan pigmen alami secara langsung pada 60 FPS, lalu unduh sebagai wallpaper 1920×1080 PNG atau token desain W3C.',
    densityLabel: 'Skala & Kerapatan Pola',
    symmetryLabel: 'Ritme Simetri / Rotasi',
    lightingLabel: 'Pencahayaan Galeri',
    paletteLabel: 'Palet Pigmen Alami',
    motionLabel: 'Animasi Halus',
    motionReducedNotice: 'Dinonaktifkan otomatis mengikuti preferensi gerakan sistem Anda.',
    saveSnapshot: 'Simpan ke Koleksi',
    resetStudio: 'Setel Ulang Baku',
    downloadPng: 'Unduh Wallpaper PNG HD (1920×1080)',
    copyCss: 'Salin CSS Variables',
    exportW3c: 'Ekspor W3C Design Tokens JSON',
  },
  curation: {
    drawerTitle: 'Tiket & Koleksi Kurasi Pribadi',
    drawerSubtitle:
      'Simpan karya favorit dan hingga 12 potret parameter Studio secara ringan di peramban.',
    bookmarksHeading: 'Karya Favorit',
    snapshotsHeading: 'Potret Studio Tersimpan',
    emptyBookmarks: 'Belum ada karya yang ditandai favorit.',
    emptySnapshots:
      'Belum ada potret studio tersimpan. Gunakan tombol "Simpan ke Koleksi" di Studio.',
    restoreSnapshot: 'Muat ke Studio',
    deleteSnapshot: 'Hapus',
    exportJson: 'Ekspor Koleksi JSON',
    importHeading: 'Impor Koleksi Kurasi (JSON)',
    importButton: 'Validasi & Impor JSON',
  },
  errorBoundary: {
    title: 'Ruang Galeri Mengalami Gangguan',
    description:
      'Terjadi kesalahan saat merender pameran. Muat ulang halaman untuk memulihkan tampilan tanpa menghapus koleksi kurasi lokal Anda.',
    retryButton: 'Pulihkan Ruang Galeri',
  },
} as const;
