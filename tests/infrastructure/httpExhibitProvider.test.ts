import { describe, expect, it, vi } from 'vitest';
import { OFFLINE_FALLBACK_EXHIBITION } from '../../src/infrastructure/fallbackExhibits';
import { HttpExhibitCatalogProvider } from '../../src/infrastructure/httpExhibitProvider';

describe('HttpExhibitCatalogProvider', () => {
  it('loads and validates the 6 curated exhibits against OpenAPI/Zod schema', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response(JSON.stringify(OFFLINE_FALLBACK_EXHIBITION), { status: 200 }),
      );
    const provider = new HttpExhibitCatalogProvider('/api/v1/exhibits.json', fetchMock);
    const result = await provider.fetchCatalog();

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.exhibits).toHaveLength(6);
    }
  });

  it('normalizes 404, 422, and AbortError to RFC 9457 Problem Details', async () => {
    const fetch404 = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 404 }));
    const res404 = await new HttpExhibitCatalogProvider(
      '/api/v1/exhibits.json',
      fetch404,
    ).fetchCatalog();
    expect(res404.ok).toBe(false);
    if (!res404.ok) {
      expect(res404.error.status).toBe(404);
    }

    const fetch422 = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify({ schemaVersion: '0.1.0' }), { status: 200 }));
    const res422 = await new HttpExhibitCatalogProvider(
      '/api/v1/exhibits.json',
      fetch422,
    ).fetchCatalog();
    expect(res422.ok).toBe(false);
    if (!res422.ok) {
      expect(res422.error.status).toBe(422);
    }

    const fetchAbort = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new DOMException('Aborted', 'AbortError'));
    const resAbort = await new HttpExhibitCatalogProvider(
      '/api/v1/exhibits.json',
      fetchAbort,
    ).fetchCatalog();
    expect(resAbort.ok).toBe(false);
    if (!resAbort.ok) {
      expect(resAbort.error.status).toBe(499);
    }
  });
});
