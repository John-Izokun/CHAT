// Cast of "Oga Pikin" — original low-poly Naija characters.
import * as THREE from 'three';
import { blob, lowCyl, lowSphere, mat, mesh, group, ankara, patternTex, setFace, surfacePoint, headMesh } from './kit.js';

export const shade = (hex, l = 0, s = 0) => '#' + new THREE.Color(hex).offsetHSL(0, s, l).getHexString();
const GOLD = () => mat('#f0b93a', { rough: 0.3, metal: 0.75 });
const CORAL = () => mat('#d8462a', { rough: 0.35 });
const BLACK = () => mat('#1d1c20');

function stick(head, obj, x, y, lift = 0) {
  const { point, normal } = surfacePoint(head, x, y);
  obj.position.copy(point).addScaledVector(normal, lift);
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
  head.add(obj);
  return obj;
}

function addNose(head, skin, s = 1, y = -0.035) {
  const n = mesh(blob(0.08 * s, 0.07 * s, 0.07 * s, { round: 0.55, seg: 2, jitter: 0.006, seed: 4 }), mat(shade(skin, -0.04)));
  return stick(head, n, 0, y, 0.018 * s);
}

function addEars(head, skin, s = 1) {
  const [w] = head.userData.dims;
  for (const sx of [-1, 1]) {
    head.add(mesh(blob(0.06 * s, 0.11 * s, 0.08 * s, { round: 0.6, seg: 2, seed: 9 }), mat(shade(skin, -0.03)), [sx * w * 0.49, -0.02, 0]));
  }
}

// ---------- accessories ----------
export function necklace(r = 0.13, n = 14, beadMat = GOLD(), bead = 0.022, pendant = true, arc = Math.PI * 0.9) {
  // lies on the chest: place the group at the front surface of the torso
  const g = group('necklace');
  for (let i = 0; i < n; i++) {
    const a = -arc / 2 + (arc * i) / (n - 1);
    g.add(mesh(new THREE.IcosahedronGeometry(bead, 0), beadMat, [Math.sin(a) * r, -Math.cos(a) * r * 0.7, Math.cos(a) * 0.02]));
  }
  if (pendant) g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 8), GOLD(), [0, -r * 0.75, 0.025], [Math.PI / 2, 0, 0]));
  return g;
}

export function cowries(r = 0.15, n = 12) {
  const g = group('cowries');
  const cm = mat('#f3ead2', { rough: 0.4 });
  const slit = mat('#3a2a1a');
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * 0.45 + (Math.PI * 0.9 * i) / (n - 1);
    const c = group('cowrie', [
      mesh(lowSphere(0.026, 0), cm, [0, 0, 0], [0, 0, 0], [0.8, 1.15, 0.55]),
      mesh(new THREE.BoxGeometry(0.006, 0.04, 0.01), slit, [0, 0, 0.013]),
    ], [Math.sin(a) * r, -Math.cos(a) * r * 0.7, Math.cos(a) * 0.02]);
    g.add(c);
  }
  return g;
}

export function sunglasses(w = 0.42, lens = '#121216') {
  const lm = mat(lens, { rough: 0.15, metal: 0.4 });
  return group('shades', [
    mesh(blob(w * 0.42, w * 0.24, 0.03, { round: 0.5, seg: 2, jitter: 0 }), lm, [-w * 0.24, 0, 0]),
    mesh(blob(w * 0.42, w * 0.24, 0.03, { round: 0.5, seg: 2, jitter: 0 }), lm, [w * 0.24, 0, 0]),
    mesh(new THREE.BoxGeometry(w * 0.12, 0.02, 0.02), GOLD(), [0, w * 0.06, 0]),
  ]);
}

export function slipper(color = '#2f6fd6', strap = '#f2f2f2', s = 1) {
  return group('slipper', [
    mesh(blob(0.11 * s, 0.03 * s, 0.27 * s, { round: 0.5, seg: 2, jitter: 0.004 }), mat(color)),
    mesh(new THREE.TorusGeometry(0.045 * s, 0.012 * s, 4, 8, Math.PI), mat(strap), [0, 0.012 * s, 0.03 * s], [0, Math.PI / 2, 0]),
  ]);
}

export function igbaleBroom(len = 0.75) {
  const g = group('broom');
  const sm = mat('#c9a35a');
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, r = 0.02 + (i % 3) * 0.008;
    const fan = 0.08 + (i % 4) * 0.02;
    const st = mesh(new THREE.CylinderGeometry(0.004, 0.006, len, 3), sm, [Math.cos(a) * r, 0, Math.sin(a) * r], [Math.sin(a) * fan, 0, -Math.cos(a) * fan], 1, false);
    g.add(st);
  }
  g.add(mesh(lowCyl(0.04, 0.04, 0.09, 8), mat('#8b1d1d'), [0, len * 0.32, 0]));
  return g;
}

export function owl() {
  const body = mat('#7b5a3c'), belly = mat('#d8c3a0'), beak = mat('#e3a82b');
  const g = group('owl', [
    mesh(blob(0.18, 0.22, 0.16, { round: 0.7, seg: 2, seed: 21 }), body, [0, 0.11, 0]),
    mesh(blob(0.11, 0.14, 0.05, { round: 0.6, seg: 2 }), belly, [0, 0.09, 0.07]),
    mesh(blob(0.17, 0.13, 0.14, { round: 0.6, seg: 2, seed: 22 }), body, [0, 0.27, 0]),
    mesh(new THREE.ConeGeometry(0.025, 0.06, 4), body, [-0.06, 0.35, 0], [0, 0, 0.3]),
    mesh(new THREE.ConeGeometry(0.025, 0.06, 4), body, [0.06, 0.35, 0], [0, 0, -0.3]),
    mesh(new THREE.ConeGeometry(0.018, 0.04, 4), beak, [0, 0.25, 0.08], [Math.PI / 2 + 0.6, 0, 0]),
  ]);
  for (const sx of [-1, 1]) {
    g.add(mesh(new THREE.CircleGeometry(0.035, 10), new THREE.MeshBasicMaterial({ color: '#ffd23a' }), [sx * 0.04, 0.28, 0.072]));
    g.add(mesh(new THREE.CircleGeometry(0.016, 8), new THREE.MeshBasicMaterial({ color: '#111' }), [sx * 0.04, 0.28, 0.074]));
  }
  return g;
}

