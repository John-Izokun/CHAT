// Renderer + lighting presets tuned to the warm "toy sitcom" look:
// soft key light, warm bounce, ambient occlusion, neutral tone mapping.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

let renderer;
export function getRenderer(w, h) {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.getElementById('frame').prepend(renderer.domElement);
  }
  renderer.setPixelRatio(1);
  renderer.setSize(w, h);
  document.getElementById('frame').style.width = w + 'px';
  document.getElementById('frame').style.height = h + 'px';
  return renderer;
}

export function addLights(scene, preset = 'warm', o = {}) {
  const L = [];
  if (preset === 'warm' || preset === 'studio' || preset === 'mansion') {
    const sky = preset === 'mansion' ? '#fffaf0' : '#fff6ea';
    L.push(new THREE.HemisphereLight(sky, preset === 'studio' ? '#b8a898' : '#9a7558', preset === 'studio' ? 1.7 : 1.5));
    const key = new THREE.DirectionalLight('#ffecd6', preset === 'studio' ? 2.3 : 2.1);
    key.position.set(...(o.keyPos || [3.5, 6, 4.5]));
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    const sc = key.shadow.camera; sc.left = sc.bottom = -(o.shadowSize || 6); sc.right = sc.top = (o.shadowSize || 6); sc.near = 0.5; sc.far = 40;
    key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 6;
    if (o.keyTarget) { key.target.position.set(...o.keyTarget); scene.add(key.target); }
    L.push(key);
    const fill = new THREE.DirectionalLight('#dfe8ff', 0.55); fill.position.set(-4, 3, 2); L.push(fill);
    const rim = new THREE.DirectionalLight('#fff0d8', 0.7); rim.position.set(-1, 4, -5); L.push(rim);
  } else if (preset === 'cave') {
    L.push(new THREE.HemisphereLight('#8a4a3a', '#1a0606', 1.1));
    L.push(new THREE.AmbientLight('#3a1a14', 0.6));
    const fillF = new THREE.DirectionalLight('#ffd9c2', 0.9); fillF.position.set(-1, 3, 6); L.push(fillF);
    const key = new THREE.DirectionalLight('#ff7a4a', 1.0); key.position.set(2, 5, 4); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera; sc.left = sc.bottom = -6; sc.right = sc.top = 6;
    key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
    L.push(key);
    (o.fires || [[0, 0.8, 1.2]]).forEach(p => {
      const f = new THREE.PointLight('#ff4d1a', o.fireIntensity ?? 4.5, 9, 1.6);
      f.position.set(...p); L.push(f);
    });
    const front = new THREE.PointLight('#ff9a6a', 1.5, 8, 1.5); front.position.set(0, 1.8, 3.5); L.push(front);
  } else if (preset === 'outdoor') {
    L.push(new THREE.HemisphereLight('#dff0ff', '#a88d66', 1.5));
    const sun = new THREE.DirectionalLight('#fff0d0', 2.6); sun.position.set(6, 10, 5); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -14; sc.right = sc.top = 14; sc.far = 60;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
    L.push(sun);
  }
  L.forEach(l => scene.add(l));
  return L;
}

export function render(scene, camera, w, h, post = {}) {
  const r = getRenderer(w, h);
  r.toneMappingExposure = post.exposure ?? 1.0;
  if (!camera.isOrthographicCamera) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const composer = new EffectComposer(r);
  composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  if (post.ao !== false) {
    const ao = new GTAOPass(scene, camera, w, h);
    ao.output = GTAOPass.OUTPUT.Default;
    ao.blendIntensity = post.aoStrength ?? 0.85;
    ao.updateGtaoMaterial({ radius: post.aoRadius ?? 0.35, distanceExponent: 1.5, thickness: 1, scale: 1, samples: 16 });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
    composer.addPass(ao);
  }
  if (post.dof) {
    composer.addPass(new BokehPass(scene, camera, { focus: post.dof.focus, aperture: post.dof.aperture ?? 0.002, maxblur: post.dof.maxblur ?? 0.006 }));
  }
  if (post.bloom) composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), post.bloom, 0.5, post.bloomThreshold ?? 0.85));
  composer.addPass(new OutputPass());
  composer.render();
  composer.dispose();
}

export function dispose(scene) {
  scene.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) [].concat(o.material).forEach(m => { m.map?.dispose(); m.dispose(); });
  });
}

export function cam(pos, look, fov = 40) {
  const c = new THREE.PerspectiveCamera(fov, 1, 0.05, 200);
  c.position.set(...pos); c.lookAt(new THREE.Vector3(...look));
  return c;
}
