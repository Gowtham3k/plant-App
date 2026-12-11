/**
 * Lightweight Web Audio API garden breeze & gentle harmonic birdsong synthesizer.
 * Zero external audio assets needed; strictly user-initiated.
 */
class GardenSoundscape {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.chimeTimer = null;
    this.running = false;
  }

  start() {
    if (this.running || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(0.06, this.ctx.currentTime + 1.2);
    this.masterGain.connect(this.ctx.destination);

    // Soft filtered white-noise wind breeze
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 1.6;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    noise.connect(filter);
    filter.connect(this.masterGain);
    noise.start();
    this.noiseSource = noise;

    // Occasional distant harmonic birdsong notes
    const playChime = () => {
      if (!this.running || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const freqs = [1320, 1568, 1760, 1975];
      const f = freqs[Math.floor(Math.random() * freqs.length)];
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, now + 0.14);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.022, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    };

    this.chimeTimer = setInterval(playChime, 4200);
    this.running = true;
  }

  stop() {
    this.running = false;
    if (this.chimeTimer) {
      clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    try {
      this.noiseSource?.stop();
      this.ctx?.close();
    } catch {
      // ignore close error
    }
    this.ctx = null;
    this.noiseSource = null;
  }
}

export const gardenAudio = new GardenSoundscape();