export function calabash(s = 1, color = '#c9893a') {
  const pts = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(Math.sin(t * Math.PI * 0.62) * 0.12 * s + 0.001, -0.03 * s + t * 0.11 * s)); }
  const g = new THREE.LatheGeometry(pts.reverse(), 10);
  const m = mesh(g, mat(color, { side: THREE.DoubleSide }));
  m.rotation.x = Math.PI; m.position.y = 0.08 * s;
  return group('calabash', [m, mesh(new THREE.CircleGeometry(0.105 * s, 10), mat('#3a1a0e'), [0, 0.079 * s, 0], [-Math.PI / 2, 0, 0])]);
}

export function irukere(len = 0.35) {
  const tuft = mat('#efe7d8');
  const g = group('irukere', [mesh(lowCyl(0.02, 0.024, len * 0.45, 6), GOLD(), [0, 0, 0])]);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    g.add(mesh(new THREE.ConeGeometry(0.018, len, 4), tuft, [Math.cos(a) * 0.012, len * 0.6, Math.sin(a) * 0.012], [Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18]));
  }
  return g;
}

export function handbag(color = '#f4c9d6') {
  return group('handbag', [
    mesh(blob(0.26, 0.2, 0.12, { round: 0.25, seg: 2, jitter: 0.003 }), mat(color, { rough: 0.45 }), [0, -0.12, 0]),
    mesh(new THREE.TorusGeometry(0.07, 0.012, 4, 10, Math.PI), GOLD(), [0, -0.02, 0]),
    mesh(new THREE.BoxGeometry(0.06, 0.03, 0.02), GOLD(), [0, -0.06, 0.065]),
  ]);
}

export function phone(color = '#151515') {
  return group('phone', [
    mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), mat(color, { rough: 0.3, metal: 0.4 })),
    mesh(new THREE.PlaneGeometry(0.065, 0.135), new THREE.MeshBasicMaterial({ color: '#5aa7ff' }), [0, 0, 0.007]),
  ]);
}

export function feedingBottle(gold = false) {
  return group('bottle', [
    mesh(lowCyl(0.04, 0.04, 0.12, 8), gold ? GOLD() : mat('#eaf6ff', { opacity: 0.85, rough: 0.2 })),
    mesh(lowCyl(0.035, 0.035, 0.07, 8), mat('#fffaf0'), [0, -0.02, 0]),
    mesh(new THREE.ConeGeometry(0.02, 0.05, 6), mat('#e8b77d'), [0, 0.085, 0]),
  ]);
}

export function feathers(colors = ['#f6f2ea', '#161616', '#b3201a']) {
  const g = group('feathers');
  colors.concat(colors).forEach((c, i) => {
    const f = mesh(blob(0.045, 0.3, 0.012, { round: 0.6, seg: 2, jitter: 0.004, seed: 30 + i }), mat(c), [(i - 2.5) * 0.06, 0.14, -0.02], [-0.15, 0, (i - 2.5) * 0.18]);
    g.add(f);
  });
  return g;
}

// ---------- bodies ----------
function arm(len, thick, sleeveMat, skinMat, hand, sleeveLen, seed = 1) {
  const pivot = group('arm');
  if (sleeveLen > 0) pivot.add(mesh(blob(thick * 1.35, sleeveLen, thick * 1.35, { round: 0.4, seed }), sleeveMat, [0, -sleeveLen / 2 + thick * 0.25, 0]));
  pivot.add(mesh(blob(thick, len, thick, { round: 0.35, seed: seed + 1 }), skinMat, [0, -len / 2, 0]));
  const h = mesh(blob(hand, hand * 1.1, hand * 0.8, { round: 0.45, seed: seed + 2, jitter: 0.01 }), skinMat, [0, -len - hand * 0.4, 0]);
  h.name = 'hand';
  pivot.add(h);
  pivot.userData.hand = h;
  return pivot;
}

export function pose(ch, name) {
  const { armL, armR, head, torso } = ch.userData.rig;
  armL.rotation.set(0, 0, 0.12); armR.rotation.set(0, 0, -0.12);
  const P = {
    idle: () => {},
    armsUp: () => { armL.rotation.z = 2.3; armR.rotation.z = -2.3; },
    shrug: () => { armL.rotation.set(-0.3, 0, 1.0); armR.rotation.set(-0.3, 0, -1.0); },
    akimbo: () => { armL.rotation.set(0, 0, 0.7); armR.rotation.set(0, 0, -0.7); },
    slipper: () => { armR.rotation.set(-0.6, 0, -2.5); armL.rotation.set(0, 0, 0.65); },
    point: () => { armR.rotation.set(-1.45, 0, -0.2); },
    hold: () => { armR.rotation.set(-0.9, 0, -0.15); armL.rotation.set(-0.9, 0, 0.15); },
    holdR: () => { armR.rotation.set(-0.9, 0, -0.2); },
    holdL: () => { armL.rotation.set(-0.9, 0, 0.2); },
    wave: () => { armR.rotation.set(0, 0, -2.6); },
    cast: () => { armL.rotation.set(-1.2, 0, 0.6); armR.rotation.set(-1.2, 0, -0.6); },
    fists: () => { armL.rotation.set(-0.5, 0, 0.5); armR.rotation.set(-0.5, 0, -0.5); },
    phoneEar: () => { armR.rotation.set(-0.25, 0, -2.95); },
    phoneFace: () => { armR.rotation.set(-1.25, 0, 0.35); },
    stir: () => { armR.rotation.set(-1.0, 0, -0.05); },
    belly: () => { armL.rotation.set(-0.75, 0, -0.25); armR.rotation.set(-0.75, 0, 0.25); },
    wipe: () => { armR.rotation.set(-1.1, 0, 0.1); armL.rotation.set(-0.4, 0, 0.3); },
    spray: () => { armR.rotation.set(-1.9, 0, -0.3); },
    push: () => { armL.rotation.set(-1.45, 0, 0.1); armR.rotation.set(-1.45, 0, -0.1); },
    clap: () => { armL.rotation.set(-1.3, 0, -0.35); armR.rotation.set(-1.3, 0, 0.35); },
    think: () => { armR.rotation.set(-1.9, 0, 0.55); },
    present: () => { armL.rotation.set(-0.7, 0, 0.9); armR.rotation.set(-0.7, 0, -0.9); },
    sofaArms: () => { armL.rotation.set(-0.35, 0, 0.55); armR.rotation.set(-0.35, 0, -0.55); },
  };
  (P[name] || P.idle)();
  ch.userData.pose = name;
  return ch;
}

