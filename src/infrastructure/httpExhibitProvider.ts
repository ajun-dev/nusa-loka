import { EXHIBITS_ENDPOINT } from '../domain/constants';
import type { ExhibitCatalogProvider } from '../domain/ports';
import { exhibitionCatalogSchema, formatZodIssues } from '../domain/schemas';
import type { ExhibitionCatalog, ProblemDetails, Result } from '../domain/types';

const PROBLEM_TYPE_BASE = 'https://nusa-loka-rho.vercel.app/problems';

export function createProblemDetails(params: {
  readonly slug: string;
  readonly title: string;
  readonly status: number;
  readonly detail: string;
  readonly instance?: string;
}): ProblemDetails {
  const base: ProblemDetails = {
    type: `${PROBLEM_TYPE_BASE}/${params.slug}`,
    title: params.title,
    status: params.status,
    detail: params.detail,
  };
  return params.instance !== undefined ? { ...base, instance: params.instance } : base;
}

export function normalizeHttpStatusToProblem(status: number, endpoint: string): ProblemDetails {
  if (status === 404) {
    return createProblemDetails({
      slug: 'catalog-not-found',
      title: 'Katalog Pameran Tidak Ditemukan',
      status: 404,
      detail: `Berkas katalog pameran di ${endpoint} tidak tersedia pada server.`,
      instance: endpoint,
    });
  }
  if (status >= 500) {
    return createProblemDetails({
      slug: 'catalog-server-error',
      title: 'Gangguan Server Katalog Pameran',
      status,
      detail: `Server mengembalikan kode HTTP ${status} ketika memuat arsip pameran.`,
      instance: endpoint,
    });
  }
  return createProblemDetails({
    slug: 'catalog-request-failed',
    title: 'Permintaan Katalog Pameran Gagal',
    status,
    detail: `Permintaan HTTP gagal dengan kode status ${status}.`,
    instance: endpoint,
  });
}

export class HttpExhibitCatalogProvider implements ExhibitCatalogProvider {
  private readonly endpoint: string;
  private readonly fetchImpl: typeof fetch;

  constructor(
    endpoint: string = EXHIBITS_ENDPOINT,
    fetchImpl: typeof fetch = (input, init) => globalThis.fetch(input, init),
  ) {
    this.endpoint = endpoint;
    this.fetchImpl = fetchImpl;
  }

  async fetchCatalog(signal?: AbortSignal): Promise<Result<ExhibitionCatalog, ProblemDetails>> {
    try {
      const requestInit: RequestInit =
        signal !== undefined
          ? { headers: { Accept: 'application/json' }, signal }
          : { headers: { Accept: 'application/json' } };

      const fetchFn = this.fetchImpl;
      const response = await fetchFn(this.endpoint, requestInit);

      if (!response.ok) {
        return {
          ok: false,
          error: normalizeHttpStatusToProblem(response.status, this.endpoint),
        };
      }

      const rawPayload: unknown = await response.json();
      const validation = exhibitionCatalogSchema.safeParse(rawPayload);

      if (!validation.success) {
        const issues = formatZodIssues(validation.error);
        return {
          ok: false,
          error: createProblemDetails({
            slug: 'catalog-validation-failed',
            title: 'Validasi Skema Katalog Pameran Gagal',
            status: 422,
            detail: `Struktur katalog tidak sesuai kontrak OpenAPI 3.1: ${issues.slice(0, 3).join('; ')}`,
            instance: this.endpoint,
          }),
        };
      }

      return { ok: true, value: validation.data };
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return {
          ok: false,
          error: createProblemDetails({
            slug: 'catalog-request-aborted',
            title: 'Pemuatan Katalog Dibatalkan',
            status: 499,
            detail: 'Permintaan katalog pameran dibatalkan sebelum selesai.',
            instance: this.endpoint,
          }),
        };
      }

      return {
        ok: false,
        error: createProblemDetails({
          slug: 'catalog-network-error',
          title: 'Koneksi Katalog Tidak Tersedia',
          status: 503,
          detail:
            'Gagal mengambil katalog pameran; ruang galeri menggunakan arsip cadangan luring.',
          instance: this.endpoint,
        }),
      };
    }
  }
}
