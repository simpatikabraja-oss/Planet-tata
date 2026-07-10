import { PLANETS, SUN, DISCOVERY_TIMELINE } from './data.js';
import { SPEED_PRESETS } from './timeline.js';
import { debounce } from './utils.js';

const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];

export class UIManager {
  constructor({ settings, audio, onSelectPlanet, onResetCamera, onSpeedChange, onTogglePause,
                onEasterEgg, onFocusSun }) {
    this.settings = settings;
    this.audio = audio;
    this.onSelectPlanet = onSelectPlanet;
    this.onResetCamera = onResetCamera;
    this.onSpeedChange = onSpeedChange;
    this.onTogglePause = onTogglePause;
    this.onEasterEgg = onEasterEgg;
    this.onFocusSun = onFocusSun;

    this.el = {};
    this._cacheEls();
    this._buildPlanetList();
    this._buildGallery();
    this._buildAbout();
    this._buildSettingsPanel();
    this._buildSpeedButtons();
    this._wireNav();
    this._wireTopControls();
    this._wireSearch();
    this._wireKeys();
    this.konamiBuffer = [];
    this.typedBuffer = '';
  }

  _q(id) { return document.getElementById(id); }

  _cacheEls() {
    ['loading-screen','loading-bar','loading-text','topbar','nav-buttons','search-input',
     'audio-toggle','fullscreen-toggle','hud-date','hud-time','hud-fps','hud-speed',
     'hud-selected','hud-camdist','compass-canvas','minimap-canvas','timeline-dock',
     'play-pause-btn','speed-buttons','info-panel','info-panel-close','info-content',
     'planet-list-panel','gallery-panel','about-panel','settings-panel','tooltip',
     'reset-camera-btn','sun-btn','egg-flash','egg-banner'
    ].forEach((id) => { this.el[id.replace(/-([a-z])/g, (_,c)=>c.toUpperCase())] = this._q(id); });
  }

  /* ---------------- Loading screen ---------------- */
  setLoadingProgress(pct, text) {
    if (this.el.loadingBar) this.el.loadingBar.style.width = `${pct}%`;
    if (text && this.el.loadingText) this.el.loadingText.textContent = text;
  }
  hideLoadingScreen() {
    if (!this.el.loadingScreen) return;
    this.el.loadingScreen.classList.add('fade-out');
    setTimeout(() => this.el.loadingScreen.remove(), 800);
  }