export function face(ch, f) {
  const base = ch.userData.faceBase || {};
  setFace(ch.userData.rig.head, { ...base, ...(typeof f === 'string' ? { expr: f } : f) });
  return ch;
}

/** Baby body (big head, mitten hands, paw feet) */
function babyBase(o) {
  const { skin = '#8a5434', tee = '#1d1c20', diaper = mat('#ffd23f'), seed = 1 } = o;
  const S = mat(skin);
  const root = group('baby');
  // feet + legs
  for (const sx of [-1, 1]) {
    const foot = group('foot', [
      mesh(blob(0.17, 0.1, 0.22, { round: 0.5, seed: seed + 3, flatBottom: true }), S, [0, 0.05, 0.02]),
    ]);
    for (let t = -1; t <= 1; t++) foot.add(mesh(blob(0.05, 0.05, 0.05, { round: 0.6, seg: 2 }), mat(shade(skin, -0.03)), [t * 0.05, 0.05, 0.13]));
    foot.position.x = sx * 0.12;
    root.add(foot);
    root.add(mesh(blob(0.13, 0.14, 0.14, { round: 0.5, seed: seed + 4 }), S, [sx * 0.12, 0.14, 0]));
  }
  const nappy = mesh(blob(0.48, 0.24, 0.38, { round: 0.45, seed: seed + 5 }), diaper, [0, 0.27, 0]);
  nappy.name = 'diaper';
  root.add(nappy);
  root.add(mesh(blob(0.47, 0.06, 0.37, { round: 0.4, seed: seed + 6 }), mat('#f7f3ea'), [0, 0.385, 0]));
  const teeM = typeof tee === 'string' ? mat(tee) : tee;
  const torso = mesh(blob(0.44, 0.3, 0.33, { round: 0.42, seed: seed + 7, taperTop: 0.08 }), teeM, [0, 0.55, 0]);
  torso.name = 'torso';
  root.add(torso);
  const armL = arm(0.13, 0.09, teeM, S, 0.12, 0.1, seed + 8); armL.position.set(0.26, 0.66, 0); armL.name = 'armL';
  const armR = arm(0.13, 0.09, teeM, S, 0.12, 0.1, seed + 9); armR.position.set(-0.26, 0.66, 0); armR.name = 'armR';
  root.add(armL, armR);
  const head = headMesh(0.66, 0.6, 0.56, S, { seed: seed + 10, round: 0.52, taperTop: 0.06, taperBottom: 0 });
  head.position.set(0, 0.97, 0.01);
  root.add(head);
  addNose(head, skin, 1, -0.04);
  addEars(head, skin);
  root.userData.rig = { armL, armR, head, torso };
  return root;
}

