import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/App';
import type { ExhibitCatalogProvider } from '../../src/domain/ports';
import { OFFLINE_FALLBACK_EXHIBITION } from '../../src/infrastructure/fallbackExhibits';
import { InMemoryCurationRepository } from '../../src/infrastructure/inMemoryCurationRepository';
import { InMemoryUrlExhibitAdapter } from '../../src/infrastructure/urlExhibitAdapter';
import { NoopAudioPlayer } from '../../src/infrastructure/webAudioChimePlayer';

function createCatalogProvider(): ExhibitCatalogProvider {
  return {
    fetchCatalog: () => Promise.resolve({ ok: true, value: OFFLINE_FALLBACK_EXHIBITION }),
  };
}

describe('NusaLoka Gallery & Studio Integration', () => {
  it('switches exhibits, inspects hotspots, tweaks studio presets, saves to curation, and exports W3C tokens', async () => {
    const user = userEvent.setup();
    const urlAdapter = new InMemoryUrlExhibitAdapter();
    const curationRepository = new InMemoryCurationRepository();

    render(
      <App
        dependencies={{
          catalogProvider: createCatalogProvider(),
          curationRepository,
          audioPlayer: new NoopAudioPlayer(),
          urlAdapter,
        }}
      />,
    );

    // Wait for initial Parang exhibit
    expect(await screen.findByRole('heading', { name: 'Parang Rusak Barong' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Suara Galeri: Nonaktif/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    // Switch to Stupa & Geometri Borobudur via exhibit index rail
    await user.click(screen.getByRole('button', { name: /Stupa & Geometri Borobudur/i }));
    expect(
      await screen.findByRole('heading', { name: 'Stupa & Geometri Borobudur' }),
    ).toBeInTheDocument();
    expect(urlAdapter.readSlug()).toBe('borobudur');

    // Click annotation hotspot #3
    await user.click(screen.getByRole('button', { name: /Anotasi 3: Stupa Induk Pusat/i }));
    expect(screen.getByText(/Sumbu pusat mandala menyatukan seluruh simetri/i)).toBeInTheDocument();

    // Bookmark exhibit & tweak studio preset + save snapshot
    await user.click(screen.getByRole('button', { name: /Simpan ke Kurasi/i }));
    await user.click(screen.getByRole('button', { name: /^90°$/i }));
    await user.type(
      screen.getByPlaceholderText(/Beri nama potret studio/i),
      'Mandala Borobudur 90',
    );
    await user.click(screen.getByRole('button', { name: /Simpan ke Koleksi/i }));

    expect(
      await screen.findByText(/Potret "Mandala Borobudur 90" tersimpan di Koleksi Kurasi/i),
    ).toBeInTheDocument();

    // Export W3C Design Tokens JSON
    await user.click(screen.getByRole('button', { name: /Ekspor W3C Design Tokens JSON/i }));
    expect(await screen.findByText(/W3C Design Tokens JSON untuk Stupa/i)).toBeInTheDocument();

    // Open Personal Curation Drawer and verify bookmark + saved snapshot
    await user.click(screen.getByRole('button', { name: /Koleksi Kurasi/i }));
    const drawer = screen.getByRole('dialog');
    expect(within(drawer).getByText('Mandala Borobudur 90')).toBeInTheDocument();
    expect(within(drawer).getByText(/03 · Stupa & Geometri Borobudur/i)).toBeInTheDocument();
  });
});
