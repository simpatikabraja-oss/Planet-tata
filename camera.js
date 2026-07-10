import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { easeInOutCubic } from './utils.js';

const DEFAULT_POS = new THREE.Vector3(0, 140, 340);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);

export function createCamera() {
  const camera = new THREE.PerspectiveCamera(
    50, window.innerWidth / window.innerHeight, 0.1, 20000
  );
  camera.position.copy(DEFAULT_POS);
  return camera;
}

export function createControls(camera, domElement) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 3;
  controls.maxDistance = 3500;
  controls.target.copy(DEFAULT_TARGET);
  controls.update();
  return controls;
}

/**
 * Mengelola transisi kamera sinematik (lerp+ease) menuju target/planet,
 * dan status fokus saat ini. Dipanggil setiap frame lewat `tick`.
 */
export class CameraDirector {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;
    this.transition = null; // { fromPos, toPos, fromTarget, toTarget, t, duration }
    this.focusedObject = null;
  }

  focusOn(object3D, distanceMultiplier = 4, minDist = 8) {
    const worldPos = new THREE.Vector3();
    object3D.getWorldPosition(worldPos);
    const radius = object3D.userData.radius || object3D.userData.visualRadius || 5;
    const dist = Math.max(radius * distanceMultiplier, minDist);
    const offset = new THREE.Vector3(dist * 0.6, dist * 0.35, dist * 0.75);
    const toPos = worldPos.clone().add(offset);
    this._startTransition(toPos, worldPos.clone());
    this.focusedObject = object3D;
  }

  resetView() {
    this._startTransition(DEFAULT_POS.clone(), DEFAULT_TARGET.clone());
    this.focusedObject = null;
  }

  _startTransition(toPos, toTarget, duration = 1.2) {
    this.transition = {
      fromPos: this.camera.position.clone(),
      toPos,
      fromTarget: this.controls.target.clone(),
      toTarget,
      t: 0,
      duration,
    };
    this.controls.enabled = false;
  }

  tick(dt) {
    // jika sedang fokus ke objek bergerak (planet), ikuti posisinya
    if (this.focusedObject && !this.transition) {
      const worldPos = new THREE.Vector3();
      this.focusedObject.getWorldPosition(worldPos);
      const delta = worldPos.clone().sub(this.controls.target);
      this.controls.target.add(delta);
      this.camera.position.add(delta);
    }

    if (this.transition) {
      const tr = this.transition;
      tr.t += dt / tr.duration;
      const k = easeInOutCubic(Math.min(tr.t, 1));
      this.camera.position.lerpVectors(tr.fromPos, tr.toPos, k);
      this.controls.target.lerpVectors(tr.fromTarget, tr.toTarget, k);
      if (tr.t >= 1) {
        this.transition = null;
        this.controls.enabled = true;
      }
    }
    this.controls.update();
  }

  get distanceToTarget() {
    return this.camera.position.distanceTo(this.controls.target);
  }
}