/** Adult body. dress: material for a long wrapper/skirt instead of trousers. */
function adultBase(o) {
  const { skin, shirt, pants, shoes = mat('#2b2b2b'), belly = 0, hips = 0, seed = 1,
          headW = 0.62, headH = 0.62, headD = 0.54, torsoW = 0.6, torsoH = 0.64, legLen = 0.7,
          sleeveLen = 0.18, dress = null, shortsLen = 0, neck = true, shoeColor, headRound = 0.44 } = o;
  const S = mat(skin);
  const root = group('adult');
  const shoeM = shoeColor ? mat(shoeColor) : shoes;
  const sit = o.sit || 0; // seat height: builds bent legs (thighs forward, shins down)
  const legTop = sit ? sit : 0.08 + legLen;
  if (sit && !dress) {
    for (const sx of [-1, 1]) {
      const shoe = mesh(blob(0.22, 0.08, 0.32, { round: 0.4, seed: seed + 1, flatBottom: true }), shoeM, [sx * 0.15, 0.04, 0.6]);
      shoe.name = 'shoe';
      root.add(shoe);
      root.add(mesh(blob(0.26, 0.25, 0.6, { round: 0.32, seed: seed + 3 }), pants, [sx * 0.15, legTop - 0.02, 0.24]));
      const shin = legTop - 0.12;
      root.add(mesh(blob(0.17, shin, 0.18, { round: 0.3, seed: seed + 2 }), shortsLen ? S : pants, [sx * 0.15, 0.06 + shin / 2, 0.5]));
    }
    root.add(mesh(blob(torsoW * 0.98 + hips, 0.3, 0.42 + hips * 0.4, { round: 0.35, seed: seed + 4 }), pants, [0, legTop + 0.08, 0.02]));
  } else if (!dress) {
    for (const sx of [-1, 1]) {
      const shoe = mesh(blob(0.22, 0.08, 0.32, { round: 0.4, seed: seed + 1, flatBottom: true }), shoeM, [sx * 0.14, 0.04, 0.04]);
      shoe.name = 'shoe';
      root.add(shoe);
      if (shortsLen) {
        const skinLen = legLen - shortsLen + 0.06;
        root.add(mesh(blob(0.17, skinLen, 0.18, { round: 0.3, seed: seed + 2 }), S, [sx * 0.14, 0.06 + skinLen / 2, 0]));
        root.add(mesh(blob(0.25, shortsLen + 0.06, 0.26, { round: 0.3, seed: seed + 3 }), pants, [sx * 0.14, legTop - shortsLen / 2 + 0.03, 0]));
      } else {
        root.add(mesh(blob(0.21, legLen + 0.04, 0.22, { round: 0.3, seed: seed + 2 }), pants, [sx * 0.14, 0.06 + legLen / 2 + 0.02, 0]));
      }
    }
    root.add(mesh(blob(torsoW * 0.98 + hips, 0.3, 0.38 + hips * 0.4, { round: 0.35, seed: seed + 4 }), pants, [0, legTop + 0.08, 0]));
  } else {
    for (const sx of [-1, 1]) root.add(mesh(blob(0.18, 0.07, 0.28, { round: 0.4, seed: seed + 1, flatBottom: true }), shoeM, [sx * 0.12, 0.035, 0.1]));
    const skirtH = legTop + 0.2;
    const skirt = mesh(blob(torsoW + hips + 0.08, skirtH, 0.44 + hips * 0.5, { round: 0.3, seed: seed + 5, taperTop: 0.26, taperBottom: 0.0 }), dress, [0, 0.04 + skirtH / 2, 0]);
    skirt.name = 'wrapper';
    root.add(skirt);
  }
  const torsoY = legTop + 0.1 + torsoH / 2;
  const torsoD = 0.38;
  // one sculpted torso; the belly is pushed out of the same mesh
  const torso = mesh(blob(torsoW, torsoH, torsoD, { seg: belly > 0 ? 6 : 3, round: 0.42, seed: seed + 6, taperTop: 0.1 + belly * 0.04, bellyFront: belly * 1.4, bellyY: -0.5, jitter: 0.012 }), shirt, [0, torsoY, 0]);
  torso.name = 'torso';
  root.add(torso);
  const chestZ = torsoD / 2;
  const top = torsoY + torsoH / 2;
  if (neck) root.add(mesh(lowCyl(0.1, 0.11, 0.12, 7), S, [0, top + 0.02, 0]));
  const armL = arm(0.52, 0.13, shirt, S, 0.15, sleeveLen, seed + 8); armL.position.set(torsoW / 2 + 0.04, top - 0.09, 0); armL.name = 'armL';
  const armR = arm(0.52, 0.13, shirt, S, 0.15, sleeveLen, seed + 9); armR.position.set(-torsoW / 2 - 0.04, top - 0.09, 0); armR.name = 'armR';
  root.add(armL, armR);
  const head = headMesh(headW, headH, headD, S, { seed: seed + 10, round: headRound, taperBottom: 0.1, seg: 4 });
  head.position.set(0, top + 0.04 + headH / 2, 0.01);
  root.add(head);
  addNose(head, skin, 1.15, -0.06);
  addEars(head, skin, 1.0);
  root.userData.rig = { armL, armR, head, torso };
  root.userData.top = top;
  root.userData.chest = [0, top - 0.05, chestZ + 0.0];
  return root;
}

function onChest(ch, obj, dy = 0, dz = 0) {
  const [x, y, z] = ch.userData.chest;
  obj.position.set(x, y + dy, z + dz);
  ch.add(obj);
  return obj;
}

function hold(ch, side, prop, pos = [0, -0.05, 0.05], rot = [0, 0, 0]) {
  const hand = ch.userData.rig[side === 'L' ? 'armL' : 'armR'].userData.hand;
  prop.position.set(...pos); prop.rotation.set(...rot);
  hand.add(prop);
  return prop;
}

// ---------- the cast ----------

/** CHIDI ("Oga Pikin") — the main baby. Poor family. Naija flag tam, gold chain, Ankara diaper. */
export function chidi(o = {}) {
  const diaper = mat('#ffffff', { map: ankara(['#f2a51a', '#1c4fa1', '#e2462c', '#fff3d6', '#2a8a4a'], 'circles', [1.5, 1], 4) });
  const ch = babyBase({ skin: '#93593a', tee: '#1d1c20', diaper, seed: 1 });
  const { head, torso } = ch.userData.rig;
  // short hair line peeking under the cap + sideburn points
  head.add(mesh(blob(0.62, 0.2, 0.5, { round: 0.6, seed: 12 }), mat('#1a120c'), [0, 0.17, -0.03]));
  for (const sx of [-1, 1]) head.add(mesh(new THREE.ConeGeometry(0.04, 0.1, 4), mat('#1a120c'), [sx * 0.3, 0.07, 0.05], [Math.PI, 0, 0]));
  // Naija tam: green / white / green slouchy cap
  const G = mat('#1f9d55'), W = mat('#f6f5ef');
  const cap = group('cap', [
    mesh(lowCyl(0.345, 0.335, 0.07, 12, { jitter: 0.01 }), mat('#14753d'), [0, 0, 0]),
    mesh(lowCyl(0.375, 0.35, 0.06, 12, { jitter: 0.01 }), G, [0, 0.06, 0]),
    mesh(lowCyl(0.385, 0.375, 0.05, 12, { jitter: 0.01 }), W, [0, 0.115, 0]),
    mesh(lowCyl(0.35, 0.385, 0.06, 12, { jitter: 0.01 }), G, [0, 0.17, 0]),
    mesh(blob(0.7, 0.12, 0.7, { round: 0.9, seg: 3, seed: 13 }), G, [0, 0.2, 0]),
  ], [0.0, 0.205, -0.025], [-0.16, 0, 0.07]);
  head.add(cap);
  const chain = necklace(0.13, 16, GOLD(), 0.016, true);
  chain.position.set(0, 0.13, 0.155);
  torso.add(chain);
  ch.userData.faceBase = { eyeGap: 0.2, eyeY: 0.53, browY: 0.38 };
  face(ch, o.expr || 'chill');
  pose(ch, o.pose || 'idle');
  ch.name = 'chidi';
  return ch;
}

