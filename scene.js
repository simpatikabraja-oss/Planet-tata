import * as THREE from 'three';
import { generateStarfieldPositions } from './utils.js';

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    logarithmicDepthBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

export function createScene() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x02030a, 0.0009);
  return scene;
}

/** Starfield partikel — ribuan titik tersebar di bola besar. */
export function createStarfield(scene, count = 9000, radius = 4000) {
  const positions = generateStarfieldPositions(count, radius);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  // variasi ukuran & warna bintang lewat attribute custom
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const palette = [
    [1, 1, 1], [0.7, 0.8, 1], [1, 0.9, 0.7], [1, 0.75, 0.75],
  ];
  for (let i = 0; i < count; i++) {
    sizes[i] = Math.random() * 2 + 0.4;
    const c = palette[(Math.random() * palette.length) | 0];
    colors[i * 3] = c[0]; colors[i * 3 + 1] = c[1]; colors[i * 3 + 2] = c[2];
  }
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 1.6,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // twinkle halus
  points.userData.update = (t) => {
    mat.opacity = 0.75 + Math.sin(t * 0.5) * 0.15;
  };
  return points;
}

/** Nebula: beberapa sprite besar tembus pandang berwarna untuk kedalaman. */
export function createNebula(scene) {
  const group = new THREE.Group();
  const colors = [0x3a1c71, 0x1c4a71, 0x71203a, 0x203a71];
  for (let i = 0; i < 5; i++) {
    const c = makeNebulaCanvas(colors[i % colors.length]);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({
      map: tex, transparent: true, opacity: 0.12, depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(mat);
    const s = 1400 + Math.random() * 1200;
    sprite.scale.set(s, s * 0.6, 1);
    sprite.position.set(
      (Math.random() - 0.5) * 3000,
      (Math.random() - 0.5) * 1000,
      (Math.random() - 0.5) * 3000
    );
    group.add(sprite);
  }
  scene.add(group);
  return group;
}

function makeNebulaCanvas(colorHex) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  const color = new THREE.Color(colorHex);
  const grad = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
  grad.addColorStop(0, `rgba(${color.r * 255 | 0},${color.g * 255 | 0},${color.b * 255 | 0},0.9)`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  return c;
}

export function handleResize(camera, renderer, composer) {
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (composer) composer.setSize(window.innerWidth, window.innerHeight);
  });
}
