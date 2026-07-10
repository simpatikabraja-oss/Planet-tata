import * as THREE from 'three';
import { SUN, PLANETS, SCALE } from './data.js';
import {
  generatePlanetTexture, generateRingTexture, generateSunTexture, degToRad, TAU,
} from './utils.js';

const textureLoader = new THREE.TextureLoader();

function canvasToTexture(canvas, repeatX = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/** Membuat Matahari + glow sprite (pengganti lens flare ringan, dependency-free). */
export function createSun(scene) {
  const geo = new THREE.SphereGeometry(SUN.visualRadius, 64, 64);
  const tex = canvasToTexture(generateSunTexture());
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff });
  const sun = new THREE.Mesh(geo, mat);
  sun.userData = { id: 'sun', ...SUN, isSun: true, rotationHours: SUN.rotationDays * 24 };
  scene.add(sun);

  // glow sprite additive
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 256;
  const gctx = glowCanvas.getContext('2d');
  const grad = gctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,230,150,0.9)');
  grad.addColorStop(0.4, 'rgba(255,170,60,0.35)');
  grad.addColorStop(1, 'rgba(255,120,30,0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 256, 256);
  const glowMat = new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(glowCanvas), transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const glow = new THREE.Sprite(glowMat);
  glow.scale.setScalar(SUN.visualRadius * 7);
  sun.add(glow);

  return sun;
}

/** Membuat satu planet lengkap: mesh, orbit pivot, cincin (jika ada), atmosfer (Bumi), label sprite. */
export function createPlanet(scene, data, index) {
  const radius = Math.max(data.radiusKm * SCALE.RADIUS, 0.6);
  const distance = 30 + data.distanceAU * 60; // AU->unit dengan offset agar tak menabrak matahari

  const orbitPivot = new THREE.Object3D();
  scene.add(orbitPivot);

  const geo = new THREE.SphereGeometry(radius, 48, 48);
  const canvas = generatePlanetTexture(data.color, data.texClass, index + 1);
  const map = canvasToTexture(canvas);
  const mat = new THREE.MeshStandardMaterial({
    map, roughness: 0.85, metalness: 0.05,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.x = distance;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.rotation.z = degToRad(data.axialTilt || 0);
  mesh.userData = { ...data, isPlanet: true, radius, distance };
  orbitPivot.add(mesh);

  // atmosfer glow tipis (hanya untuk Bumi, terasa hidup)
  let atmosphere = null;
  if (data.id === 'earth') {
    const atmoGeo = new THREE.SphereGeometry(radius * 1.06, 48, 48);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x4ea3ff, transparent: true, opacity: 0.18,
      side: THREE.BackSide, blending: THREE.AdditiveBlending,
    });
    atmosphere = new THREE.Mesh(atmoGeo, atmoMat);
    mesh.add(atmosphere);
  }

  // cincin (Saturnus & Uranus)
  let ring = null;
  if (data.hasRing) {
    const inner = radius * 1.4;
    const outer = radius * (data.id === 'saturn' ? 2.6 : 1.9);
    const ringGeo = new THREE.RingGeometry(inner, outer, 128);
    // perbaiki UV agar tekstur cincin radial, bukan planar default
    const pos = ringGeo.attributes.position;
    const uv = ringGeo.attributes.uv;
    const v3 = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      const d = (v3.length() - inner) / (outer - inner);
      uv.setXY(i, d, 1);
    }
    const ringTex = canvasToTexture(generateRingTexture(data.color, index + 3));
    const ringMat = new THREE.MeshStandardMaterial({
      map: ringTex, side: THREE.DoubleSide, transparent: true, opacity: 0.9,
      roughness: 1, metalness: 0,
    });
    ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2 - degToRad(data.axialTilt || 0) * 0.3;
    ring.receiveShadow = true;
    mesh.add(ring);
  }

  // label sprite (nama planet, muncul via CSS2D-lite pakai sprite teks)
  const label = createTextSprite(data.name);
  label.position.set(0, radius * 1.8 + 1.2, 0);
  mesh.add(label);

  return { data, orbitPivot, mesh, atmosphere, ring, label, distance, radius };
}

function createTextSprite(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.font = '600 34px "Space Grotesk", sans-serif';
  ctx.fillStyle = 'rgba(210,225,255,0.95)';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(80,140,255,0.9)';
  ctx.shadowBlur = 10;
  ctx.fillText(text, 128, 40);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(9, 2.2, 1);
  return sprite;
}

/** Garis orbit tipis bercahaya untuk tiap planet. */
export function createOrbitLine(scene, distance, color = 0x4a7fd6) {
  const points = [];
  const segments = 256;
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * TAU;
    points.push(new THREE.Vector3(Math.cos(a) * distance, 0, Math.sin(a) * distance));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.28 });
  const line = new THREE.LineLoop(geo, mat);
  scene.add(line);
  return line;
}

/** Membangun seluruh sistem planet + orbit dan mengembalikan struktur siap animasi. */
export function buildSolarSystem(scene) {
  const sun = createSun(scene);
  const planets = PLANETS.map((data, i) => {
    const p = createPlanet(scene, data, i);
    p.orbitLine = createOrbitLine(scene, p.distance, data.color);
    // posisi awal acak di orbit agar tidak semua sejajar (lebih realistis & menarik)
    const startAngle = Math.random() * TAU;
    p.orbitPivot.rotation.y = startAngle;
    return p;
  });
  return { sun, planets };
}

/**
 * Update rotasi & revolusi berdasar deltaSimDays (hari simulasi yang berlalu
 * pada frame ini, sudah dikalikan speed timeline).
 */
export function updateSolarSystem(system, deltaSimDays) {
  system.sun.rotation.y += (TAU / SUN.rotationDays) * deltaSimDays;
  for (const p of system.planets) {
    const { rotationHours, orbitalDays } = p.data;
    p.mesh.rotation.y += (TAU / (rotationHours / 24)) * deltaSimDays;
    p.orbitPivot.rotation.y += (TAU / orbitalDays) * deltaSimDays;
  }
}

export function setOrbitLinesVisible(system, visible) {
  for (const p of system.planets) p.orbitLine.visible = visible;
}

export function setLabelsVisible(system, visible) {
  for (const p of system.planets) p.label.visible = visible;
}