/** TOBI — the rich baby. Mini agbada, fila, shades, gold nappy. */
export function tobi(o = {}) {
  const agbadaM = mat('#ffffff', { map: patternTex((x, S) => {
    x.fillStyle = '#f7f3ea'; x.fillRect(0, 0, S, S);
    x.strokeStyle = '#d6a72e'; x.lineWidth = 6;
    x.beginPath(); x.moveTo(S * 0.3, 0); x.quadraticCurveTo(S * 0.5, S * 0.55, S * 0.7, 0); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.moveTo(S * 0.36, 0); x.quadraticCurveTo(S * 0.5, S * 0.42, S * 0.64, 0); x.stroke();
    x.fillStyle = '#d6a72e'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(S * 0.5, S * (0.1 + i * 0.07), 5, 0, 7); x.fill(); }
  }) });
  const ch = babyBase({ skin: '#7c4a2c', tee: agbadaM, diaper: GOLD(), seed: 31 });
  const { head, torso } = ch.userData.rig;
  // little agbada flare
  const flare = mesh(blob(0.66, 0.32, 0.42, { round: 0.35, seed: 33, taperTop: 0.35 }), agbadaM, [0, 0.47, 0]);
  ch.add(flare);
  // fila (cap) tilted
  const fila = mesh(blob(0.6, 0.26, 0.52, { round: 0.4, seed: 34, taperTop: -0.05 }), mat('#f7f3ea'), [0.04, 0.32, -0.02], [0, 0, -0.18]);
  head.add(fila);
  head.add(mesh(blob(0.62, 0.05, 0.54, { round: 0.5, seed: 35 }), mat('#d6a72e', { metal: 0.5, rough: 0.35 }), [0.01, 0.22, -0.01], [0, 0, -0.1]));
  const shades = sunglasses(0.42); stick(head, shades, 0, 0.0, 0.03);
  const chain = necklace(0.14, 18, GOLD(), 0.02, true);
  chain.position.set(0, 0.12, 0.2);
  torso.add(chain);
  ch.userData.faceBase = { eyeGap: 0.2, eyeY: 0.53, browY: 0.36, blush: true };
  face(ch, o.expr || 'smug');
  pose(ch, o.pose || 'idle');
  if (o.bottle !== false) { pose(ch, 'holdR'); hold(ch, 'R', feedingBottle(true), [0, -0.04, 0.06], [-0.9, 0, 0]); }
  ch.name = 'tobi';
  return ch;
}

/** PAPA CHIDI — bald, big belly, white singlet with holes, khaki shorts, rubber slippers, chewing stick. */
export function papa(o = {}) {
  const skin = '#6a4029';
  const singlet = mat('#ffffff', { map: patternTex((x, S) => {
    x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, S, S);
    x.strokeStyle = 'rgba(0,0,0,0.05)'; x.lineWidth = 2;
    for (let i = 0; i < S; i += 6) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, S); x.stroke(); }
    x.fillStyle = skin; // the famous holes
    [[0.3, 0.42, 10], [0.62, 0.6, 7], [0.45, 0.78, 5]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a * S, b * S, r, 0, 7); x.fill(); });
    x.fillStyle = 'rgba(200,170,90,0.25)'; x.beginPath(); x.arc(S * 0.7, S * 0.3, 18, 0, 7); x.fill();
  }) });
  // red football jersey (no badge) for match days
  const jersey = mat('#ffffff', { map: patternTex((x, S) => {
    x.fillStyle = '#d0101e'; x.fillRect(0, 0, S, S);
    x.fillStyle = 'rgba(0,0,0,0.10)'; for (let i = 0; i < S; i += 16) x.fillRect(i, 0, 6, S);
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, S, 14);
    x.fillStyle = '#111'; x.fillRect(0, 14, S, 5);
  }) });
  const ch = adultBase({ skin, shirt: o.jersey ? jersey : singlet, pants: mat(o.jersey ? '#f4f4f0' : '#a68a5b'), shoeColor: '#2f6fd6', belly: 1.0, hips: 0.06,
    torsoW: 0.62, shortsLen: 0.36, sleeveLen: o.jersey ? 0.2 : 0, seed: 41, headRound: 0.58, sit: o.sit });
  const { head, torso, armL, armR } = ch.userData.rig;
  // singlet straps: bare shoulders / jersey collar
  if (!o.jersey) ch.add(mesh(blob(0.24, 0.14, 0.06, { round: 0.6 }), mat(skin), [0, ch.userData.top - 0.05, 0.17], [0.25, 0, 0]));
  else ch.add(mesh(new THREE.TorusGeometry(0.12, 0.025, 4, 12), mat('#ffffff'), [0, ch.userData.top + 0.01, 0.01], [Math.PI / 2, 0, 0]));
  // rubber slipper straps
  ch.children.filter(k => k.name === 'shoe').forEach(s => s.add(mesh(new THREE.TorusGeometry(0.065, 0.018, 4, 8, Math.PI), mat('#f2f2f2'), [0, 0.03, 0.04], [0, Math.PI / 2, 0])));
  // bald-head top shine
  head.add(mesh(blob(0.2, 0.02, 0.1, { round: 0.8, seg: 2, jitter: 0 }), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 }), [0.03, head.userData.dims[1] / 2 - 0.005, 0.06], [0.2, 0, 0], 1, false));
  // chewing stick
  stick(head, mesh(lowCyl(0.009, 0.009, 0.16, 5), mat('#8a5a2b')), 0.06, -0.16, 0.02).rotation.z += 1.3;
  ch.userData.faceBase = { eyeGap: 0.19, eyeY: 0.47, browY: 0.34, mustache: true, blush: true };
  face(ch, o.expr || 'chill');
  pose(ch, o.pose || 'idle');
  if (o.paper) { pose(ch, 'hold'); hold(ch, 'R', mesh(new THREE.BoxGeometry(0.4, 0.28, 0.01), mat('#efe9d8')), [0.15, -0.02, 0.1]); }
  ch.name = 'papa';
  return ch;
}

