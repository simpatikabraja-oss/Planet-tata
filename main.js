import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

import { createRenderer, createScene, createStarfield, createNebula, handleResize } from './scene.js';
import { createLighting } from './lighting.js';
import { buildSolarSystem, updateSolarSystem, setOrbitLinesVisible, setLabelsVisible } from './planets.js';
import { buildSatellites, updateSatellites, setSatellitesVisible } from './satellites.js';
import { createAsteroidBelt, updateAsteroidBelt, setAsteroidBeltVisible } from './asteroid.js';
import { createCamera, createControls, CameraDirector } from './camera.js';
import { SimClock } from './timeline.js';
import { AudioEngine } from './audio.js';
import { Settings } from './settings.js';
import { UIManager } from './ui.js';
import { SUN } from './data.js';

/* ---------------------------------------------------------------
 * BOOTSTRAP
 * ------------------------------------------------------------- */
const canvas = document.getElementById('scene-canvas');
const settings = new Settings();
const audio = new AudioEngine();
const clock = new SimClock();

const renderer = createRenderer(canvas);
const scene = createScene();
const camera = createCamera();
const controls = createControls(camera, renderer.domElement);
const director = new CameraDirector(camera, controls);

let progress = 0;
const ui = new UIManager({
  settings, audio,
  onSelectPlanet: (id) => selectPlanetById(id),
  onResetCamera: () => { director.resetView(); ui.closeInfoPanel(); selected = null; },
  onSpeedChange: (s) => clock.setSpeed(s),
  onTogglePause: () => clock.togglePause(),
  onEasterEgg: (name) => triggerEasterEgg(name),
  onFocusSun: () => { director.focusOn(sunObj, 6, 40); selected = { name: 'Matahari', isSun: true, id: 'sun' }; ui.openInfoPanel(SUN); },
});
ui.setLoadingProgress(5, 'Menyusun ruang angkasa...');

/* ---------------------------------------------------------------
 * SCENE CONTENT
 * ------------------------------------------------------------- */
createStarfield(scene);
ui.setLoadingProgress(20, 'Menaburkan bintang...');
const nebula = createNebula(scene);
ui.setLoadingProgress(35, 'Melukis nebula...');
const { sunLight } = createLighting(scene);
ui.setLoadingProgress(45, 'Menyalakan Matahari...');

const system = buildSolarSystem(scene);
const sunObj = system.sun;
sunObj.userData.visualRadius = SUN.visualRadius;
ui.setLoadingProgress(70, 'Membentuk planet-planet...');

buildSatellites(system.planets);
ui.setLoadingProgress(82, 'Mengorbitkan satelit...');

const marsEntry = system.planets.find((p) => p.data.id === 'mars');
const jupiterEntry = system.planets.find((p) => p.data.id === 'jupiter');
const belt = createAsteroidBelt(scene, marsEntry.distance + 12, jupiterEntry.distance - 25, 1600);
ui.setLoadingProgress(92, 'Menabur sabuk asteroid...');

handleResize(camera, renderer, null);

/* Bloom composer */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight), 0.85, 0.5, 0.15
);
composer.addPass(bloomPass);
window.addEventListener('resize', () => composer.setSize(window.innerWidth, window.innerHeight));

ui.setLoadingProgress(100, 'Selesai.');
setTimeout(() => ui.hideLoadingScreen(), 350);

/* ---------------------------------------------------------------
 * SETTINGS WIRING
 * ------------------------------------------------------------- */
settings.on('bloom', (v) => { bloomPass.enabled = v; });
settings.on('shadows', (v) => { renderer.shadowMap.enabled = v; sunLight.castShadow = v; });
settings.on('orbitLines', (v) => setOrbitLinesVisible(system, v));
settings.on('labels', (v) => setLabelsVisible(system, v));
settings.on('volume', (v) => audio.setVolume(v));
settings.on('quality', (v) => {
  const ratio = v === 'low' ? 1 : v === 'medium' ? 1.5 : Math.min(window.devicePixelRatio, 2);
  renderer.setPixelRatio(ratio);
});

