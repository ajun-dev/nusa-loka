import type { AmbientAudioPlayer } from '../domain/ports';

/** Slendro-inspired pentatonic frequencies (Hz) for subtle museum gallery harmonic resonance. */
const SLENDRO_FREQUENCIES_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25] as const;

export class WebAudioChimePlayer implements AmbientAudioPlayer {
  private audioContext: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || typeof window.AudioContext === 'undefined') {
      return null;
    }
    this.audioContext ??= new window.AudioContext();
    if (this.audioContext.state === 'suspended') {
      void this.audioContext.resume();
    }
    return this.audioContext;
  }

  playExhibitChime(exhibitIndex: number): void {
    try {
      const ctx = this.ensureContext();
      if (ctx === null) {
        return;
      }

      const now = ctx.currentTime;
      const baseFreq =
        SLENDRO_FREQUENCIES_HZ[Math.abs(exhibitIndex) % SLENDRO_FREQUENCIES_HZ.length] ?? 293.66;

      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(baseFreq * 1.5, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

      osc.connect(gain);
      overtone.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 1.0);
      overtone.stop(now + 1.0);
    } catch {
      // Gracefully degrade when Web Audio API is unavailable or blocked.
    }
  }

  dispose(): void {
    if (this.audioContext !== null) {
      void this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export class NoopAudioPlayer implements AmbientAudioPlayer {
  playExhibitChime(): void {
    // No-op double for headless tests and muted environments.
  }

  dispose(): void {
    // No-op.
  }
}