/** MAMA CHIDI — big belly, Ankara wrapper + blouse, head tie, slipper ready. */
export function mama(o = {}) {
  const skin = '#764528';
  const print = ankara(['#1b4f9c', '#f29a1d', '#ffd94a', '#d8382c', '#ffffff'], 'circles', [2, 2], 7);
  const wrap = mat('#ffffff', { map: print });
  const blouse = mat('#ffffff', { map: ankara(['#1b4f9c', '#f29a1d', '#ffd94a', '#d8382c', '#ffffff'], 'circles', [1.5, 1.5], 7) });
  const ch = adultBase({ skin, shirt: blouse, pants: wrap, dress: wrap, belly: 1.2, hips: 0.18, torsoW: 0.62,
    sleeveLen: 0.22, seed: 51, shoeColor: '#d8382c' });
  const { head } = ch.userData.rig;
  // head tie (wrapped band + knot + two "ears")
  const tieM = mat('#ffffff', { map: ankara(['#d8382c', '#ffd94a', '#1b4f9c', '#f29a1d', '#ffffff'], 'stripes', [2, 2], 8) });
  const tie = group('headtie', [
    mesh(blob(0.52, 0.28, 0.5, { round: 0.55, seed: 52 }), tieM, [0, 0.0, -0.02]),
    mesh(blob(0.3, 0.2, 0.26, { round: 0.6, seed: 53 }), tieM, [0.05, 0.16, -0.08], [0, 0, -0.3]),
    mesh(blob(0.2, 0.1, 0.08, { round: 0.6, seed: 54 }), tieM, [0.18, 0.26, -0.02], [0, 0.3, -0.9]),
    mesh(blob(0.2, 0.1, 0.08, { round: 0.6, seed: 55 }), tieM, [-0.06, 0.28, -0.02], [0, -0.3, 0.7]),
  ], [0, 0.25, 0]);
  tie.scale.setScalar(1.18);
  head.add(tie);
  // simple gold earrings
  for (const sx of [-1, 1]) head.add(mesh(new THREE.TorusGeometry(0.035, 0.009, 4, 10), GOLD(), [sx * 0.29, -0.12, 0.02], [0, Math.PI / 2, 0]));
  ch.userData.faceBase = { eyeGap: 0.19, eyeY: 0.5, browY: 0.36, lipColor: '#5a1e18' };
  face(ch, o.expr || 'angry');
  pose(ch, o.pose || 'slipper');
  if ((o.pose || 'slipper') === 'slipper') hold(ch, 'R', slipper('#d8382c', '#ffffff', 1.7), [0, -0.1, 0.05], [0.3, 0.4, 0.3]);
  ch.name = 'mama';
  return ch;
}

/** CHIEF ADEWALE — the rich daddy. Agbada, fila, coral beads, irukere. */
export function chief(o = {}) {
  const skin = '#573420';
  const col = o.color || '#4b2a8a';
  const agbada = mat('#ffffff', { map: patternTex((x, S) => {
    x.fillStyle = col; x.fillRect(0, 0, S, S);
    x.globalAlpha = 0.12; x.fillStyle = '#000';
    for (let i = 0; i < S; i += 8) x.fillRect(0, i, S, 3);
    x.globalAlpha = 1;
  }, [2, 2]) });
  const ch = adultBase({ skin, shirt: agbada, pants: mat(col), belly: 1.1, hips: 0.1, torsoW: 0.62, seed: 61, sleeveLen: 0.32 });
  const { head, torso } = ch.userData.rig;
  // the big agbada drape over everything
  const drape = mesh(blob(1.35, 1.1, 0.78, { round: 0.3, seed: 62, taperTop: 0.45 }), agbada, [0, ch.userData.top - 0.56, 0.06]);
  drape.name = 'agbada';
  ch.add(drape);
  // gold embroidery bib
  const emb = mat('#ffffff', { map: patternTex((x, S) => {
    x.clearRect(0, 0, S, S); x.fillStyle = col; x.fillRect(0, 0, S, S);
    x.strokeStyle = '#f0c24a'; x.lineWidth = 8;
    x.beginPath(); x.moveTo(S * 0.15, 0); x.quadraticCurveTo(S * 0.5, S * 0.9, S * 0.85, 0); x.stroke();
    x.lineWidth = 4; x.beginPath(); x.moveTo(S * 0.27, 0); x.quadraticCurveTo(S * 0.5, S * 0.65, S * 0.73, 0); x.stroke();
    x.fillStyle = '#f0c24a';
    for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(S * 0.5, S * (0.12 + i * 0.1), 7 - i * 0.5, 0, 7); x.fill(); }
    for (let i = 0; i < 10; i++) { const a = i / 9; x.beginPath(); x.arc(S * (0.2 + a * 0.6), S * (0.05 + Math.sin(a * Math.PI) * 0.55), 4, 0, 7); x.fill(); }
  }) });
  ch.add(mesh(blob(0.46, 0.5, 0.06, { round: 0.3, seed: 63 }), emb, [0, ch.userData.top - 0.28, 0.41], [0.12, 0, 0]));
  // fila: tall cap flopped to the side
  const fila = group('fila', [
    mesh(blob(0.6, 0.22, 0.54, { round: 0.35, seed: 64 }), mat(col), [0, 0, 0]),
    mesh(blob(0.56, 0.24, 0.5, { round: 0.4, seed: 65 }), mat(col), [0.13, 0.17, 0], [0, 0, -0.55]),
  ], [0, 0.32, -0.01]);
  head.add(fila);
  // coral beads (3 strands)
  for (let i = 0; i < 3; i++) onChest(ch, necklace(0.13 + i * 0.045, 15 + i * 3, CORAL(), 0.024, false), 0.02 - i * 0.02, 0.05 + i * 0.03);
  ch.userData.faceBase = { eyeGap: 0.19, eyeY: 0.48, browY: 0.35, mustache: true, beard: '#1a120c' };
  if (o.shades) stick(head, sunglasses(0.4), 0, 0.0, 0.03);
  face(ch, o.expr || 'smug');
  pose(ch, o.pose || 'holdR');
  ch.userData.rig.armL.visible = ch.userData.rig.armR.visible = true;
  hold(ch, 'R', irukere(0.38), [0, -0.02, 0.05], [0.4, 0, 0]);
  ch.name = 'chief';
  return ch;
}

