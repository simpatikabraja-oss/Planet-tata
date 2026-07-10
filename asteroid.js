import * as THREE from 'three';
import { TAU } from './utils.js';

/**
 * Sabuk asteroid antara Mars (~121 unit) dan Jupiter (~342 unit) memakai
 * InstancedMesh agar ribuan objek tetap ringan di-render (1 draw call).
 */
export function createAsteroidBelt(scene, innerR = 140, outerR = 300, count = 1800) {
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x8a7f70, roughness: 1, flatShading: true });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const items = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * TAU;
    const radius = innerR + Math.random() * (outerR - innerR);
    const yOff = (Math.random() - 0.5) * 6;
    const scale = 0.25 + Math.random() * 1.1;
    const speed = (0.15 + Math.random() * 0.25) * (Math.random() < 0.5 ? 1 : -0.2);
    const spin = new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize();
    items.push({ angle, radius, yOff, scale, speed, spin, rot: Math.random() * TAU });
    dummy.position.set(Math.cos(angle) * radius, yOff, Math.sin(angle) * radius);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  scene.add(mesh);

  return { mesh, items, dummy, count };
}

export function updateAsteroidBelt(belt, deltaSimDays) {
  const { mesh, items, dummy } = belt;
  const step = deltaSimDays * 0.02; // gerak lambat, bukan skala orbit planet
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    it.angle += step * it.speed;
    it.rot += step * 2;
    dummy.position.set(Math.cos(it.angle) * it.radius, it.yOff, Math.sin(it.angle) * it.radius);
    dummy.rotation.set(it.rot * it.spin.x, it.rot * it.spin.y, it.rot * it.spin.z);
    dummy.scale.setScalar(it.scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

export function setAsteroidBeltVisible(belt, visible) {
  belt.mesh.visible = visible;
}
