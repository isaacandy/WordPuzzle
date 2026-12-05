// Procedural Web Audio API feedback synthesizer for tactile tile & card interactions

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
    delaySec = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playTileTap() {
    this.playTone(480, 0.035, 'triangle', 0.055, 0, 420);
  }

  playBackspace() {
    this.playTone(300, 0.035, 'triangle', 0.045, 0, 230);
  }

  playCardSelect() {
    this.playTone(540, 0.04, 'sine', 0.04, 0, 620);
  }

  playError() {
    this.playTone(170, 0.075, 'triangle', 0.07, 0, 130);
    this.playTone(145, 0.09, 'triangle', 0.06, 0.07, 110);
  }

  playTileFlip(index: number, status: 'exact' | 'present' | 'absent') {
    const delay = index * 0.055;
    if (status === 'exact') {
      this.playTone(587.33 + index * 45, 0.09, 'sine', 0.065, delay);
    } else if (status === 'present') {
      this.playTone(440 + index * 20, 0.075, 'triangle', 0.05, delay);
    } else {
      this.playTone(260, 0.06, 'sine', 0.035, delay, 220);
    }
  }

  playBridgeSolved() {
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((n, idx) => {
      this.playTone(n, 0.16, 'sine', 0.07, 0.22 + idx * 0.065);
    });
  }

  playHint(tier: 1 | 2 | 3) {
    if (tier === 1) {
      this.playTone(587.33, 0.12, 'sine', 0.055, 0, 659.25);
    } else if (tier === 2) {
      this.playTone(659.25, 0.12, 'sine', 0.06, 0);
      this.playTone(783.99, 0.14, 'sine', 0.06, 0.07);
    } else {
      this.playTone(659.25, 0.1, 'sine', 0.06, 0);
      this.playTone(783.99, 0.1, 'sine', 0.06, 0.06);
      this.playTone(987.77, 0.16, 'sine', 0.065, 0.12);
    }
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'sine', 0.075, 0.24 + idx * 0.075);
    });
  }

  playDefeat() {
    const notes = [349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.06, 0.18 + idx * 0.11);
    });
  }
}

export const soundEngine = new SoundEngine();
