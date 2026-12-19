export class KyivAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private bellTimer = 4.0;
  private chordTimer = 2.0;
  private metroTimer = 3.0;
  private jetTimer = 6.0;
  private unlocked = false;

  unlock(): void {
    if (this.unlocked) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.25;
      this.masterGain.connect(this.ctx.destination);

      // Soft gentle winter wind bed (filtered white noise)
      const bufSize = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 280;
      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0.04;
      src.connect(filter);
      filter.connect(this.windGain);
      this.windGain.connect(this.masterGain);
      src.start();
      this.unlocked = true;
    } catch {
      // Ignore blocked audio contexts
    }
  }

  private playTone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine'): void {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  playFireworkPop(): void {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.25);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  update(dt: number, x: number, z: number, enabled: boolean): void {
    if (!this.ctx || !this.masterGain) return;
    if (!enabled) {
      this.masterGain.gain.value = 0;
      return;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    this.masterGain.gain.value = 0.22;

    // Church bells near St. Nicholas, Lavra, St. Michael, St. Andrew, Sofia, Kirillivska
    const nearChurch =
      Math.hypot(x + 86, z + 454) < 55 ||
      Math.hypot(x - 62, z + 304) < 50 ||
      Math.hypot(x + 94, z - 4) < 42 ||
      Math.hypot(x + 282, z - 374) < 48;
    if (nearChurch) {
      this.bellTimer -= dt;
      if (this.bellTimer <= 0) {
        this.playTone(392, 2.8, 0.08, 'sine');
        this.playTone(784, 1.9, 0.035, 'triangle');
        this.bellTimer = 4.5 + Math.random() * 2.5;
      }
    }

    // Warm opera chord shimmer inside National Opera
    const insideOpera = x >= -144 && x <= -96 && z >= -260 && z <= -228;
    if (insideOpera) {
      this.chordTimer -= dt;
      if (this.chordTimer <= 0) {
        this.playTone(261.6, 2.6, 0.05, 'triangle');
        this.playTone(329.6, 2.4, 0.04, 'sine');
        this.playTone(392.0, 2.5, 0.035, 'sine');
        this.chordTimer = 3.2;
      }
    }

    // Subtle metro rumble near tracks/stations
    const nearMetro = Math.hypot(x - 47, z - 34) < 35 || Math.hypot(x + 62, z + 242) < 30 || Math.hypot(x + 18, z + 540) < 30;
    if (nearMetro) {
      this.metroTimer -= dt;
      if (this.metroTimer <= 0) {
        this.playTone(68, 1.8, 0.06, 'sawtooth');
        this.metroTimer = 5.0;
      }
    }

    // Distant aircraft whoosh near Zhuliany / Boryspil
    const nearAirport = Math.hypot(x + 330, z + 270) < 90 || Math.hypot(x - 340, z - 186) < 90;
    if (nearAirport) {
      this.jetTimer -= dt;
      if (this.jetTimer <= 0) {
        this.playTone(110, 3.0, 0.045, 'sawtooth');
        this.jetTimer = 7.5;
      }
    }
  }

  dispose(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
