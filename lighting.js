import * as THREE from 'three';

export function createLighting(scene) {
  const sunLight = new THREE.PointLight(0xfff2cf, 3.4, 0, 0.00006);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 6000;
  scene.add(sunLight);

  const ambient = new THREE.AmbientLight(0x1a2440, 0.55);
  scene.add(ambient);

  // fill light lembut dari arah berlawanan agar sisi gelap planet tak hitam pekat
  const fill = new THREE.DirectionalLight(0x2a3a6a, 0.25);
  fill.position.set(-400, 200, -400);
  scene.add(fill);

  const hemi = new THREE.HemisphereLight(0x33406a, 0x05050a, 0.3);
  scene.add(hemi);

  return { sunLight, ambient, fill, hemi };
}