  /* ---------------- Nav / panels ---------------- */
  _wireNav() {
    document.querySelectorAll('[data-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playUI();
        const panel = btn.dataset.panel;
        this._togglePanel(panel);
        document.querySelectorAll('[data-panel]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
    this.el.infoPanelClose?.addEventListener('click', () => this.closeInfoPanel());
  }

  _togglePanel(name) {
    const panels = { explore: null, planets: this.el.planetListPanel, timeline: null,
                      gallery: this.el.galleryPanel, about: this.el.aboutPanel, settings: this.el.settingsPanel };
    Object.entries(panels).forEach(([key, el]) => {
      if (!el) return;
      el.classList.toggle('open', key === name && !el.classList.contains('open'));
    });
    if (name === 'explore' || name === 'home') this.onResetCamera();
  }

  /* ---------------- Planet list ---------------- */
  _buildPlanetList() {
    const list = this.el.planetListPanel?.querySelector('.panel-body');
    if (!list) return;
    PLANETS.forEach((p) => {
      const item = document.createElement('button');
      item.className = 'planet-list-item';
      item.innerHTML = `<span class="dot" style="background:#${p.color.toString(16).padStart(6,'0')}"></span>
                         <span>${p.name}</span><small>${p.nameEn}</small>`;
      item.addEventListener('click', () => { this.audio.playUI(); this.onSelectPlanet(p.id); });
      list.appendChild(item);
    });
  }

  /* ---------------- Gallery (swatch-based, no external images) ---------------- */
  _buildGallery() {
    const body = this.el.galleryPanel?.querySelector('.panel-body');
    if (!body) return;
    [SUN, ...PLANETS].forEach((p) => {
      const card = document.createElement('div');
      card.className = 'gallery-card';
      const hex = p.color !== undefined ? `#${p.color.toString(16).padStart(6,'0')}` : '#ffcc55';
      card.innerHTML = `<div class="swatch" style="background:radial-gradient(circle at 35% 30%, ${hex}, #05070d 75%)"></div>
                         <div class="gcard-name">${p.name}</div>`;
      body.appendChild(card);
    });
  }

  /* ---------------- About / timeline ---------------- */
  _buildAbout() {
    const body = this.el.aboutPanel?.querySelector('.panel-body');
    if (!body) return;
    const timeline = DISCOVERY_TIMELINE.map((t) =>
      `<div class="timeline-row"><span class="ty">${t.year}</span><span>${t.text}</span></div>`).join('');
    body.innerHTML = `
      <p>Simulasi Tata Surya 3D interaktif — dibangun dengan Three.js. Semua posisi & rotasi
      dihitung real-time berdasarkan data astronomi nyata, dengan skala yang dikompres agar
      nyaman dijelajahi.</p>
      <h4>Garis Waktu Penemuan</h4>
      ${timeline}
      <h4>Kontrol</h4>
      <ul class="hint-list">
        <li>Drag = putar kamera · Scroll/Pinch = zoom · Klik kanan-drag = geser</li>
        <li>Klik planet = fokus & lihat detail</li>
        <li>Double click = fokus cepat ke objek</li>
      </ul>`;
  }

  /* ---------------- Settings panel ---------------- */
  _buildSettingsPanel() {
    const body = this.el.settingsPanel?.querySelector('.panel-body');
    if (!body) return;
    const rows = [
      { key: 'quality', label: 'Kualitas Grafis', type: 'select', options: ['low','medium','high'] },
      { key: 'volume', label: 'Volume', type: 'range', min: 0, max: 1, step: 0.05 },
      { key: 'bloom', label: 'Efek Bloom', type: 'toggle' },
      { key: 'shadows', label: 'Bayangan', type: 'toggle' },
      { key: 'orbitLines', label: 'Garis Orbit', type: 'toggle' },
      { key: 'labels', label: 'Label Planet', type: 'toggle' },
      { key: 'language', label: 'Bahasa', type: 'select', options: ['id','en'] },
    ];
    rows.forEach((r) => {
      const row = document.createElement('div');
      row.className = 'settings-row';
      const label = document.createElement('label');
      label.textContent = r.label;
      row.appendChild(label);
      let input;
      if (r.type === 'toggle') {
        input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = this.settings.get(r.key);
        input.addEventListener('change', () => this.settings.set(r.key, input.checked));
      } else if (r.type === 'select') {
        input = document.createElement('select');
        r.options.forEach((o) => {
          const opt = document.createElement('option');
          opt.value = o; opt.textContent = o;
          if (o === this.settings.get(r.key)) opt.selected = true;
          input.appendChild(opt);
        });
        input.addEventListener('change', () => this.settings.set(r.key, input.value));
      } else if (r.type === 'range') {
        input = document.createElement('input');
        input.type = 'range';
        input.min = r.min; input.max = r.max; input.step = r.step;
        input.value = this.settings.get(r.key);
        input.addEventListener('input', () => this.settings.set(r.key, parseFloat(input.value)));
      }
      row.appendChild(input);
      body.appendChild(row);
    });
    const fsBtn = document.createElement('button');
    fsBtn.className = 'btn-ghost';
    fsBtn.textContent = 'Fullscreen';
    fsBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen();
      else document.exitFullscreen();
    });
    body.appendChild(fsBtn);
  }

