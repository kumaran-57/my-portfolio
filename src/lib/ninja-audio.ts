type Sound = "swipe" | "slice" | "combo" | "boom";

export class NinjaAudio {
  private context?: AudioContext;
  private noise?: AudioBuffer;
  private lastSwipe = -Infinity;
  private busy = false;
  private disposed = false;

  play(sound: Sound, combo = 1) {
    if (this.disposed || typeof AudioContext !== "function") return;
    const now = performance.now();
    if (sound === "swipe") {
      if (now - this.lastSwipe < 110) return;
      this.lastSwipe = now;
    }
    try {
      this.context ??= new AudioContext();
      const context = this.context;
      if (context.state === "suspended") {
        if (this.busy) return;
        this.busy = true;
        void context.resume().then(() => {
          if (!this.disposed && context.state === "running") this.playSound(context, sound, combo);
        }).catch(() => undefined).finally(() => { this.busy = false; });
      } else if (context.state === "running") this.playSound(context, sound, combo);
    } catch {
      // Game controls remain usable where Web Audio is unavailable.
    }
  }

  private playSound(context: AudioContext, sound: Sound, combo: number) {
    const start = context.currentTime;
    const output = context.createGain();
    output.gain.setValueAtTime(.0001, start);
    output.connect(context.destination);

    if (sound === "slice" || sound === "combo") {
      const oscillator = context.createOscillator();
      oscillator.type = "triangle";
      const pitch = sound === "combo" ? 500 + Math.min(combo, 6) * 75 : 390;
      oscillator.frequency.setValueAtTime(pitch, start);
      oscillator.frequency.exponentialRampToValueAtTime(pitch * 1.45, start + .12);
      output.gain.exponentialRampToValueAtTime(.11, start + .016);
      output.gain.exponentialRampToValueAtTime(.0001, start + .18);
      oscillator.connect(output);
      oscillator.start(start);
      oscillator.stop(start + .2);
      oscillator.onended = () => output.disconnect();
      return;
    }

    this.noise ??= context.createBuffer(1, Math.ceil(context.sampleRate * .72), context.sampleRate);
    const samples = this.noise.getChannelData(0);
    if (samples[0] === 0) {
      for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
    }
    const source = context.createBufferSource();
    source.buffer = this.noise;
    const filter = context.createBiquadFilter();
    const boom = sound === "boom";
    filter.type = boom ? "lowpass" : "bandpass";
    filter.frequency.setValueAtTime(boom ? 650 : 1600, start);
    filter.frequency.exponentialRampToValueAtTime(boom ? 70 : 300, start + (boom ? .55 : .12));
    filter.Q.value = boom ? .8 : .9;
    output.gain.exponentialRampToValueAtTime(boom ? .26 : .065, start + .012);
    output.gain.exponentialRampToValueAtTime(.0001, start + (boom ? .65 : .14));
    source.connect(filter);
    filter.connect(output);
    source.start(start);
    source.stop(start + (boom ? .7 : .15));
    source.onended = () => output.disconnect();
    if (boom) {
      const bass = context.createOscillator();
      bass.frequency.setValueAtTime(100, start);
      bass.frequency.exponentialRampToValueAtTime(33, start + .43);
      bass.connect(output);
      bass.start(start);
      bass.stop(start + .5);
    }
  }

  dispose() {
    this.disposed = true;
    if (this.context && this.context.state !== "closed") void this.context.close().catch(() => undefined);
    this.context = undefined;
    this.noise = undefined;
  }
}
