import { Haptics, ImpactStyle } from '@capacitor/haptics';

export type SoundKind = 'drop' | 'spark' | 'explosion' | 'crystal' | 'flame' | 'bubbles' | 'mission';

class SoundAndHaptics {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public triggerHaptic(style: 'light' | 'medium' | 'heavy'): void {
    try {
      const map = {
        light: ImpactStyle.Light,
        medium: ImpactStyle.Medium,
        heavy: ImpactStyle.Heavy
      };
      Haptics.impact({ style: map[style] }).catch(() => {});
    } catch {
      // Non-mobile desktop browser fallback (no-op)
    }
  }

  public play(kind: SoundKind): void {
    if (kind === 'explosion') this.triggerHaptic('heavy');
    else if (kind === 'spark' || kind === 'crystal') this.triggerHaptic('medium');
    else if (kind === 'drop') this.triggerHaptic('light');

    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === 'drop') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (kind === 'spark') {
      const size = Math.floor(ctx.sampleRate * 0.22);
      const buf = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (size * 0.35));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(2400, now);
      flt.Q.value = 1.8;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      src.connect(flt).connect(gain).connect(ctx.destination);
      src.start(now);
    } else if (kind === 'explosion') {
      const osc = ctx.createOscillator();
      const g1 = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.42);
      g1.gain.setValueAtTime(0.26, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.connect(g1).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.44);

      const size = Math.floor(ctx.sampleRate * 0.36);
      const buf = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (size * 0.28));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(920, now);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.16, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      src.connect(flt).connect(g2).connect(ctx.destination);
      src.start(now);
    } else if (kind === 'crystal' || kind === 'mission') {
      const freqs = kind === 'mission' ? [523, 659, 784, 1047] : [660, 880, 1320];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
        gain.gain.setValueAtTime(0.075, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.38);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.4);
      });
    } else if (kind === 'bubbles') {
      [420, 560, 710, 620].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t0 = now + idx * 0.05;
        osc.frequency.setValueAtTime(f, t0);
        osc.frequency.exponentialRampToValueAtTime(f * 1.45, t0 + 0.06);
        gain.gain.setValueAtTime(0.06, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.08);
      });
    } else {
      const size = Math.floor(ctx.sampleRate * 0.28);
      const buf = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / size);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(560, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      src.connect(flt).connect(gain).connect(ctx.destination);
      src.start(now);
    }
  }
}

export const soundFx = new SoundAndHaptics();