  /* ---------------- Timeline speed buttons ---------------- */
  _buildSpeedButtons() {
    const wrap = this.el.speedButtons;
    if (!wrap) return;
    SPEED_PRESETS.forEach((s) => {
      const btn = document.createElement('button');
      btn.className = 'speed-btn';
      btn.textContent = `x${s}`;
      btn.dataset.speed = s;
      if (s === 1) btn.classList.add('active');
      btn.addEventListener('click', () => {
        this.audio.playUI();
        wrap.querySelectorAll('.speed-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.onSpeedChange(s);
      });
      wrap.appendChild(btn);
    });
    this.el.playPauseBtn?.addEventListener('click', () => {
      this.audio.playUI();
      const paused = this.onTogglePause();
      this.el.playPauseBtn.textContent = paused ? '▶' : '❚❚';
    });
  }

  /* ---------------- Top controls ---------------- */
  _wireTopControls() {
    this.el.audioToggle?.addEventListener('click', () => {
      const on = this.audio.toggle();
      this.el.audioToggle.classList.toggle('active', on);
      this.el.audioToggle.textContent = on ? '🔊' : '🔈';
    });
    this.el.fullscreenToggle?.addEventListener('click', () => {
      this.audio.playUI();
      if (!document.fullscreenElement) document.documentElement.requestFullscreen();
      else document.exitFullscreen();
    });
    this.el.resetCameraBtn?.addEventListener('click', () => { this.audio.playUI(); this.onResetCamera(); });
    this.el.sunBtn?.addEventListener('click', () => { this.audio.playUI(); this.onFocusSun(); });
  }

  /* ---------------- Search ---------------- */
  _wireSearch() {
    if (!this.el.searchInput) return;
    const doSearch = debounce((val) => {
      const q = val.trim().toLowerCase();
      document.querySelectorAll('.planet-list-item').forEach((item) => {
        const match = item.textContent.toLowerCase().includes(q);
        item.style.display = match || !q ? 'flex' : 'none';
      });
      if (q.length > 2) {
        const found = PLANETS.find((p) => p.name.toLowerCase().includes(q) || p.nameEn.toLowerCase().includes(q));
        if (found) this.onSelectPlanet(found.id);
      }
    }, 300);
    this.el.searchInput.addEventListener('input', (e) => doSearch(e.target.value));
  }

  /* ---------------- Info panel content ---------------- */
  openInfoPanel(p) {
    if (!this.el.infoPanel || !this.el.infoContent) return;
    const hex = `#${(p.color ?? 0xffcc55).toString(16).padStart(6, '0')}`;
    const rows = p.isSun ? [
      ['Radius', `${p.radiusKm.toLocaleString('id-ID')} km`],
      ['Massa', `${p.massEarth.toLocaleString('id-ID')}× Bumi`],
      ['Suhu permukaan', p.temp],
      ['Lama rotasi', `${p.rotationDays} hari`],
      ['Jenis', p.type],
    ] : [
      ['Diameter', `${p.diameterKm.toLocaleString('id-ID')} km`],
      ['Radius', `${p.radiusKm.toLocaleString('id-ID')} km`],
      ['Massa', `${p.massEarth}× Bumi`],
      ['Volume', `${p.volumeEarth}× Bumi`],
      ['Gravitasi', `${p.gravity} m/s²`],
      ['Suhu rata-rata', p.tempAvg],
      ['Atmosfer', p.atmosphere],
      ['Komposisi', p.composition],
      ['Jarak dari Matahari', `${p.distanceMkm.toLocaleString('id-ID')} juta km (${p.distanceAU} AU)`],
      ['Lama rotasi', `${Math.abs(p.rotationHours).toFixed(1)} jam${p.rotationHours < 0 ? ' (retrograde)' : ''}`],
      ['Lama revolusi', `${p.orbitalDays.toLocaleString('id-ID')} hari`],
      ['Jumlah satelit', p.moons],
      ['Kecepatan orbit', `${p.orbitalVelocityKms} km/s`],
      ['Jenis planet', p.type],
      ['Penemu', p.discoverer],
    ];
    const factList = [...(p.facts || [])];
    if (!p.isSun && p.moons === 0) factList.unshift('Planet ini tidak memiliki satelit alami.');
    const facts = factList.map((f) => `<li>${f}</li>`).join('');
    this.el.infoContent.innerHTML = `
      <div class="info-header">
        <div class="planet-thumb" style="background:radial-gradient(circle at 35% 30%, ${hex}, #05070d 75%)"></div>
        <div>
          <h2>${p.name}</h2>
          <span class="info-sub">${p.nameEn}</span>
        </div>
      </div>
      <p class="info-desc">${p.info || ''}</p>
      <div class="info-grid">
        ${rows.map(([k, v]) => `<div class="info-row"><span>${k}</span><b>${v ?? '—'}</b></div>`).join('')}
      </div>
      ${facts ? `<h4>Fakta Unik</h4><ul class="facts">${facts}</ul>` : ''}
    `;
    this.el.infoPanel.classList.add('open');
  }
  closeInfoPanel() { this.el.infoPanel?.classList.remove('open'); }

  /* ---------------- HUD ---------------- */
  updateHUD({ dateStr, timeStr, fps, speed, paused, selectedName, camDist }) {
    if (this.el.hudDate) this.el.hudDate.textContent = dateStr;
    if (this.el.hudTime) this.el.hudTime.textContent = timeStr;
    if (this.el.hudFps) this.el.hudFps.textContent = `${fps} FPS`;
    if (this.el.hudSpeed) this.el.hudSpeed.textContent = paused ? 'PAUSE' : `x${speed}`;
    if (this.el.hudSelected) this.el.hudSelected.textContent = selectedName || '—';
    if (this.el.hudCamdist) this.el.hudCamdist.textContent = `${camDist} unit`;
  }

  /* ---------------- Tooltip ---------------- */
  showTooltip(text, x, y) {
    if (!this.el.tooltip) return;
    this.el.tooltip.textContent = text;
    this.el.tooltip.style.left = `${x + 14}px`;
    this.el.tooltip.style.top = `${y + 14}px`;
    this.el.tooltip.style.opacity = 1;
  }
  hideTooltip() { if (this.el.tooltip) this.el.tooltip.style.opacity = 0; }

  /* ---------------- Compass ---------------- */
  drawCompass(azimuthRad) {
    const c = this.el.compassCanvas;
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height, r = w / 2 - 4;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.strokeStyle = 'rgba(140,180,255,0.5)';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.rotate(-azimuthRad);
    ctx.fillStyle = '#ff6a6a';
    ctx.beginPath(); ctx.moveTo(0, -r + 4); ctx.lineTo(-4, 0); ctx.lineTo(4, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(180,200,255,0.6)';
    ctx.beginPath(); ctx.moveTo(0, r - 4); ctx.lineTo(-4, 0); ctx.lineTo(4, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d7e4ff';
    ctx.font = '700 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('U', 0, -r + 16);
    ctx.restore();
  }

  /* ---------------- Minimap ---------------- */
  drawMinimap(planetAngles, selectedId, camAngle) {
    const c = this.el.minimapCanvas;
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height, cx = w / 2, cy = h / 2;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,210,110,0.9)';
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
    const maxR = w / 2 - 6;
    planetAngles.forEach((p, i) => {
      const rr = ((i + 1) / planetAngles.length) * maxR;
      ctx.strokeStyle = 'rgba(120,150,220,0.18)';
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      const x = cx + Math.cos(p.angle) * rr;
      const y = cy + Math.sin(p.angle) * rr;
      ctx.fillStyle = p.id === selectedId ? '#5ec9ff' : 'rgba(200,215,255,0.85)';
      ctx.beginPath(); ctx.arc(x, y, p.id === selectedId ? 3.5 : 2.2, 0, Math.PI * 2); ctx.fill();
    });
    // arah kamera
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(camAngle) * maxR, cy + Math.sin(camAngle) * maxR);
    ctx.stroke();
  }

  /* ---------------- Easter eggs: Konami + typed words ---------------- */
  _wireKeys() {
    window.addEventListener('keydown', (e) => {
      if (document.activeElement === this.el.searchInput) return;
      this.konamiBuffer.push(e.key);
      this.konamiBuffer = this.konamiBuffer.slice(-KONAMI.length);
      if (this.konamiBuffer.join(',') === KONAMI.join(',')) {
        this.onEasterEgg('konami');
        this.konamiBuffer = [];
      }
      if (e.key.length === 1) {
        this.typedBuffer = (this.typedBuffer + e.key).slice(-12).toUpperCase();
        if (this.typedBuffer.includes('NASA')) { this.onEasterEgg('nasa'); this.typedBuffer = ''; }
        if (this.typedBuffer.includes('BLACKHOLE')) { this.onEasterEgg('blackhole'); this.typedBuffer = ''; }
        if (this.typedBuffer.includes('BRAJA')) { this.onEasterEgg('braja'); this.typedBuffer = ''; }
      }
    });
  }

  showEggBanner(text) {
    if (!this.el.eggBanner) return;
    this.el.eggBanner.textContent = text;
    this.el.eggBanner.classList.add('show');
    setTimeout(() => this.el.eggBanner.classList.remove('show'), 3200);
  }
}
