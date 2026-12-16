// Every renderable shot lives here. A shot returns { scene, camera, post, overlay }.
import * as THREE from 'three';
import { addLights, cam } from './stage.js';
import { CAST, pose, face, slipper as slipperProp } from './characters.js';
import { mat, mesh, blob } from './kit.js';
import { SETS } from './sets.js';
import * as P from './props.js';

export const PROPS = {
  bone: () => P.bone(1.4), goat: () => P.goat(), basket: () => P.marketBasket(1), pot: () => P.soupPot(7), potEmpty: () => P.soupPot(0),
  potSlippers: () => { const g = P.soupPot(0); for (let i = 0; i < 6; i++) { const b = mesh(new THREE.BoxGeometry(0.07, 0.03, 0.08), mat('#2f6fd6'), [Math.cos(i) * 0.12, 0.23, Math.sin(i * 1.7) * 0.12], [0, i, 0]); g.add(b); } return g; },
  chicken: () => P.chicken(), plasticChair: () => P.plasticChair(), slipper: () => slipperProp('#2f6fd6', '#f2f2f2', 1.4),
  meat: () => mesh(new THREE.DodecahedronGeometry(0.06, 0), mat('#6b3418'), [0, 0, 0], [0.3, 0.5, 0], [1.2, 0.8, 1]),
  sweet: () => { const g = new THREE.Group(); g.add(mesh(new THREE.IcosahedronGeometry(0.04, 0), mat('#ff3a5a', { rough: 0.3 }))); g.add(mesh(new THREE.ConeGeometry(0.03, 0.05, 4), mat('#ff3a5a'), [0.06, 0, 0], [0, 0, Math.PI / 2])); g.add(mesh(new THREE.ConeGeometry(0.03, 0.05, 4), mat('#ff3a5a'), [-0.06, 0, 0], [0, 0, -Math.PI / 2])); return g; },
  phone: () => { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.16, 0.012, 0.3), mat('#151515', { rough: 0.3 }))); g.add(mesh(new THREE.PlaneGeometry(0.14, 0.27), new THREE.MeshBasicMaterial({ color: '#6fb6ff' }), [0, 0.007, 0], [-Math.PI / 2, 0, 0])); return g; },
  rag: () => mesh(blob(0.2, 0.06, 0.16, { round: 0.5, seg: 2, seed: 3 }), mat('#f2c418')), redSlipper: () => slipperProp('#d8382c', '#ffffff', 1.7), jerrycan: () => P.jerrycan(),
  gwagon: () => P.gWagon(), corolla: () => P.corolla(), spray: () => P.sprayCan(), spoon: () => P.spoon(), mist: () => P.mist(),
  naira: () => { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.16, 0.005, 0.08), mat('#c9a35a'))); g.add(mesh(lowSphereSafe(), mat('#ff3a5a'), [0.12, 0.02, 0])); return g; },
  smoke: () => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.35 + (i % 3) * 0.12, 0), new THREE.MeshStandardMaterial({ color: '#f4f0ea', transparent: true, opacity: 0.55, flatShading: true, roughness: 1, depthWrite: false }), [Math.cos(i * 0.7) * 0.5, 0.3 + (i % 4) * 0.25, Math.sin(i * 1.3) * 0.4], [i, i, 0], 1, false); g.add(m); } return g; },
};
function lowSphereSafe() { return new THREE.IcosahedronGeometry(0.03, 0); }