/** MADAM TINUKE — the rich mummy. Massive gele, aso-oke, coral, shades, handbag. */
export function madam(o = {}) {
  const skin = '#865233';
  const aso = mat('#ffffff', { map: ankara(['#7b2cae', '#5a1a85', '#f0c24a', '#c58ae0', '#ffffff'], 'stripes', [2, 3], 71) });
  const gold = mat('#ffffff', { map: ankara(['#e0a72c', '#f8d56b', '#b87918', '#fff3c4', '#ffffff'], 'stripes', [2, 2], 72), rough: 0.4, metal: 0.3 });
  const ch = adultBase({ skin, shirt: aso, pants: aso, dress: aso, belly: 0.5, hips: 0.24, torsoW: 0.56, sleeveLen: 0.26, seed: 71, shoeColor: '#f0c24a' });
  const { head } = ch.userData.rig;
  // gele: a fan of stiff pleats
  const gele = group('gele');
  gele.add(mesh(blob(0.6, 0.26, 0.56, { round: 0.5, seed: 73 }), gold, [0, 0, -0.02]));
  for (let i = 0; i < 7; i++) {
    const a = -1.1 + i * (2.2 / 6);
    const pleat = mesh(blob(0.26, 0.5, 0.08, { round: 0.45, seed: 74 + i, taperBottom: 0.5 }), gold, [Math.sin(a) * 0.27, 0.22 + Math.cos(a) * 0.14, -0.1 - Math.abs(a) * 0.05], [0.15, -a * 0.5, -a * 0.9]);
    gele.add(pleat);
  }
  gele.position.set(0, 0.27, 0);
  head.add(gele);
  // coral
  for (let i = 0; i < 2; i++) onChest(ch, necklace(0.12 + i * 0.045, 14 + i * 3, CORAL(), 0.024, false), 0.02 - i * 0.02, 0.04 + i * 0.03);
  for (const sx of [-1, 1]) head.add(mesh(lowSphere(0.04, 0), CORAL(), [sx * 0.29, -0.14, 0.02]));
  ch.userData.faceBase = { eyeGap: 0.19, eyeY: 0.5, browY: 0.36, lipColor: '#8d1d3a', mouth: 'smile' };
  if (o.shades !== false) stick(head, sunglasses(0.4, '#2b1430'), 0, 0.01, 0.03);
  face(ch, o.expr || 'smug');
  pose(ch, o.pose || 'holdL');
  hold(ch, 'L', handbag('#f6d3dc'), [0, 0.02, 0.06], [0.9, 0, 0]);
  ch.name = 'madam';
  return ch;
}

/** MAMA JAZZ — the village witch. Glowing red eyes, chalk, broom, owl. */
export function witch(o = {}) {
  const skin = '#4a3022';
  const wrap = mat('#ffffff', { map: ankara(['#1a1416', '#8c1a1a', '#3d0d0d', '#e8dcc8', '#8c1a1a'], 'diamonds', [2, 2], 81) });
  const blouse = mat('#5a1212');
  const ch = adultBase({ skin, shirt: blouse, pants: wrap, dress: wrap, belly: 0.3, hips: 0.1, torsoW: 0.52, sleeveLen: 0.3, seed: 81, shoeColor: '#3a2a1a' });
  const { head, torso } = ch.userData.rig;
  // hunch
  [torso, ch.userData.rig.armL, ch.userData.rig.armR].forEach(p => p.rotation.x = 0.0);
  head.position.z += 0.08; head.rotation.x = 0.12;
  // black head scarf with wild white hair escaping at the sides
  head.add(mesh(blob(0.6, 0.26, 0.56, { round: 0.6, seed: 89 }), mat('#1a1416'), [0, 0.22, -0.03], [-0.12, 0, 0]));
  head.add(mesh(blob(0.18, 0.14, 0.1, { round: 0.6, seed: 90 }), mat('#1a1416'), [0.05, 0.2, -0.3], [0, 0, 0.6]));
  const hair = mat('#ece8e0');
  [[-0.3, 0.08, -0.02], [0.3, 0.1, -0.02], [-0.32, -0.04, -0.06], [0.33, -0.03, -0.05], [-0.26, 0.15, -0.12], [0.27, 0.16, -0.1]].forEach(([x, y, z], i) =>
    head.add(mesh(blob(0.15, 0.13, 0.16, { round: 0.55, seg: 2, seed: 82 + i, jitter: 0.04 }), hair, [x, y, z])));
  // cowries + red bead
  onChest(ch, cowries(0.14, 12), 0.02, 0.04);
  ch.userData.faceBase = { eyeGap: 0.19, eyeY: 0.5, browY: 0.36, eyeColor: '#ff2a12', eyeGlow: '#ff1a00', blush: false,
    chalk: { dots: true, eyeRings: true, cheeks: true }, lipColor: '#2a0e0a' };
  face(ch, o.expr || 'evil');
  pose(ch, o.pose || 'holdR');
  hold(ch, 'R', igbaleBroom(0.8), [0, 0.05, 0.08], [0.5, 0, 0]);
  if (o.owl !== false) { const ow = owl(); ow.position.set(0.36, ch.userData.top - 0.02, -0.02); ow.scale.setScalar(0.95); ch.add(ow); }
  ch.name = 'witch';
  return ch;
}

