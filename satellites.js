import * as THREE from 'three';
import { MOONS, SCALE } from './data.js';
import { TAU } from './utils.js';

/**
 * Membuat bulan-bulan untuk setiap planet yang memilikinya dan menempelkannya
 * sebagai child dari orbitPivot planet (bukan mesh planet) agar posisinya
 * relatif terhadap planet tapi tidak ikut rotasi aksial planet.
 */
export function buildSatellites(planetEntries) {
  const allMoons = [];
  for (const p of planetEntries) {
    const moonDataList = MOONS[p.data.id] || [];
    if (!moonDataList.length) continue;

    const moonPivot = new THREE.Object3D();
    p.mesh.parent.add(moonPivot); // sibling dari mesh, child dari orbitPivot
    p.moonPivot = moonPivot;

    const moons = moonDataList.map((md, i) => {
      const moonRadius = Math.max(md.radiusKm * SCALE.RADIUS * 3.2, 0.18); // sedikit diperbesar agar terlihat
      const dist = p.radius * (2 + i * 1.4) * md.distanceFactor * 0.55 + p.radius * 1.5;
      const geo = new THREE.SphereGeometry(moonRadius, 20, 20);
      const mat = new THREE.MeshStandardMaterial({ color: md.color, roughness: 0.9 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const pivot = new THREE.Object3D();
      pivot.rotation.y = Math.random() * TAU;
      pivot.rotation.x = (Math.random() - 0.5) * 0.3;
      mesh.position.x = dist;
      pivot.add(mesh);
      moonPivot.add(pivot);

      return { data: md, mesh, pivot, dist };
    });
    p.moons = moons;
    allMoons.push(...moons);
  }
  return allMoons;
}

export function updateSatellites(planetEntries, deltaSimDays) {
  for (const p of planetEntries) {
    if (!p.moons) continue;
    // moonPivot ikut posisi planet tapi tidak ikut rotasi aksialnya
    p.moonPivot.position.copy(p.mesh.position);
    for (const m of p.moons) {
      const period = Math.abs(m.data.orbitalDays) || 1;
      const dir = m.data.orbitalDays < 0 ? -1 : 1;
      m.pivot.rotation.y += dir * (TAU / period) * deltaSimDays;
      m.mesh.rotation.y += (TAU / period) * deltaSimDays * 2;
    }
  }
}

export function setSatellitesVisible(planetEntries, visible) {
  for (const p of planetEntries) {
    if (p.moonPivot) p.moonPivot.visible = visible;
  }
}
