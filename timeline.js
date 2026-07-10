export const SPEED_PRESETS = [0.25, 0.5, 1, 2, 5, 10, 50, 100, 500, 1000];

/**
 * Mengelola waktu simulasi. Pada speed = 1, setiap 1 detik nyata setara
 * 1 hari simulasi (lihat SCALE.TIME_UNIT_DAYS di data.js).
 */
export class SimClock {
  constructor() {
    this.speed = 1;
    this.paused = false;
    this.simDate = new Date(); // mulai dari tanggal & jam nyata saat ini
    this.elapsedSimDays = 0;
  }

  setSpeed(v) { this.speed = v; }
  togglePause() { this.paused = !this.paused; return this.paused; }
  play() { this.paused = false; }
  pause() { this.paused = true; }

  reset() {
    this.simDate = new Date();
    this.elapsedSimDays = 0;
  }

  /** dtReal dalam detik. Mengembalikan delta hari simulasi pada frame ini. */
  tick(dtRealSeconds) {
    if (this.paused) return 0;
    const deltaSimDays = dtRealSeconds * this.speed; // 1x = 1 hari/detik
    this.elapsedSimDays += deltaSimDays;
    this.simDate = new Date(this.simDate.getTime() + deltaSimDays * 86400000);
    return deltaSimDays;
  }

  formatDate(lang = 'id') {
    const opts = { year: 'numeric', month: 'long', day: 'numeric' };
    return this.simDate.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', opts);
  }

  formatTime(lang = 'id') {
    return this.simDate.toLocaleTimeString(lang === 'id' ? 'id-ID' : 'en-US');
  }
}