/** BABA JUJU — native doctor of the red shrine. Red cloth, chalk, feathers, cowries, irukere & calabash. */
export function babaJuju(o = {}) {
  const skin = '#4a2c1a';
  const chest = mat('#ffffff', { map: patternTex((x, S) => {
    x.fillStyle = skin; x.fillRect(0, 0, S, S);
    x.strokeStyle = '#f2eee6'; x.lineWidth = 7; x.lineCap = 'round';
    for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(S * 0.18, S * (0.25 + i * 0.12)); x.quadraticCurveTo(S * 0.5, S * (0.4 + i * 0.12), S * 0.82, S * (0.25 + i * 0.12)); x.stroke(); }
    x.fillStyle = '#f2eee6'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(S * 0.5, S * (0.68 + i * 0.06), 5, 0, 7); x.fill(); }
  }) });
  const red = mat('#c8161d', { rough: 0.7 });
  const ch = adultBase({ skin, shirt: chest, pants: red, dress: red, belly: 0.4, hips: 0.06, torsoW: 0.6, sleeveLen: 0, seed: 91, shoeColor: '#2a1a10' });
  const { head } = ch.userData.rig;
  // red cloth over one shoulder
  ch.add(mesh(blob(0.26, 0.95, 0.46, { round: 0.35, seed: 92 }), red, [-0.12, ch.userData.top - 0.32, 0.02], [0, 0, -0.55]));
  // red cap + feathers
  head.add(mesh(lowCyl(0.3, 0.31, 0.16, 10, { jitter: 0.01 }), red, [0, 0.28, -0.02]));
  const f = feathers(['#f6f2ea', '#161616', '#f6f2ea']); f.position.set(0, 0.33, -0.08); head.add(f);
  // white beard + chalk
  ch.userData.faceBase = { eyeGap: 0.19, eyeY: 0.48, browY: 0.34, browColor: '#e9e4da', beard: '#ece7dd', blush: false,
    chalk: { dots: true, cheeks: true }, lipColor: '#2a0e0a', eyeColor: '#0b0b0b' };
  head.add(mesh(blob(0.4, 0.24, 0.22, { round: 0.6, seed: 93, jitter: 0.03 }), mat('#ece7dd'), [0, -0.32, 0.12]));
  // necklaces
  onChest(ch, cowries(0.14, 13), 0.02, 0.05);
  onChest(ch, necklace(0.19, 16, mat('#1c1c1c'), 0.024, false), 0.0, 0.09);
  face(ch, o.expr || 'shock');
  pose(ch, o.pose || 'cast');
  hold(ch, 'R', irukere(0.42), [0, 0, 0.05], [0.6, 0, 0]);
  hold(ch, 'L', calabash(1.2), [0, 0.02, 0.1], [1.1, 0, 0]);
  ch.name = 'babaJuju';
  return ch;
}

/** WESLEY — the London cousin. Little navy blazer, white collar + red tie, round glasses, Union Jack nappy. */
export function wesley(o = {}) {
  const blazer = mat('#ffffff', { map: patternTex((x, S) => {
    x.fillStyle = '#1d2a55'; x.fillRect(0, 0, S, S);
    // white shirt V and red tie down the middle
    x.fillStyle = '#f6f6f2'; x.beginPath(); x.moveTo(S * 0.33, 0); x.lineTo(S * 0.67, 0); x.lineTo(S * 0.5, S * 0.62); x.fill();
    x.fillStyle = '#c8102e'; x.beginPath(); x.moveTo(S * 0.46, S * 0.05); x.lineTo(S * 0.54, S * 0.05); x.lineTo(S * 0.56, S * 0.45); x.lineTo(S * 0.5, S * 0.55); x.lineTo(S * 0.44, S * 0.45); x.fill();
    x.fillStyle = '#e2b13c'; for (const yy of [0.62, 0.8]) { x.beginPath(); x.arc(S * 0.56, S * yy, 8, 0, 7); x.fill(); }
    x.fillStyle = '#c8a24a'; x.fillRect(S * 0.12, S * 0.3, S * 0.14, 6); // pocket square line
  }) });
  const flag = mat('#ffffff', { map: patternTex((x, S) => {
    x.fillStyle = '#123a8c'; x.fillRect(0, 0, S, S);
    x.lineCap = 'butt';
    x.strokeStyle = '#ffffff'; x.lineWidth = S * 0.12; x.beginPath(); x.moveTo(0, 0); x.lineTo(S, S); x.moveTo(S, 0); x.lineTo(0, S); x.stroke();
    x.strokeStyle = '#c8102e'; x.lineWidth = S * 0.04; x.beginPath(); x.moveTo(0, 0); x.lineTo(S, S); x.moveTo(S, 0); x.lineTo(0, S); x.stroke();
    x.fillStyle = '#ffffff'; x.fillRect(S * 0.4, 0, S * 0.2, S); x.fillRect(0, S * 0.4, S, S * 0.2);
    x.fillStyle = '#c8102e'; x.fillRect(S * 0.44, 0, S * 0.12, S); x.fillRect(0, S * 0.44, S, S * 0.12);
  }, [1.5, 1]) });
  const ch = babyBase({ skin: '#7a4a2e', tee: blazer, diaper: flag, seed: 141 });
  const { head } = ch.userData.rig;
  // neat low cut with a side part
  head.add(mesh(blob(0.64, 0.16, 0.52, { round: 0.6, seed: 142 }), mat('#17100b'), [0, 0.23, -0.03]));
  head.add(mesh(new THREE.BoxGeometry(0.2, 0.012, 0.03), mat('#6b4a32'), [0.12, 0.31, 0.12], [0.3, 0.2, 0.15]));
  // round glasses
  const gl = group('glasses');
  for (const sx of [-1, 1]) {
    gl.add(mesh(new THREE.TorusGeometry(0.085, 0.012, 4, 14), mat('#1a1a1a', { rough: 0.3 }), [sx * 0.125, 0, 0]));
    gl.add(mesh(new THREE.CircleGeometry(0.08, 14), new THREE.MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.22, roughness: 0.05 }), [sx * 0.125, 0, 0.002], [0, 0, 0], 1, false));
  }
  gl.add(mesh(new THREE.BoxGeometry(0.07, 0.014, 0.014), mat('#1a1a1a'), [0, 0.01, 0]));
  stick(head, gl, 0, 0.03, 0.03);
  ch.userData.faceBase = { eyeGap: 0.2, eyeY: 0.53, browY: 0.38, browSize: 0.8 };
  face(ch, o.expr || 'smug');
  pose(ch, o.pose || 'idle');
  ch.name = 'wesley';
  return ch;
}

export function junior(o = {}) { const c = chidi(o); c.name = 'junior'; return c; }
export function aunty(o = {}) { const c = madam(o); c.name = 'aunty'; return c; }

export const CAST = { chidi, junior, tobi, wesley, papa, mama, chief, madam, aunty, witch, babaJuju };
export { hold };
