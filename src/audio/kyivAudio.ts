export const RADIO_STATIONS = [
  'Радио выкл',
  '101.5 FM · Kyiv Chill',
  '104.2 FM · Podil Synth',
  '107.8 FM · Ночной Драйв',
] as const;

class KyivAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private windGain: GainNode | null = null;
  private funicularGain: GainNode | null = null;
  private funicularOsc: OscillatorNode | null = null;
  private carGain: GainNode | null = null;
  private carOsc: OscillatorNode | null = null;
  private lastStepTime = 0;

  // Romantic song scheduler state
  private romanceTimer: number | null = null;
  private romanceMaster: GainNode | null = null;
  private romancePlaying = false;

  // Car Radio state
  private radioStationIdx = 0;
  private radioTimer: number | null = null;
  private radioMaster: GainNode | null = null;
  private radioStep = 0;

  // Cinema show audio state
  private cinemaTimer: number | null = null;
  private cinemaMaster: GainNode | null = null;
  private lastSkateTime = 0;

  // Maidan Concert Stage live synth-rock loop
  private concertTimer: number | null = null;
  private concertMaster: GainNode | null = null;
  private concertStep = 0;

  // Separate Music & SFX mix buses + Helicopter rotor synth
  private musicVolume = 0.75;
  private sfxVolume = 0.85;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private heliGain: GainNode | null = null;
  private heliOsc: OscillatorNode | null = null;
  private heliLfo: OscillatorNode | null = null;

  public setVolumes(musicVol: number, sfxVol: number): void {
    this.musicVolume = Math.max(0, Math.min(1, musicVol));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
    if (this.ctx) {
      if (this.musicBus) {
        this.musicBus.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.08);
      }
      if (this.sfxBus) {
        this.sfxBus.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.08);
      }
    }
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled) {
      this.ensureInit();
      if (this.ctx?.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.windGain && this.ctx) {
        this.windGain.gain.setTargetAtTime(0.032, this.ctx.currentTime, 0.25);
      }
    } else if (this.ctx) {
      if (this.windGain) {
        this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
      }
      if (this.funicularGain) {
        this.funicularGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
      }
      if (this.carGain) {
        this.carGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
      }
      if (this.heliGain) {
        this.heliGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
      }
      this.stopCarRadio();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureInit(): void {
    if (this.ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = this.musicVolume;
    this.musicBus.connect(this.ctx.destination);

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = this.sfxVolume;
    this.sfxBus.connect(this.ctx.destination);

    // Gentle winter wind noise bed
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.5;
    }

    const windSource = this.ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.8;

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0;

    windSource.connect(filter);
    filter.connect(this.windGain);
    this.windGain.connect(this.sfxBus);
    windSource.start();

    // Funicular cable/motor hum
    this.funicularOsc = this.ctx.createOscillator();
    this.funicularOsc.type = 'triangle';
    this.funicularOsc.frequency.value = 64;

    const motorFilter = this.ctx.createBiquadFilter();
    motorFilter.type = 'lowpass';
    motorFilter.frequency.value = 180;

    this.funicularGain = this.ctx.createGain();
    this.funicularGain.gain.value = 0;

    this.funicularOsc.connect(motorFilter);
    motorFilter.connect(this.funicularGain);
    this.funicularGain.connect(this.sfxBus);
    this.funicularOsc.start();

    // Car engine idle / acceleration purr
    this.carOsc = this.ctx.createOscillator();
    this.carOsc.type = 'sawtooth';
    this.carOsc.frequency.value = 48;

    const carFilter = this.ctx.createBiquadFilter();
    carFilter.type = 'lowpass';
    carFilter.frequency.value = 160;

    this.carGain = this.ctx.createGain();
    this.carGain.gain.value = 0;

    this.carOsc.connect(carFilter);
    carFilter.connect(this.carGain);
    this.carGain.connect(this.sfxBus);
    this.carOsc.start();

    // Helicopter twin-blade rotor pulse synth
    this.heliOsc = this.ctx.createOscillator();
    this.heliOsc.type = 'sawtooth';
    this.heliOsc.frequency.value = 54;
    const heliFilter = this.ctx.createBiquadFilter();
    heliFilter.type = 'lowpass';
    heliFilter.frequency.value = 210;
    this.heliGain = this.ctx.createGain();
    this.heliGain.gain.value = 0;
    this.heliLfo = this.ctx.createOscillator();
    this.heliLfo.type = 'sine';
    this.heliLfo.frequency.value = 13.5;
    const lfoDepth = this.ctx.createGain();
    lfoDepth.gain.value = 0.028;
    this.heliLfo.connect(lfoDepth);
    lfoDepth.connect(this.heliGain.gain);
    this.heliOsc.connect(heliFilter);
    heliFilter.connect(this.heliGain);
    this.heliGain.connect(this.sfxBus);
    this.heliOsc.start();
    this.heliLfo.start();
  }

  public setCarRadioStation(idx: number): void {
    const cleanIdx = ((idx % RADIO_STATIONS.length) + RADIO_STATIONS.length) % RADIO_STATIONS.length;
    this.radioStationIdx = cleanIdx;
    this.stopRadioTimerOnly();

    if (cleanIdx === 0) {
      if (this.radioMaster && this.ctx) {
        this.radioMaster.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
        this.radioMaster = null;
      }
      return;
    }

    // Auto-enable audio when user explicitly switches on the car radio!
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    if (this.radioMaster) {
      this.radioMaster.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    }

    const master = ctx.createGain();
    master.gain.value = 0.18;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = cleanIdx === 1 ? 2100 : 4200;
    master.connect(lp);
    lp.connect(this.musicBus ?? ctx.destination);
    this.radioMaster = master;
    this.radioStep = 0;

    const playRadioNote = (freq: number, dur: number, vol: number, type: OscillatorType) => {
      if (!this.ctx || this.radioStationIdx !== cleanIdx) return;
      const now = this.ctx.currentTime + 0.02;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    };

    const playDrum = (kick: boolean) => {
      if (!this.ctx || this.radioStationIdx !== cleanIdx) return;
      const now = this.ctx.currentTime + 0.02;
      if (kick) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(115, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 0.15);
      } else {
        const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.05), this.ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 3200;
        const g = this.ctx.createGain();
        g.gain.value = 0.12;
        src.connect(hp);
        hp.connect(g);
        g.connect(master);
        src.start(now);
      }
    };

    const stepMs = cleanIdx === 1 ? 340 : cleanIdx === 2 ? 230 : 195;

    const tickRadio = () => {
      if (this.radioStationIdx !== cleanIdx || !this.ctx) return;
      const s = this.radioStep % 16;

      if (cleanIdx === 1) {
        // 101.5 Kyiv Chill: mellow Rhodes chords + soft lo-fi groove
        const bass = [130.81, 130.81, 110.0, 110.0, 146.83, 146.83, 98.0, 98.0];
        const lead = [392.0, 0, 440.0, 523.25, 493.88, 0, 392.0, 329.63, 349.23, 0, 440.0, 392.0, 329.63, 293.66, 261.63, 0];
        if (s % 4 === 0) playDrum(true);
        if (s % 4 === 2) playDrum(false);
        if (s % 2 === 0) playRadioNote(bass[(s >> 1) % bass.length], 0.5, 0.2, 'triangle');
        if (lead[s] > 0) playRadioNote(lead[s], 0.45, 0.16, 'sine');
      } else if (cleanIdx === 2) {
        // 104.2 Podil Synthwave: driving 80s bassline + arpeggio
        const bass = [82.41, 82.41, 98.0, 98.0, 110.0, 110.0, 73.42, 98.0];
        const arp = [329.63, 392.0, 493.88, 659.25, 493.88, 392.0, 329.63, 293.66];
        if (s % 2 === 0) playDrum(s % 4 === 0);
        playRadioNote(bass[(s >> 1) % bass.length], 0.22, 0.22, 'sawtooth');
        playRadioNote(arp[s % arp.length], 0.2, 0.12, 'triangle');
      } else {
        // 107.8 Ночной Драйв: energetic electro groove
        const bass = [65.41, 65.41, 77.78, 87.31, 98.0, 98.0, 77.78, 65.41];
        const lead = [523.25, 0, 622.25, 523.25, 698.46, 0, 587.33, 466.16];
        playDrum(s % 4 === 0);
        if (s % 4 === 2) playDrum(false);
        playRadioNote(bass[(s >> 1) % bass.length], 0.18, 0.24, 'square');
        if (lead[s % lead.length] > 0) playRadioNote(lead[s % lead.length], 0.24, 0.13, 'sawtooth');
      }

      this.radioStep += 1;
      this.radioTimer = window.setTimeout(tickRadio, stepMs);
    };

    tickRadio();
  }

  private stopRadioTimerOnly(): void {
    if (this.radioTimer !== null) {
      clearTimeout(this.radioTimer);
      this.radioTimer = null;
    }
  }

  public stopCarRadio(): void {
    this.radioStationIdx = 0;
    this.stopRadioTimerOnly();
    if (this.radioMaster && this.ctx) {
      this.radioMaster.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      this.radioMaster = null;
    }
  }

  public playRomanticSong(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.stopRomanticSong();
    this.romancePlaying = true;

    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.value = 0.22;

    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.34;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1800;

    master.connect(this.musicBus ?? ctx.destination);
    master.connect(delay);
    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(this.musicBus ?? ctx.destination);

    this.romanceMaster = master;

    const playTone = (freq: number, startTime: number, dur: number, vol: number, type: OscillatorType = 'sine') => {
      if (!this.romancePlaying) return;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, startTime);

      const overGain = ctx.createGain();
      overGain.gain.setValueAtTime(0.16, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(vol, startTime + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(master);

      osc.start(startTime);
      overtone.start(startTime);
      osc.stop(startTime + dur + 0.05);
      overtone.stop(startTime + dur + 0.05);
    };

    const chords: number[][] = [
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 220.0, 261.63, 349.23],
      [116.54, 174.61, 220.0, 293.66],
      [130.81, 196.0, 220.0, 329.63],
    ];

    const melody: [number, number, number][] = [
      [0, 523.25, 0.9], [1, 587.33, 0.6], [2, 659.25, 1.1], [3, 523.25, 0.7],
      [4, 440.00, 0.9], [5, 523.25, 0.6], [6, 587.33, 1.2], [7, 440.00, 0.7],
      [8, 466.16, 0.9], [9, 523.25, 0.6], [10, 587.33, 1.0], [11, 698.46, 0.9],
      [12, 659.25, 1.1], [13, 587.33, 0.7], [14, 523.25, 1.4], [15, 392.00, 0.8],
    ];

    let step = 0;
    const stepMs = 460;

    const scheduleStep = () => {
      if (!this.romancePlaying || !this.ctx) return;
      const now = this.ctx.currentTime + 0.04;
      const barIdx = Math.floor((step % 16) / 4);
      const beatInBar = step % 4;

      if (beatInBar === 0) {
        const chord = chords[barIdx];
        chord.forEach((f, idx) => {
          playTone(f, now + idx * 0.055, 1.85, 0.14, 'triangle');
        });
      } else if (beatInBar === 2) {
        const chord = chords[barIdx];
        playTone(chord[1], now, 0.9, 0.09, 'sine');
        playTone(chord[3], now + 0.06, 0.9, 0.09, 'sine');
      }

      const mel = melody[step % 16];
      if (mel) {
        playTone(mel[1], now, mel[2], 0.24, 'sine');
      }

      step += 1;
      if (step < 32) {
        this.romanceTimer = window.setTimeout(scheduleStep, stepMs);
      } else {
        this.romanceTimer = window.setTimeout(() => {
          this.stopRomanticSong();
        }, 1600);
      }
    };

    scheduleStep();
  }

  public stopRomanticSong(): void {
    this.romancePlaying = false;
    if (this.romanceTimer !== null) {
      clearTimeout(this.romanceTimer);
      this.romanceTimer = null;
    }
    if (this.romanceMaster && this.ctx) {
      this.romanceMaster.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
      this.romanceMaster = null;
    }
  }

  public updateFunicularHum(speedFactor: number, isRiding: boolean): void {
    if (!this.enabled || !this.ctx || !this.funicularGain || !this.funicularOsc) return;
    const targetVol = speedFactor > 0.02 ? (isRiding ? 0.065 : 0.02) * speedFactor : 0;
    this.funicularGain.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.15);
    this.funicularOsc.frequency.setTargetAtTime(58 + speedFactor * 36, this.ctx.currentTime, 0.15);
  }

  public updateCarEngine(isDriving: boolean, speedAbs: number): void {
    if (!this.enabled || !this.ctx || !this.carGain || !this.carOsc) return;
    if (!isDriving) {
      this.carGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
      return;
    }
    const norm = Math.min(1, speedAbs / 18);
    this.carGain.gain.setTargetAtTime(0.028 + norm * 0.032, this.ctx.currentTime, 0.1);
    this.carOsc.frequency.setTargetAtTime(44 + norm * 78, this.ctx.currentTime, 0.08);
  }

  public playFootstep(sprinting: boolean): void {
    if (!this.enabled || !this.ctx) return;
    const now = performance.now();
    const interval = sprinting ? 290 : 440;
    if (now - this.lastStepTime < interval) return;
    this.lastStepTime = now;

    const dur = 0.09;
    const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const env = Math.pow(1 - i / ch.length, 1.8);
      ch[i] = (Math.random() * 2 - 1) * env * 0.6;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1350 + Math.random() * 450;
    bp.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.09;

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
  }

  public playFunicularBell(): void {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.45);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  public playPurchaseSound(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.09, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.3);
    });
  }

  public playMetroRideSound(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Station door chime ("Обережно, двері зачиняються!")
    [440, 554.37, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.08, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.48);
    });

    // 10-second electric metro motor acceleration, cruise & deceleration
    const motor = ctx.createOscillator();
    const mGain = ctx.createGain();
    motor.type = 'triangle';
    motor.frequency.setValueAtTime(46, now + 0.5);
    motor.frequency.exponentialRampToValueAtTime(132, now + 2.8);
    motor.frequency.setValueAtTime(132, now + 7.5);
    motor.frequency.exponentialRampToValueAtTime(48, now + 9.8);
    mGain.gain.setValueAtTime(0.001, now + 0.4);
    mGain.gain.linearRampToValueAtTime(0.075, now + 1.5);
    mGain.gain.setValueAtTime(0.075, now + 7.6);
    mGain.gain.exponentialRampToValueAtTime(0.001, now + 9.9);
    motor.connect(mGain);
    mGain.connect(ctx.destination);
    motor.start(now + 0.4);
    motor.stop(now + 10.0);

    // Rhythmic rail joint clack-clack ("тук-тук ... тук-тук") across 10s ride
    for (let t = 1.2; t <= 8.8; t += 0.85) {
      [0, 0.16].forEach((offset) => {
        const clackOsc = ctx.createOscillator();
        const clackGain = ctx.createGain();
        clackOsc.type = 'sine';
        clackOsc.frequency.setValueAtTime(92, now + t + offset);
        clackOsc.frequency.exponentialRampToValueAtTime(38, now + t + offset + 0.06);
        clackGain.gain.setValueAtTime(0.065, now + t + offset);
        clackGain.gain.exponentialRampToValueAtTime(0.001, now + t + offset + 0.07);
        clackOsc.connect(clackGain);
        clackGain.connect(ctx.destination);
        clackOsc.start(now + t + offset);
        clackOsc.stop(now + t + offset + 0.08);
      });
    }
  }

  public playElevatorChime(arrived = false): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    const notes = arrived ? [783.99, 1046.5] : [587.33, 783.99];
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.075, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.48);
    });
  }

  public playConsumeSound(kind: 'food' | 'drink'): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (kind === 'drink') {
      // Warm sipping sound (filtered breath + gentle gulp tones)
      [0.35, 1.15, 1.95].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now + offset);
        osc.frequency.exponentialRampToValueAtTime(520, now + offset + 0.14);
        gain.gain.setValueAtTime(0.055, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.2);
      });
    } else {
      // Crisp pastry bite crunch bursts
      [0.35, 1.1, 1.85].forEach((offset) => {
        const dur = 0.08;
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < ch.length; i++) {
          ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 1.7);
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1900;
        const g = ctx.createGain();
        g.gain.value = 0.11;
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(now + offset);
      });
    }
  }

  public playHeadlightClick(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(680, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playPunchSound(landed: boolean): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    const dur = landed ? 0.14 : 0.09;
    const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 2.2);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = landed ? 420 : 900;

    const gain = this.ctx.createGain();
    gain.gain.value = landed ? 0.24 : 0.1;

    src.connect(lp);
    lp.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);

    if (landed) {
      const thump = this.ctx.createOscillator();
      const tGain = this.ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(145, now);
      thump.frequency.exponentialRampToValueAtTime(48, now + 0.12);
      tGain.gain.setValueAtTime(0.22, now);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      thump.connect(tGain);
      tGain.connect(this.ctx.destination);
      thump.start(now);
      thump.stop(now + 0.14);
    }
  }

  public playIceSkateGlide(): void {
    if (!this.enabled || !this.ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastSkateTime < 460) return;
    this.lastSkateTime = nowMs;

    const dur = 0.24;
    const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const env = Math.sin((i / ch.length) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.45;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2600 + Math.random() * 700;
    hp.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.085;

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
  }

  public playCinemaShow(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.stopCinemaShow();

    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.value = 0.2;
    master.connect(ctx.destination);
    this.cinemaMaster = master;

    const theme = [392.0, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0];
    const chords = [196.0, 220.0, 174.61, 130.81];
    let step = 0;

    const tick = () => {
      if (!this.ctx || !this.cinemaMaster) return;
      const now = this.ctx.currentTime + 0.02;
      const note = theme[step % theme.length];
      const pad = chords[Math.floor(step / 2) % chords.length];

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.68);

      if (step % 2 === 0) {
        const pOsc = this.ctx.createOscillator();
        const pg = this.ctx.createGain();
        pOsc.type = 'triangle';
        pOsc.frequency.setValueAtTime(pad, now);
        pg.gain.setValueAtTime(0.001, now);
        pg.gain.linearRampToValueAtTime(0.12, now + 0.08);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
        pOsc.connect(pg);
        pg.connect(master);
        pOsc.start(now);
        pOsc.stop(now + 1.2);
      }

      step += 1;
      if (step < 14) {
        this.cinemaTimer = window.setTimeout(tick, 550);
      } else {
        this.cinemaTimer = null;
      }
    };
    tick();
  }

  public stopCinemaShow(): void {
    if (this.cinemaTimer !== null) {
      clearTimeout(this.cinemaTimer);
      this.cinemaTimer = null;
    }
    if (this.cinemaMaster && this.ctx) {
      this.cinemaMaster.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      this.cinemaMaster = null;
    }
  }

  public playFishingCast(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    // Soft line whoosh + water plop
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.34);
    g.gain.setValueAtTime(0.001, now + 0.1);
    g.gain.linearRampToValueAtTime(0.09, now + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + 0.1);
    osc.stop(now + 0.4);
  }

  public playFishingCatch(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      g.gain.setValueAtTime(0.08, now + i * 0.065);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.3);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.32);
    });
  }

  public playBikeBell(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [0, 0.13].forEach((offset) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1960, now + offset);
      g.gain.setValueAtTime(0.09, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.25);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.27);
    });
  }

  public playCampfireWarmth(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 0.45;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const crackle = Math.random() > 0.985 ? 1 : 0.15;
      ch[i] = (Math.random() * 2 - 1) * crackle * Math.sin((i / ch.length) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1600;
    const g = ctx.createGain();
    g.gain.value = 0.14;
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  public playSnowSlideWhoosh(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.75);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  public playSnowballThrow(hit: boolean): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = hit ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(hit ? 880 : 320, now);
    osc.frequency.exponentialRampToValueAtTime(hit ? 1320 : 140, now + 0.16);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playRaceBeep(finish = false): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = finish ? [523.25, 659.25, 783.99, 1046.5] : [698.46, 880];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.08);
      g.gain.setValueAtTime(0.09, now + idx * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.27);
    });
  }

  public playFireworkSound(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    // Ascending whistle
    const whistle = ctx.createOscillator();
    const wGain = ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(620, now);
    whistle.frequency.exponentialRampToValueAtTime(1650, now + 0.85);
    wGain.gain.setValueAtTime(0.06, now);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    whistle.connect(wGain);
    wGain.connect(ctx.destination);
    whistle.start(now);
    whistle.stop(now + 0.92);

    // Burst boom + crackle at t + 0.95s
    const boomTime = now + 0.95;
    const boom = ctx.createOscillator();
    const bGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(135, boomTime);
    boom.frequency.exponentialRampToValueAtTime(34, boomTime + 0.35);
    bGain.gain.setValueAtTime(0.24, boomTime);
    bGain.gain.exponentialRampToValueAtTime(0.001, boomTime + 0.42);
    boom.connect(bGain);
    bGain.connect(ctx.destination);
    boom.start(boomTime);
    boom.stop(boomTime + 0.45);

    const dur = 0.6;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = (Math.random() > 0.9 ? 1 : 0.22) * (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 1.5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;
    const cGain = ctx.createGain();
    cGain.gain.value = 0.14;
    src.connect(hp);
    hp.connect(cGain);
    cGain.connect(ctx.destination);
    src.start(boomTime + 0.04);
  }

  public playShipHorn(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [146.83, 185.0].forEach((freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.12);
      g.gain.setValueAtTime(0.09, now + 0.85);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
      osc.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.38);
    });
  }

  public playTramBell(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [0, 0.16].forEach((off) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1180, now + off);
      g.gain.setValueAtTime(0.09, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.3);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + off);
      osc.stop(now + off + 0.32);
    });
  }

  public playCameraShutter(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 0.08;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const burst = i < ch.length * 0.25 || i > ch.length * 0.6 ? 1 : 0.1;
      ch[i] = (Math.random() * 2 - 1) * burst;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = 0.18;
    src.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  public playMemorialBell(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [220.0, 440.0, 523.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(i === 0 ? 0.14 : 0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.65);
    });
  }

  public playSnowmanPat(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playDeliveryComplete(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      g.gain.setValueAtTime(0.09, now + i * 0.075);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.35);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.38);
    });
  }

  public playStarShowChime(): void {
    this.ensureInit();
    if (!this.enabled || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      g.gain.setValueAtTime(0.065, now + i * 0.14);
      g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 0.9);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.95);
    });
  }

  public startConcertMusic(): void {
    this.stopConcertMusic();
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.4);
    master.connect(this.musicBus ?? ctx.destination);
    this.concertMaster = master;
    this.concertStep = 0;

    const bassPattern = [110, 110, 146.83, 164.81, 130.81, 130.81, 164.81, 196.0];
    const leadPattern = [440, 523.25, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25];

    const playStep = () => {
      if (!this.ctx || !this.concertMaster) return;
      const now = this.ctx.currentTime;
      const idx = this.concertStep % bassPattern.length;
      const bOsc = this.ctx.createOscillator();
      const bG = this.ctx.createGain();
      bOsc.type = 'sawtooth';
      bOsc.frequency.setValueAtTime(bassPattern[idx], now);
      bG.gain.setValueAtTime(0.16, now);
      bG.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      bOsc.connect(bG);
      bG.connect(this.concertMaster);
      bOsc.start(now);
      bOsc.stop(now + 0.25);

      const lOsc = this.ctx.createOscillator();
      const lG = this.ctx.createGain();
      lOsc.type = 'triangle';
      lOsc.frequency.setValueAtTime(leadPattern[idx], now);
      lG.gain.setValueAtTime(0.14, now);
      lG.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      lOsc.connect(lG);
      lG.connect(this.concertMaster);
      lOsc.start(now);
      lOsc.stop(now + 0.28);

      this.concertStep++;
    };

    playStep();
    this.concertTimer = window.setInterval(playStep, 280);
  }

  public stopConcertMusic(): void {
    if (this.concertTimer !== null) {
      window.clearInterval(this.concertTimer);
      this.concertTimer = null;
    }
    if (this.concertMaster && this.ctx) {
      const m = this.concertMaster;
      m.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.1);
      window.setTimeout(() => {
        try { m.disconnect(); } catch { /* ignore */ }
      }, 300);
      this.concertMaster = null;
    }
  }

  public playHuskyBark(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [0, 0.19].forEach((offset) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, now + offset);
      osc.frequency.exponentialRampToValueAtTime(520, now + offset + 0.05);
      osc.frequency.exponentialRampToValueAtTime(210, now + offset + 0.14);
      g.gain.setValueAtTime(0.09, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    });
  }

  public playHockeySlapshot(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.11);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playSkiWhoosh(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.9);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.12, now + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.98);
  }

  public playDartPop(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.08);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playFountainSwitch(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      g.gain.setValueAtTime(0.08, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.35);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.38);
    });
  }

  public playChestOpen(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.085);
      g.gain.setValueAtTime(0.1, now + i * 0.085);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.085 + 0.45);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.085);
      osc.stop(now + i * 0.085 + 0.48);
    });
  }

  public updateHelicopterRotor(active: boolean, speedAbs = 0): void {
    if (!this.enabled || !this.ctx || !this.heliGain || !this.heliOsc || !this.heliLfo) return;
    if (!active) {
      this.heliGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.14);
      return;
    }
    const norm = Math.min(1, speedAbs / 28);
    this.heliGain.gain.setTargetAtTime(0.055 + norm * 0.035, this.ctx.currentTime, 0.1);
    this.heliOsc.frequency.setTargetAtTime(48 + norm * 24, this.ctx.currentTime, 0.1);
    this.heliLfo.frequency.setTargetAtTime(12 + norm * 5, this.ctx.currentTime, 0.1);
  }

  public speakMetroAnnouncement(stationLabel: string): void {
    if (!this.enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(
        `Обережно, двері зачиняються. Наступна станція — ${stationLabel}`,
      );
      utter.lang = 'uk-UA';
      utter.rate = 0.98;
      utter.volume = Math.min(1, this.sfxVolume);
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore if speech synthesis unavailable
    }
  }

  public playAirplaneChime(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [659.25, 523.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.22);
      g.gain.setValueAtTime(0.09, now + i * 0.22);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.22 + 0.55);
      osc.connect(g);
      g.connect(this.sfxBus ?? ctx.destination);
      osc.start(now + i * 0.22);
      osc.stop(now + i * 0.22 + 0.58);
    });
  }

  public playTelescopeClick(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.08);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(this.sfxBus ?? ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playSkiCarve(): void {
    if (!this.enabled || !this.ctx) return;
    const now = performance.now();
    if (now - this.lastSkateTime < 220) return;
    this.lastSkateTime = now;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160 + Math.random() * 80, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.14);
    g.gain.setValueAtTime(0.032, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(this.sfxBus ?? ctx.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  public playZiplineWhoosh(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(760, t + 0.65);
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
    osc.connect(g);
    g.connect(this.sfxBus ?? ctx.destination);
    osc.start(t);
    osc.stop(t + 0.74);
  }

  public speakDateLine(speaker: string, text: string): void {
    if (!this.enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ru-RU';
      utter.rate = speaker === 'Настя' ? 1.02 : 0.94;
      utter.pitch = speaker === 'Настя' ? 1.18 : 0.9;
      utter.volume = Math.min(1, this.sfxVolume * 0.95);
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore if speech synthesis unavailable
    }
  }

  public playBowlingStrike(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [220, 390, 580, 740].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + idx * 0.045 + 0.22);
      g.gain.setValueAtTime(idx === 0 ? 0.11 : 0.075, now + idx * 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.24);
      osc.connect(g);
      g.connect(this.sfxBus ?? ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.26);
    });
  }

  public playArcadeWin(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      g.gain.setValueAtTime(0.055, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.16);
      osc.connect(g);
      g.connect(this.sfxBus ?? ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.18);
    });
  }

  public playKaraokeChime(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      g.gain.setValueAtTime(0.08, now + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.42);
      osc.connect(g);
      g.connect(this.sfxBus ?? ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.45);
    });
  }

  public playBilliardClack(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.055);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(this.sfxBus ?? ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playBalloonBurner(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.48);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    osc.connect(g);
    g.connect(this.sfxBus ?? ctx.destination);
    osc.start(now);
    osc.stop(now + 0.55);
  }

  public playIntercityHorn(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [293.66, 369.99].forEach((freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.05, now);
      g.gain.setValueAtTime(0.05, now + 0.42);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
      osc.connect(g);
      g.connect(this.sfxBus ?? ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);
    });
  }

  public playKickSound(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(g);
    g.connect(this.sfxBus ?? ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playDogBark(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [0, 0.2].forEach((off, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(i === 0 ? 480 : 540, now + off);
      osc.frequency.exponentialRampToValueAtTime(220, now + off + 0.12);
      g.gain.setValueAtTime(0.06, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.14);
      osc.connect(g);
      g.connect(this.sfxBus ?? ctx.destination);
      osc.start(now + off);
      osc.stop(now + off + 0.15);
    });
  }

  public playGiftChime(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      g.gain.setValueAtTime(0.09, now + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.42);
      osc.connect(g);
      g.connect(this.sfxBus ?? ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.45);
    });
  }

  public playSmsChime(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      g.gain.setValueAtTime(0.065, now + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.25);
      osc.connect(g);
      g.connect(this.sfxBus ?? ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.28);
    });
  }

  public dispose(): void {
    this.stopRomanticSong();
    this.stopCarRadio();
    this.stopCinemaShow();
    this.stopConcertMusic();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const kyivAudio = new KyivAudioEngine();
