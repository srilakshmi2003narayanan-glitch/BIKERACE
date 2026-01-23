
class AudioService {
  private ctx: AudioContext | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private musicInterval: any = null;
  private musicGain: GainNode | null = null;
  private enabled: boolean = true;
  private currentStep: number = 0;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  setEnabled(val: boolean) {
    this.enabled = val;
    if (!val) {
      this.stopMusic();
      if (this.engineGain) {
        this.engineGain.gain.setTargetAtTime(0, this.ctx!.currentTime, 0.1);
      }
    } else {
      // If we are already in a playing state, we might want to resume music elsewhere
    }
  }

  startEngine() {
    if (!this.enabled || !this.ctx) return;
    this.stopEngine();

    this.engineOsc = this.ctx.createOscillator();
    this.engineGain = this.ctx.createGain();

    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.setValueAtTime(60, this.ctx.currentTime);
    this.engineGain.gain.setValueAtTime(0.05, this.ctx.currentTime);

    this.engineOsc.connect(this.engineGain);
    this.engineGain.connect(this.ctx.destination);
    this.engineOsc.start();
  }

  updateEngine(speed: number) {
    if (!this.enabled || !this.engineOsc || !this.ctx) return;
    const freq = 60 + (speed * 10);
    this.engineOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.1);
  }

  stopEngine() {
    if (this.engineOsc) {
      this.engineOsc.stop();
      this.engineOsc.disconnect();
      this.engineOsc = null;
    }
    if (this.engineGain) {
      this.engineGain.disconnect();
      this.engineGain = null;
    }
  }

  playCrash() {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }

  /**
   * Simple Techno Music Loop Synthesizer
   */
  startMusic() {
    if (!this.enabled || !this.ctx || this.musicInterval) return;

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    this.musicGain.connect(this.ctx.destination);

    const tempo = 135; // BPM
    const stepTime = 60 / tempo / 2; // 8th notes

    this.currentStep = 0;
    this.musicInterval = setInterval(() => {
      this.playMusicStep();
    }, stepTime * 1000);
  }

  private playMusicStep() {
    if (!this.ctx || !this.musicGain || !this.enabled) return;

    const time = this.ctx.currentTime;
    
    // Kick Drum (Every 4 steps)
    if (this.currentStep % 4 === 0) {
      this.createKick(time);
    }

    // Bassline (Syncopated)
    const bassNotes = [40, 40, 45, 40, 48, 40, 45, 38];
    if (this.currentStep % 2 === 0) {
      this.createBass(bassNotes[Math.floor(this.currentStep / 2) % bassNotes.length], time);
    }

    // Hi-hat (Every off-beat)
    if (this.currentStep % 4 === 2) {
      this.createHiHat(time);
    }

    this.currentStep = (this.currentStep + 1) % 16;
  }

  private createKick(time: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.15);
    gain.gain.setValueAtTime(0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.15);
  }

  private createBass(freq: number, time: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.15, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  private createHiHat(time: number) {
    if (!this.ctx || !this.musicGain) return;
    const bufferSize = this.ctx.sampleRate * 0.05;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7000, time);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.1, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);
    
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    source.start(time);
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0, this.ctx!.currentTime, 0.1);
      setTimeout(() => {
        if (this.musicGain) {
          this.musicGain.disconnect();
          this.musicGain = null;
        }
      }, 200);
    }
  }
}

export const audioService = new AudioService();
