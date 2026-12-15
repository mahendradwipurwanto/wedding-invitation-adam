/**
 * Background music controller (browser only).
 * Plays the MP3 in /public/audio/ost-background.mp3 (see wedding.music) when present; otherwise falls back
 * to an original music-box lullaby synthesised with the Web Audio API.
 */

type Synth = { play(): void; pause(): void };

function createSynth(): Synth | null {
  const AC: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // Echo "reverb"
  const delay = ctx.createDelay(1.5);
  delay.delayTime.value = 0.36;
  const fb = ctx.createGain(); fb.gain.value = 0.32;
  const wet = ctx.createGain(); wet.gain.value = 0.35;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
  delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(wet); wet.connect(master);

  const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

  function bell(midi: number, t: number, dur: number, vol: number) {
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
    o1.type = "sine"; o2.type = "triangle";
    o1.frequency.value = hz(midi); o2.frequency.value = hz(midi) * 2;
    g2.gain.value = 0.18;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master); g.connect(delay);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }

  function pad(midis: number[], t: number, dur: number) {
    midis.forEach((m) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = hz(m);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.028, t + dur * 0.35);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.05);
    });
  }

  // Original waltz in F major: F – C/E – Dm – B♭ – F – C – B♭ – C
  const BEAT = 0.42;
  const chords = [[53, 57, 60], [52, 55, 60], [50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55], [46, 50, 53], [48, 52, 55]];
  const melody: [number, number][][] = [
    [[72, 2], [74, 1], [72, 1], [69, 2]],
    [[67, 2], [72, 1], [76, 1], [74, 2]],
    [[74, 2], [72, 1], [69, 1], [65, 2]],
    [[65, 2], [67, 1], [69, 1], [70, 2]],
    [[72, 2], [77, 1], [76, 1], [72, 2]],
    [[76, 2], [74, 1], [72, 1], [67, 2]],
    [[70, 2], [69, 1], [67, 1], [65, 2]],
    [[67, 3], [72, 3]],
  ];

  let next = 0, bar = 0, running = false;
  let timer: ReturnType<typeof setInterval> | undefined;

  function schedule() {
    while (next < ctx.currentTime + 1.2) {
      const t = next, i = bar % chords.length, ch = chords[i];
      pad(ch.map((m) => m - 12), t, BEAT * 6 + 0.4);
      [0, 1, 2, 1, 2, 1].forEach((n, k) => bell(ch[n] + 12, t + k * BEAT, 1.6, 0.05));
      let off = 0;
      melody[i].forEach(([m, b]) => { bell(m + 12, t + off * BEAT, 2.4, 0.11); off += b; });
      next += BEAT * 6; bar++;
    }
  }

  return {
    play() {
      if (ctx.state === "suspended") void ctx.resume();
      if (!running) {
        running = true;
        next = ctx.currentTime + 0.1;
        schedule();
        timer = setInterval(schedule, 300);
      }
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.6);
    },
    pause() {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
      setTimeout(() => {
        if (master.gain.value < 0.05) { clearInterval(timer); running = false; void ctx.suspend(); }
      }, 900);
    },
  };
}

export class Music {
  private synth: Synth | null = null;
  private useFile = true;
  playing = false;

  constructor(private audio: HTMLAudioElement | null) {
    if (audio) {
      audio.volume = 0.7;
      audio.addEventListener("error", () => { this.useFile = false; }, { once: true });
    }
  }

  private fadeTimer: ReturnType<typeof setInterval> | undefined;

  /**
   * Volume fade in ~10 steps per second. Not per animation frame: every
   * `audio.volume` write goes to the browser's audio service, and 60 writes a
   * second made the envelope-opening animation stutter (measured 150–290 ms freezes).
   */
  private fadeTo(target: number, ms: number) {
    const audio = this.audio;
    if (!audio) return;
    clearInterval(this.fadeTimer); // only one fade at a time
    const start = audio.volume, t0 = performance.now();
    const step = () => {
      const k = Math.min(1, Math.max(0, (performance.now() - t0) / ms));
      const v = Math.min(1, Math.max(0, start + (target - start) * k * k * (3 - 2 * k))); // smoothstep
      if (Math.abs(audio.volume - v) > 0.005 || k === 1) audio.volume = v;
      if (k < 1) return;
      clearInterval(this.fadeTimer);
      if (target === 0 && !this.playing) audio.pause();
    };
    this.fadeTimer = setInterval(step, 100);
    step();
  }

  async play(): Promise<boolean> {
    this.playing = true;
    if (this.audio && this.useFile) {
      try {
        this.audio.volume = 0;
        await this.audio.play();
        this.fadeTo(0.7, 2000);
        return true;
      } catch {
        this.useFile = false;
      }
    }
    this.synth ??= createSynth();
    this.synth?.play();
    return !!this.synth;
  }

  pause() {
    this.playing = false;
    if (this.useFile) this.fadeTo(0, 500);
    this.synth?.pause();
  }
}