/* ---------------------------------------------------------------
 * INTERACTION: raycasting, click / hover / dblclick
 * ------------------------------------------------------------- */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let selected = null;
let sunClickCount = 0;

function pickableObjects() {
  const arr = [sunObj];
  for (const p of system.planets) arr.push(p.mesh);
  return arr;
}

function updatePointer(e) {
  const t = e.touches ? e.touches[0] : e;
  pointer.x = (t.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(t.clientY / window.innerHeight) * 2 + 1;
  return { x: t.clientX, y: t.clientY };
}

renderer.domElement.addEventListener('pointermove', (e) => {
  const { x, y } = updatePointer(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickableObjects(), false);
  if (hits.length) {
    const obj = hits[0].object;
    ui.showTooltip(obj.userData.name || 'Matahari', x, y);
    renderer.domElement.style.cursor = 'pointer';
  } else {
    ui.hideTooltip();
    renderer.domElement.style.cursor = 'grab';
  }
});

renderer.domElement.addEventListener('click', (e) => {
  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickableObjects(), false);
  if (!hits.length) return;
  const obj = hits[0].object;
  audio.playClick();
  if (obj === sunObj) {
    sunClickCount++;
    if (sunClickCount === 10) {
      ui.showEggBanner('🌞 Pesan rahasia: "Kamu sudah menempuh 150 juta km hanya untuk membaca ini."');
      sunClickCount = 0;
    }
    director.focusOn(sunObj, 6, 40);
    selected = { id: 'sun', name: 'Matahari' };
    ui.openInfoPanel(SUN);
    return;
  }
  const entry = system.planets.find((p) => p.mesh === obj);
  if (entry) focusPlanet(entry);
});

renderer.domElement.addEventListener('dblclick', (e) => {
  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickableObjects(), false);
  if (hits.length) {
    audio.playZoom();
    const obj = hits[0].object;
    director.focusOn(obj, obj === sunObj ? 6 : 5, obj === sunObj ? 40 : 6);
  }
});

function focusPlanet(entry) {
  audio.playZoom();
  director.focusOn(entry.mesh, 5, 6);
  selected = entry;
  ui.openInfoPanel(entry.data);
}

function selectPlanetById(id) {
  if (id === 'sun') { director.focusOn(sunObj, 6, 40); selected = { id: 'sun', name: 'Matahari' }; ui.openInfoPanel(SUN); return; }
  const entry = system.planets.find((p) => p.data.id === id);
  if (entry) focusPlanet(entry);
}

/* ---------------------------------------------------------------
 * EASTER EGGS
 * ------------------------------------------------------------- */
function triggerEasterEgg(name) {
  if (name === 'konami') spawnUFO();
  if (name === 'nasa') spawnRocket();
  if (name === 'blackhole') openBlackHole();
  if (name === 'braja') goldenGlow();
}

function spawnUFO() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(3, 16, 8), new THREE.MeshStandardMaterial({ color: 0x8fd8ff, metalness: 0.8, roughness: 0.2, emissive: 0x2255aa })
  );
  body.scale.y = 0.35;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })
  );
  dome.position.y = 0.6;
  group.add(body, dome);
  const light = new THREE.PointLight(0x66ffcc, 4, 60);
  group.add(light);
  group.position.set(-260, 60 + Math.random() * 40, -100);
  scene.add(group);
  ui.showEggBanner('👾 Konami Code terdeteksi — UFO melintas!');
  const start = performance.now();
  function anim() {
    const t = (performance.now() - start) / 1000;
    group.position.x = -260 + t * 140;
    group.position.y = 80 + Math.sin(t * 3) * 8;
    group.rotation.y += 0.05;
    if (t < 3.6) requestAnimationFrame(anim); else scene.remove(group);
  }
  anim();
}

