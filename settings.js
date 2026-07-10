/**
 * settings.js — state pengaturan terpusat (in-memory, tanpa localStorage
 * karena file ini juga dipakai sebagai pratinjau artifact di browser).
 */
export class Settings {
  constructor() {
    this.state = {
      quality: 'high',       // low | medium | high
      volume: 0.5,
      simSpeed: 1,
      bloom: true,
      shadows: true,
      orbitLines: true,
      labels: true,
      language: 'id',        // id | en
      fullscreen: false,
    };
    this.listeners = {};
  }

  on(key, cb) {
    (this.listeners[key] ||= []).push(cb);
  }

  set(key, value) {
    this.state[key] = value;
    (this.listeners[key] || []).forEach((cb) => cb(value));
    (this.listeners['*'] || []).forEach((cb) => cb(key, value));
  }

  get(key) { return this.state[key]; }
}
