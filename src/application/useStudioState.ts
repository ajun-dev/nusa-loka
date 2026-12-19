import { useCallback, useEffect, useState } from 'react';
import { DENSITY_BOUNDS } from '../domain/constants';
import type {
  Exhibit,
  ExhibitSlug,
  LightingMode,
  StudioParams,
  SymmetryPreset,
} from '../domain/types';

function readReducedMotionPreference(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function buildDefaultParams(exhibit: Exhibit | null): StudioParams {
  if (exhibit === null) {
    return {
      density: 5,
      symmetryPreset: 45,
      lighting: 'museum',
      paletteId: 'parang',
      animateDrift: false,
    };
  }
  return {
    density: exhibit.defaultStudio.density,
    symmetryPreset: exhibit.defaultStudio.symmetryPreset,
    lighting: exhibit.defaultStudio.lighting,
    paletteId: exhibit.defaultStudio.paletteId,
    animateDrift: false,
  };
}

export interface UseStudioStateResult {
  readonly params: StudioParams;
  readonly prefersReducedMotion: boolean;
  readonly setDensity: (density: number) => void;
  readonly setSymmetryPreset: (preset: SymmetryPreset) => void;
  readonly setLighting: (lighting: LightingMode) => void;
  readonly setPaletteId: (paletteId: ExhibitSlug) => void;
  readonly setAnimateDrift: (enabled: boolean) => void;
  readonly applyStudioParams: (nextParams: StudioParams) => void;
  readonly resetToExhibitDefault: () => void;
}

export function useStudioState(activeExhibit: Exhibit | null): UseStudioStateResult {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(
    readReducedMotionPreference,
  );
  const [params, setParams] = useState<StudioParams>(() => buildDefaultParams(activeExhibit));

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent): void => {
      setPrefersReducedMotion(event.matches);
      if (event.matches) {
        setParams((prev) => ({ ...prev, animateDrift: false }));
      }
    };
    query.addEventListener('change', handleChange);
    return () => {
      query.removeEventListener('change', handleChange);
    };
  }, []);

  useEffect(() => {
    if (activeExhibit !== null) {
      setParams(buildDefaultParams(activeExhibit));
    }
  }, [activeExhibit]);

  const setDensity = useCallback((value: number): void => {
    const clamped = Math.max(DENSITY_BOUNDS.min, Math.min(DENSITY_BOUNDS.max, Math.round(value)));
    setParams((prev) => ({ ...prev, density: clamped }));
  }, []);

  const setSymmetryPreset = useCallback((symmetryPreset: SymmetryPreset): void => {
    setParams((prev) => ({ ...prev, symmetryPreset }));
  }, []);

  const setLighting = useCallback((lighting: LightingMode): void => {
    setParams((prev) => ({ ...prev, lighting }));
  }, []);

  const setPaletteId = useCallback((paletteId: ExhibitSlug): void => {
    setParams((prev) => ({ ...prev, paletteId }));
  }, []);

  const setAnimateDrift = useCallback(
    (enabled: boolean): void => {
      setParams((prev) => ({
        ...prev,
        animateDrift: prefersReducedMotion ? false : enabled,
      }));
    },
    [prefersReducedMotion],
  );

  const applyStudioParams = useCallback(
    (nextParams: StudioParams): void => {
      setParams({
        ...nextParams,
        animateDrift: prefersReducedMotion ? false : nextParams.animateDrift,
      });
    },
    [prefersReducedMotion],
  );

  const resetToExhibitDefault = useCallback((): void => {
    setParams(buildDefaultParams(activeExhibit));
  }, [activeExhibit]);

  return {
    params,
    prefersReducedMotion,
    setDensity,
    setSymmetryPreset,
    setLighting,
    setPaletteId,
    setAnimateDrift,
    applyStudioParams,
    resetToExhibitDefault,
  };
}