function spawnRocket() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 8, 12), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.4 }));
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1, 3, 12), new THREE.MeshStandardMaterial({ color: 0xff5544 }));
  nose.position.y = 5.5;
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.7, 3, 8), new THREE.MeshBasicMaterial({ color: 0xffaa33 }));
  flame.rotation.x = Math.PI; flame.position.y = -5.5;
  group.add(body, nose, flame);
  group.rotation.z = Math.PI / 2.3;
  group.position.set(-300, -80, 60);
  scene.add(group);
  ui.showEggBanner('🚀 "NASA" terdeteksi — roket meluncur!');
  const start = performance.now();
  function anim() {
    const t = (performance.now() - start) / 1000;
    group.position.x = -300 + t * 220;
    group.position.y = -80 + t * 160;
    if (t < 2.6) requestAnimationFrame(anim); else scene.remove(group);
  }
  anim();
}

function openBlackHole() {
  ui.showEggBanner('🕳️ "BLACKHOLE" terdeteksi — portal gravitasi terbuka!');
  const geo = new THREE.SphereGeometry(14, 48, 48);
  const mat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const hole = new THREE.Mesh(geo, mat);
  const ringGeo = new THREE.RingGeometry(15, 30, 64);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xff7733, side: THREE.DoubleSide, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2.2;
  hole.add(ring);
  hole.position.set(0, 0, -180);
  scene.add(hole);
  const savedPos = camera.position.clone();
  const savedTarget = controls.target.clone();
  const start = performance.now();
  controls.enabled = false;
  function anim() {
    const t = (performance.now() - start) / 1000;
    ring.rotation.z += 0.03;
    hole.scale.setScalar(1 + Math.sin(t * 2) * 0.05);
    camera.position.lerp(new THREE.Vector3(0, 5, -120), 0.01);
    if (t < 4) requestAnimationFrame(anim);
    else {
      scene.remove(hole);
      controls.enabled = true;
      director._startTransition(savedPos, savedTarget, 1.5);
    }
  }
  anim();
}

function goldenGlow() {
  ui.showEggBanner('✨ "BRAJA" terdeteksi — seluruh planet berpendar emas!');
  const originals = system.planets.map((p) => p.mesh.material.emissive?.clone());
  system.planets.forEach((p) => {
    p.mesh.material.emissive = new THREE.Color(0xffcc55);
    p.mesh.material.emissiveIntensity = 0.9;
  });
  setTimeout(() => {
    system.planets.forEach((p, i) => { p.mesh.material.emissiveIntensity = 0; });
  }, 3500);
}

/* ---------------------------------------------------------------
 * ANIMATION LOOP
 * ------------------------------------------------------------- */
const internalClock = new THREE.Clock();
let fpsAccum = 0, fpsFrames = 0, fpsDisplay = 60;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(internalClock.getDelta(), 0.1);

  const deltaSimDays = clock.tick(dt);
  updateSolarSystem(system, deltaSimDays);
  updateSatellites(system.planets, deltaSimDays);
  updateAsteroidBelt(belt, deltaSimDays);

  director.tick(dt);

  fpsAccum += dt; fpsFrames++;
  if (fpsAccum >= 0.5) { fpsDisplay = Math.round(fpsFrames / fpsAccum); fpsAccum = 0; fpsFrames = 0; }

  const camAngle = Math.atan2(camera.position.z, camera.position.x);
  ui.updateHUD({
    dateStr: clock.formatDate(settings.get('language')),
    timeStr: clock.formatTime(settings.get('language')),
    fps: fpsDisplay,
    speed: clock.speed,
    paused: clock.paused,
    selectedName: selected?.data?.name || selected?.name || null,
    camDist: Math.round(director.distanceToTarget),
  });
  ui.drawCompass(camAngle);
  ui.drawMinimap(
    system.planets.map((p) => ({ id: p.data.id, angle: p.orbitPivot.rotation.y })),
    selected?.data?.id || selected?.id,
    camAngle
  );

  if (settings.get('bloom')) composer.render(); else renderer.render(scene, camera);
}
animate();

/* Touch gesture affordance handled natively by OrbitControls (pinch/pan/rotate). */
