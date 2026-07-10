/**
 * utils.js — helper murni, tak bergantung pada modul lain.
 */

export const TAU = Math.PI * 2;

export function degToRad(d) { return d * (Math.PI / 180); }

export function lerp(a, b, t) { return a + (b - a) * t; }

export function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

/** Easing halus untuk transisi kamera / UI. */
export function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function formatNumber(n, digits = 0) {
  return n.toLocaleString('id-ID', { maximumFractionDigits: digits });
}

/** Debounce sederhana, dipakai untuk search & resize. */
export function debounce(fn, wait = 150) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

/* ----------------------------------------------------------------
 * PROCEDURAL TEXTURE GENERATOR
 * Menghasilkan tekstur planet secara prosedural di <canvas> lalu
 * dikonversi ke THREE.CanvasTexture. Dipilih agar demo 100% jalan
 * tanpa bergantung pada aset gambar eksternal (tidak ada risiko
 * broken image / CORS saat file dibuka di browser manapun).
 * ------------------------------------------------------------- */

function makeCanvas(w = 512, h = 256) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex) {
  return { r: (hex >> 16) & 255, g: (hex >> 8) & 255, b: hex & 255 };
}
function shade(rgb, amt) {
  return {
    r: clamp(rgb.r + amt, 0, 255),
    g: clamp(rgb.g + amt, 0, 255),
    b: clamp(rgb.b + amt, 0, 255),
  };
}
function rgbStr({ r, g, b }, a = 1) { return `rgba(${r | 0},${g | 0},${b | 0},${a})`; }

/**
 * Generator utama. `texClass` menentukan pola visual sesuai jenis planet.
 */
export function generatePlanetTexture(baseColorHex, texClass, seed = 1) {
  const w = 1024, h = 512;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(seed * 9973 + 17);
  const base = hexToRgb(baseColorHex);

  // gradient dasar (shading kutub -> ekuator)
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, rgbStr(shade(base, -50)));
  grad.addColorStop(0.5, rgbStr(shade(base, 15)));
  grad.addColorStop(1, rgbStr(shade(base, -50)));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (texClass === 'gas-bands' || texClass === 'gas-pale') {
    const bands = texClass === 'gas-bands' ? 14 : 10;
    for (let i = 0; i < bands; i++) {
      const y = (i / bands) * h;
      const bh = h / bands;
      const tone = shade(base, (rand() - 0.5) * 70);
      ctx.fillStyle = rgbStr(tone, 0.55);
      ctx.fillRect(0, y, w, bh);
      // turbulensi horizontal
      for (let x = 0; x < w; x += 40) {
        const wobble = Math.sin(x * 0.02 + i) * 6 * rand();
        ctx.fillStyle = rgbStr(shade(tone, (rand() - 0.5) * 40), 0.3);
        ctx.fillRect(x, y + wobble, 40, bh * 0.5);
      }
    }
    if (texClass === 'gas-bands') {
      // Bintik merah besar (khas Jupiter)
      ctx.fillStyle = 'rgba(190,90,60,0.55)';
      ctx.beginPath();
      ctx.ellipse(w * 0.68, h * 0.58, 55, 30, 0, 0, TAU);
      ctx.fill();
    }
  } else if (texClass === 'rocky-cratered' || texClass === 'rocky-red') {
    const craterCount = texClass === 'rocky-cratered' ? 140 : 60;
    for (let i = 0; i < craterCount; i++) {
      const x = rand() * w, y = rand() * h, r = 3 + rand() * 14;
      ctx.fillStyle = rgbStr(shade(base, -35), 0.5);
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.fillStyle = rgbStr(shade(base, 25), 0.35);
      ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.6, 0, TAU); ctx.fill();
    }
  } else if (texClass === 'cloudy-yellow') {
    for (let i = 0; i < 60; i++) {
      const x = rand() * w, y = rand() * h;
      ctx.fillStyle = rgbStr(shade(base, (rand() - 0.5) * 40), 0.25);
      ctx.beginPath();
      ctx.ellipse(x, y, 60 + rand() * 80, 14 + rand() * 20, rand() * TAU, 0, TAU);
      ctx.fill();
    }
  } else if (texClass === 'earth') {
    // lautan (base biru) + benua acak
    for (let i = 0; i < 9; i++) {
      const x = rand() * w, y = rand() * h;
      ctx.fillStyle = 'rgba(70,140,60,0.9)';
      ctx.beginPath();
      let px = x, py = y;
      ctx.moveTo(px, py);
      const blobPoints = 8 + Math.floor(rand() * 5);
      for (let p = 0; p < blobPoints; p++) {
        const ang = (p / blobPoints) * TAU;
        const rr = 30 + rand() * 70;
        px = x + Math.cos(ang) * rr;
        py = y + Math.sin(ang) * rr * 0.6;
        ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
    // tudung es kutub
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(0, 0, w, h * 0.06);
    ctx.fillRect(0, h * 0.94, w, h * 0.06);
    // awan tipis
    for (let i = 0; i < 30; i++) {
      const x = rand() * w, y = rand() * h;
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.ellipse(x, y, 40 + rand() * 50, 10 + rand() * 12, 0, 0, TAU);
      ctx.fill();
    }
  } else if (texClass === 'ice-cyan' || texClass === 'ice-blue') {
    for (let i = 0; i < 8; i++) {
      const y = rand() * h;
      ctx.fillStyle = rgbStr(shade(base, (rand() - 0.5) * 30), 0.25);
      ctx.fillRect(0, y, w, 8 + rand() * 30);
    }
  }

  // noise film halus supaya tidak flat
  const imgData = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const n = (rand() - 0.5) * 10;
    imgData.data[i] += n;
    imgData.data[i + 1] += n;
    imgData.data[i + 2] += n;
  }
  ctx.putImageData(imgData, 0, 0);

  return canvas;
}

export function generateRingTexture(baseColorHex, seed = 1) {
  const w = 512, h = 64;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(seed * 555);
  const base = hexToRgb(baseColorHex);
  for (let x = 0; x < w; x++) {
    const alpha = 0.15 + rand() * 0.7;
    const tone = shade(base, (rand() - 0.5) * 60);
    ctx.strokeStyle = rgbStr(tone, alpha);
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x, h);
    ctx.stroke();
  }
  return canvas;
}

export function generateSunTexture(seed = 7) {
  const w = 1024, h = 512;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(seed);
  const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  grad.addColorStop(0, '#fff6d5');
  grad.addColorStop(0.4, '#ffd066');
  grad.addColorStop(0.75, '#ff9d2e');
  grad.addColorStop(1, '#ff6a00');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) {
    const x = rand() * w, y = rand() * h;
    ctx.fillStyle = `rgba(255,${180 + rand() * 60 | 0},${rand() * 60 | 0},${0.15 + rand() * 0.2})`;
    ctx.beginPath();
    ctx.arc(x, y, 6 + rand() * 26, 0, TAU);
    ctx.fill();
  }
  return canvas;
}

export function generateStarfieldPositions(count, radius) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = radius * (0.6 + Math.random() * 0.4);
    const theta = Math.random() * TAU;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  return positions;
}
