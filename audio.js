/**
 * audio.js — seluruh audio disintesis lewat Web Audio API.
 * Dipilih agar demo tidak bergantung pada file .mp3 eksternal yang
 * belum tentu tersedia; tetap memenuhi kebutuhan "ambient music",
 * "klik planet", dan "zoom kamera" tanpa aset biner.
 */
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambientNodes = [];
    this.enabled = false;
    this.volume = 0.5;
  }

  _ensureContext() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.ctx.destination);
  }

  setVolume(v) {
    this.volume = v;
    if (this.master) this.master.gain.value = v;
  }

  toggle() {
    this._ensureContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.enabled = !this.enabled;
    if (this.enabled) this._startAmbient(); else this._stopAmbient();
    return this.enabled;
  }

  _startAmbient() {
    this._stopAmbient();
    const freqs = [55, 82.5, 110, 138.5];
    freqs.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      const gain = this.ctx.createGain();
      gain.gain.value = 0.05 / (i + 1);
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.05 + i * 0.02;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 0.02;
      lfo.connect(lfoGain).connect(gain.gain);
      osc.connect(gain).connect(this.master);
      osc.start(); lfo.start();
      this.ambientNodes.push(osc, lfo, gain, lfoGain);
    });
  }

  _stopAmbient() {
    this.ambientNodes.forEach((n) => { try { n.stop && n.stop(); n.disconnect(); } catch (e) {} });
    this.ambientNodes = [];
  }

  _blip(freq, duration, type = 'sine', gainVal = 0.18) {
    this._ensureContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.6, this.ctx.currentTime + duration);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain).connect(this.master);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playClick() { this._blip(520, 0.12, 'triangle', 0.15); }
  playZoom() { this._blip(180, 0.5, 'sawtooth', 0.1); }
  playUI() { this._blip(880, 0.06, 'sine', 0.08); }
}
