// Web Audio API procedural synthesizer for glassy high-tech sound effects
class DashboardAudio {
  constructor() {
    this.ctx = null;
    this.synthInterval = null;
    this.isPlayingRadio = false;
    this.muted = true;
  }

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
  }

  setMuted(muted) {
    this.muted = muted;
    this.init();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    if (muted) {
      this.stopRadio();
    }
  }

  playBeep() {
    if (this.muted || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(900, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1300, this.ctx.currentTime + 0.06);

    gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  playClick() {
    if (this.muted || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playGlassChime() {
    if (this.muted || !this.ctx) return;
    // Layered sine waves for metallic/glassy chime
    const frequencies = [880, 1109, 1318, 1760];
    const time = this.ctx.currentTime;
    
    frequencies.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.015, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3 + idx * 0.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(time);
      osc.stop(time + 0.3 + idx * 0.1);
    });
  }

  playLevelUp() {
    if (this.muted || !this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 arpeggio
    const time = this.ctx.currentTime;

    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time + index * 0.1);
      
      gain.gain.setValueAtTime(0, time + index * 0.1);
      gain.gain.linearRampToValueAtTime(0.03, time + index * 0.1 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, time + index * 0.1 + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(time + index * 0.1);
      osc.stop(time + index * 0.1 + 0.4);
    });
  }

  playSlice() {
    if (this.muted || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  toggleRadio() {
    if (this.isPlayingRadio) {
      this.stopRadio();
    } else {
      this.startRadio();
    }
    return this.isPlayingRadio;
  }

  startRadio() {
    this.init();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    if (this.muted) {
      this.setMuted(false);
    }
    if (this.isPlayingRadio) return;
    this.isPlayingRadio = true;

    // Ambient Chill Synth chord progressions
    let step = 0;
    const tempo = 90; // Slow chill BPM
    const stepDuration = 60 / tempo; // Quarter notes

    // Chords: Cmaj7, Am7, Fmaj7, G6
    const chords = [
      [261.63, 329.63, 392.00, 493.88], // Cmaj7
      [220.00, 261.63, 329.63, 392.00], // Am7
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [196.00, 246.94, 293.66, 392.00]  // G6
    ];

    const playStep = () => {
      if (!this.isPlayingRadio || this.muted || !this.ctx) return;

      const time = this.ctx.currentTime;
      const chordIdx = Math.floor(step / 4) % chords.length;

      // Play soft chords pad (once every 4 beats)
      if (step % 4 === 0) {
        chords[chordIdx].forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          
          osc.type = "sine"; // Smooth sine chord
          osc.frequency.setValueAtTime(freq, time);
          
          gain.gain.setValueAtTime(0, time);
          gain.gain.linearRampToValueAtTime(0.015, time + 0.5); // Slow attack
          gain.gain.exponentialRampToValueAtTime(0.001, time + stepDuration * 3.8);

          osc.connect(gain);
          gain.connect(this.ctx.destination);
          
          osc.start(time);
          osc.stop(time + stepDuration * 3.8);
        });
      }

      // Add a soft high hat ticking on beats
      if (step % 2 === 0) {
        const hatOsc = this.ctx.createOscillator();
        const hatGain = this.ctx.createGain();
        hatOsc.type = "triangle";
        hatOsc.frequency.setValueAtTime(12000, time);
        
        hatGain.gain.setValueAtTime(0.004, time);
        hatGain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
        
        hatOsc.connect(hatGain);
        hatGain.connect(this.ctx.destination);
        hatOsc.start(time);
        hatOsc.stop(time + 0.03);
      }

      step++;
      const nextTime = (time - this.ctx.currentTime) * 1000 + stepDuration * 1000;
      this.synthInterval = setTimeout(playStep, Math.max(10, nextTime));
    };

    playStep();
  }

  stopRadio() {
    this.isPlayingRadio = false;
    if (this.synthInterval) {
      clearTimeout(this.synthInterval);
      this.synthInterval = null;
    }
  }
}

const audioInstance = new DashboardAudio();
export default audioInstance;
