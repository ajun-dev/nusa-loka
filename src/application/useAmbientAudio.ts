import { useCallback, useEffect, useState } from 'react';
import type { AmbientAudioPlayer } from '../domain/ports';

export interface UseAmbientAudioResult {
  readonly isAudioEnabled: boolean;
  readonly toggleAudio: () => void;
  readonly playForExhibitIndex: (index: number) => void;
}

export function useAmbientAudio(player: AmbientAudioPlayer): UseAmbientAudioResult {
  // Strictly OFF by default per W3C WCAG 1.4.2 (Audio Control).
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);

  useEffect(() => {
    return () => {
      player.dispose();
    };
  }, [player]);

  const toggleAudio = useCallback((): void => {
    setIsAudioEnabled((prev) => {
      const next = !prev;
      if (next) {
        player.playExhibitChime(0);
      }
      return next;
    });
  }, [player]);

  const playForExhibitIndex = useCallback(
    (index: number): void => {
      if (isAudioEnabled) {
        player.playExhibitChime(index);
      }
    },
    [isAudioEnabled, player],
  );

  return {
    isAudioEnabled,
    toggleAudio,
    playForExhibitIndex,
  };
}