function backdrop(scene, color = '#efe5d6', floor = '#e3d3bd') {
  // curved cyclorama so characters sit on a soft studio sweep
  const shape = new THREE.Shape();
  const g = new THREE.PlaneGeometry(40, 20, 1, 1);
  const f = mesh(new THREE.PlaneGeometry(40, 30), mat(floor, { flat: false, rough: 0.95 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  f.castShadow = false;
  scene.add(f);
  const curve = new THREE.CylinderGeometry(4, 4, 40, 24, 1, true, Math.PI, Math.PI / 2);
  const c = mesh(curve, mat(floor, { flat: false, rough: 0.95, side: THREE.BackSide }), [0, 4, -6], [0, 0, Math.PI / 2]);
  c.castShadow = false;
  scene.add(c);
  const wall = mesh(new THREE.PlaneGeometry(40, 20), mat(color, { flat: false, rough: 0.95 }), [0, 13.9, -10]);
  wall.castShadow = false;
  scene.add(wall);
  scene.background = new THREE.Color(color);
  scene.fog = new THREE.Fog(color, 14, 30);
}

export const SHOTS = {
  // generic story shot: a set + actors + props + camera
  set(p) {
    const scene = new THREE.Scene();
    const S = SETS[p.set]();
    scene.add(S.group);
    const preset = p.lights || { poorHouse: 'warm', parlour: 'warm', mansion: 'mansion', cave: 'cave', street: 'outdoor', compound: 'outdoor' }[p.set];
    addLights(scene, preset, { keyPos: p.keyPos || ((p.set === 'poorHouse' || p.set === 'parlour') ? [-2.5, 6, 5] : [3, 7, 5]), fires: S.fires, shadowSize: 8 });
    if (p.set === 'cave') { scene.background = new THREE.Color('#0d0505'); scene.fog = new THREE.Fog('#1a0606', 7, 16); }
    if (p.set === 'street' || p.set === 'compound') { scene.background = new THREE.Color('#bfe3ff'); scene.fog = new THREE.Fog('#d8eefc', 25, 60); }
    const at = (a) => (typeof a.at === 'string' ? S.marks[a.at] : a.at) || [0, 0, 0];
    for (const a of p.actors || []) {
      const ch = CAST[a.who](a.opts || {});
      if (a.pose) pose(ch, a.pose);
      if (a.expr) face(ch, a.expr);
      const [x, y, z] = at(a); const [dx = 0, dy = 0, dz = 0] = a.off || [];
      ch.position.set(x + dx, y + dy, z + dz);
      ch.rotation.y = a.faceCam ? Math.atan2(p.cam[0] - ch.position.x, p.cam[2] - ch.position.z) + (a.rot || 0) : (a.rot || 0);
      if (a.tilt) ch.rotation.z = a.tilt;
      if (a.lean) ch.rotation.x = a.lean;
      if (a.scale) ch.scale.setScalar(a.scale);
      if (a.headTurn) ch.userData.rig.head.rotation.y = a.headTurn;
      if (a.headTilt) ch.userData.rig.head.rotation.z = a.headTilt;
      if (a.hold) {
        const pr = PROPS[a.hold.prop](); const hand = ch.userData.rig[a.hold.side === 'L' ? 'armL' : 'armR'].userData.hand;
        pr.position.set(...(a.hold.pos || [0, -0.05, 0.06])); pr.rotation.set(...(a.hold.rot || [0, 0, 0])); if (a.hold.scale) pr.scale.setScalar(a.hold.scale);
        hand.add(pr);
      }
      if (a.onHead) { const pr = PROPS[a.onHead](); const hd = ch.userData.rig.head; pr.position.set(0, hd.userData.dims[1] * 0.5 + (a.onHeadY ?? 0.12), 0); hd.add(pr); }
      if (a.hide) a.hide.forEach(n => { const o = ch.getObjectByName(n); if (o) o.visible = false; });
      if (a.lie) { // lying on the back, length along the group's +x
        const wrap = new THREE.Group();
        ch.position.set(0, 0, 0); ch.rotation.set(-Math.PI / 2, 0, 0);
        const inner = new THREE.Group(); inner.add(ch); inner.rotation.y = Math.PI / 2;
        wrap.add(inner); wrap.position.set(x + dx, (a.lieY ?? 0.22), z + dz); wrap.rotation.y = a.rot || 0;
        scene.add(wrap);
        continue;
      }
      scene.add(ch);
    }
    for (const pr of p.props || []) {
      const o = PROPS[pr.type](); const [x, y, z] = typeof pr.at === 'string' ? S.marks[pr.at] : pr.at;
      o.position.set(x, y, z); o.rotation.y = pr.rot || 0; if (pr.scale) o.scale.setScalar(pr.scale); scene.add(o);
    }
    if (p.hidePot) { const pot = S.group.getObjectByName('pot'); if (pot) pot.visible = false; }
    if (p.lightsOff) scene.traverse(o => { if (o.isPointLight && p.set === 'poorHouse') o.intensity = 0; });
    const camera = cam(p.cam, p.look, p.fov || 45);
    const post = { aoRadius: 0.35, exposure: p.exposure ?? (p.set === 'cave' ? 1.15 : 1.05), ...(p.set === 'cave' ? { bloom: 0.4, bloomThreshold: 0.82 } : {}), ...(p.set === 'mansion' ? { bloom: 0.25, bloomThreshold: 0.9 } : {}), ...(p.post || {}) };
    return { scene, camera, post, overlay: p.overlay || [] };
  },

  // the whole cast in one row
  lineup(p) {
    const scene = new THREE.Scene();
    backdrop(scene);
    addLights(scene, 'studio', { keyPos: [3, 7, 6], shadowSize: 7 });
    const order = p.order || ['witch', 'papa', 'mama', 'chidi', 'tobi', 'madam', 'chief', 'babaJuju'];
    const spacing = p.spacing || 1.25;
    const overlay = [];
    order.forEach((k, i) => {
      const ch = CAST[k](p.opts?.[k] || {});
      const x = (i - (order.length - 1) / 2) * spacing;
      ch.position.set(x, 0, (k === 'chidi' || k === 'tobi') ? 0.5 : 0);
      ch.rotation.y = p.turn ? (x > 0 ? -0.18 : 0.18) : 0;
      scene.add(ch);
      const L = p.labels?.[k];
      if (L) {
        overlay.push({ type: 'tag', text: L[0], sub: L[1], badge: L[2], kind: L[3], at3: [x, -0.08, ch.position.z + 0.3], size: p.tagSize || 0.22 });
      }
    });
    if (p.title) overlay.push({ type: 'title', text: p.title, sub: p.subtitle, size: p.titleSize || 0.5 });
    const camera = cam(p.camPos || [0, 1.5, 10.5], p.look || [0, 1.05, 0], p.fov || 32);
    return { scene, camera, post: { aoRadius: 0.4, exposure: 1.08 }, overlay };
  },

  // single character, hero portrait (for sheets)
  portrait(p) {
    const scene = new THREE.Scene();
    backdrop(scene, p.bg, p.floor);
    addLights(scene, 'studio', { keyPos: [2.5, 6, 6] });
    const ch = CAST[p.who](p.opts || {});
    if (p.expr) face(ch, p.expr);
    if (p.pose) pose(ch, p.pose);
    ch.rotation.y = p.turn ?? 0.25;
    scene.add(ch);
    if (p.dark) { scene.children.filter(o => o.isLight).forEach(l => { if (l.isHemisphereLight) l.intensity = 1.2; }); const rimR = new THREE.DirectionalLight('#ff5a3a', 1.6); rimR.position.set(-3, 3, -3); scene.add(rimR); }
    const box = new THREE.Box3().setFromObject(ch);
    const hgt = box.max.y;
    const fov = p.fov || 30, fovR = fov * Math.PI / 180;
    const dist = (hgt / (p.fill || 0.7)) / (2 * Math.tan(fovR / 2));
    const az = p.camAz ?? 0.1;
    const lookY = hgt * (p.lookY ?? 0.56);
    const camera = cam(p.camPos || [Math.sin(az) * dist, lookY + (p.camUp ?? 0.25), Math.cos(az) * dist], [0, lookY, 0], fov);
    return { scene, camera, post: { aoRadius: 0.3, exposure: p.exposure ?? 1.08 }, overlay: p.overlay || [] };
  },

  // expression sheet: same character, many faces (orthographic so rows never overlap)
  expressions(p) {
    const scene = new THREE.Scene();
    backdrop(scene, '#f6e6cf', '#edd6b8');
    addLights(scene, 'studio', { keyPos: [2, 6, 7] });
    const exprs = p.exprs || ['chill', 'shock', 'angry', 'cry', 'happy', 'sly', 'worried', 'scream'];
    const cols = 4, rowH = 2.15, colW = 1.15;
    const overlay = [];
    exprs.forEach((e, i) => {
      const ch = CAST[p.who || 'chidi']({ expr: e });
      const c = i % cols, r = Math.floor(i / cols);
      const y = (1 - r) * rowH;
      ch.position.set((c - (cols - 1) / 2) * colW, y, 0);
      ch.rotation.y = 0.15;
      scene.add(ch);
      if (y > 0 && c === 0) scene.add(mesh(new THREE.BoxGeometry(cols * colW + 0.3, 0.1, 1.2), mat('#d9b98e'), [0, y - 0.05, 0]));
      overlay.push({ type: 'tag', text: e.toUpperCase(), sub: (p.notes || {})[e] || '', at3: [ch.position.x, y - 0.12, 0.6], size: 0.2 });
    });
    if (p.title) overlay.push({ type: 'title', text: p.title, sub: p.subtitle, size: 0.42 });
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    camera.userData.orthoH = p.orthoH || 2.6;
    camera.position.set(1.2, 2.7, 12); camera.lookAt(0, 2.0, 0);
    camera.position.y += 0; camera.updateMatrixWorld();
    camera.userData.look = [0, 1.25, 0];
    return { scene, camera, post: { aoRadius: 0.3, exposure: 1.08 }, overlay };
  },
};
