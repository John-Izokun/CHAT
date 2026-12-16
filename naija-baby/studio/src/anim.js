// Frame-by-frame animation of one shot. The scene is built once (setup), then frame(t) poses
// everything for time t and renders. Node takes a screenshot after each frame.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { getRenderer, addLights, dispose } from './stage.js';
import { CAST, pose } from './characters.js';
import { makeFaceDecal } from './kit.js';
import { SETS } from './sets.js';
import { PROPS } from './shots.js';
import * as P from './props.js';

const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const lerpA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const angLerp = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };

// keyed value with smooth interpolation between keys (keys: [[t, value], ...] sorted)
function sampleLerp(keys, t, f = lerpA) {
  if (!keys?.length) return undefined;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t < t1) return f(v0, v1, smooth((t - t0) / Math.max(1e-6, t1 - t0)));
  }
  return keys[keys.length - 1][1];
}
// step keys: returns [current, previous, timeSinceKey]
function sampleStep(keys, t) {
  let cur = null, prev = null, since = 1e9;
  for (const k of keys) { if (k[0] <= t) { prev = cur; cur = k; } }
  if (!cur) return [null, null, 1e9];
  since = t - cur[0];
  return [cur[1], prev ? prev[1] : cur[1], since];
}

const HOLD_DEFAULTS = {
  slipper: { prop: 'redSlipper', side: 'R', pos: [0, -0.1, 0.05], rot: [0.3, 0.4, 0.3] },
  phone: { prop: 'phone', side: 'R', pos: [0, -0.06, 0.06], rot: [0.2, 0, 0], scale: 0.8 },
};

let S = null; // current shot state

function buildOverlayItems(items, w, h) {
  const o = document.getElementById('overlay');
  o.innerHTML = '';
  const unit = w / 10;
  o.style.setProperty('--s', unit + 'px');
  const rich = (s) => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\*(.+?)\*/g, '<b>$1</b>');
  const els = [];
  for (const it of items) {
    const el = document.createElement('div');
    const y = it.y != null ? it.y * h : null;
    let base = '';
    switch (it.type) {
      case 'cap': el.className = 'cap'; el.innerHTML = rich(it.text); el.style.fontSize = (it.size || 0.66) * unit + 'px'; el.style.top = (y ?? h * 0.6) + 'px'; base = 'translateY(-50%)'; break;
      case 'big': el.className = 'big ' + (it.color || ''); el.innerHTML = rich(it.text); el.style.fontSize = (it.size || 1.25) * unit + 'px'; el.style.top = (y ?? h * 0.15) + 'px'; base = `translateY(-50%) rotate(${it.rot ?? -3}deg)`; break;
      case 'timer': el.className = 'timer' + (it.red ? ' red' : '') + (it.score ? ' score' : ''); el.innerHTML = `<div class="t1">${rich(it.label)}</div><div class="t2">${rich(it.time)}</div>`; el.style.top = (y ?? h * 0.035) + 'px'; base = 'translateX(-50%)'; break;
      case 'notif': el.className = 'notif'; el.innerHTML = `<div class="ic"><i></i></div><div><div class="who">${rich(it.who)}</div><div class="msg">${rich(it.msg)}</div></div><div class="now">now</div>`; el.style.top = (y ?? h * 0.06) + 'px'; base = 'translateX(0)'; break;
      case 'phone': {
        // Junior's secret phone screen: app name, the question, then the answer
        const showA = it.age >= (it.aAt ?? 0.6);
        el.className = 'phone'; el.style.left = (it.x ?? 0.74) * w + 'px'; el.style.top = (y ?? h * 0.36) + 'px';
        el.innerHTML = `<div class="scr"><div class="app">${rich(it.app || 'Calculator')}</div><div class="q">${rich(it.q)}</div><div class="a">${showA ? rich(it.a) : '<span class="dots">...</span>'}</div></div>`;
        base = `translate(-50%,-50%) rotate(${it.rot ?? 4}deg)`; break;
      }
      case 'pill': el.className = 'pill'; el.innerHTML = rich(it.text); el.style.left = it.x * w + 'px'; el.style.top = y + 'px'; if (it.size) el.style.fontSize = it.size * unit + 'px'; base = 'translate(-50%,-50%)'; break;
      case 'fx': el.className = 'fx'; el.textContent = it.text; el.style.left = it.x * w + 'px'; el.style.top = y + 'px'; el.style.fontSize = (it.size || 0.8) * unit + 'px'; base = 'translate(-50%,-50%)'; break;
    }
    o.appendChild(el);
    els.push({ el, base, it });
  }
  return els;
}

function popScale(age, type) {
  if (type === 'timer' || type === 'notif') return age < 0.18 ? 0.85 + 0.15 * smooth(age / 0.18) : 1;
  if (age < 0.07) return 0.55 + 0.6 * (age / 0.07);
  return 1 + 0.15 * Math.exp(-(age - 0.07) * 14) * Math.cos((age - 0.07) * 28);
}

function attachHold(ch, hd) {
  const pr = PROPS[hd.prop]();
  const hand = ch.userData.rig[hd.side === 'L' ? 'armL' : 'armR'].userData.hand;
  pr.position.set(...(hd.pos || [0, -0.05, 0.06])); pr.rotation.set(...(hd.rot || [0, 0, 0]));
  if (hd.scale) pr.scale.setScalar(hd.scale);
  hand.add(pr);
  return pr;
}

export async function setup(spec, w, h) {
  if (S) teardown();
  const scene = new THREE.Scene();
  const set = SETS[spec.set]();
  scene.add(set.group);
  const outdoor = spec.set === 'compound' || spec.set === 'street';
  addLights(scene, spec.lights || (outdoor ? 'outdoor' : 'warm'), { keyPos: spec.keyPos || (outdoor ? [6, 10, 7] : [-2.5, 6, 5]), shadowSize: outdoor ? 14 : 8 });
  if (outdoor) { scene.background = new THREE.Color('#bfe3ff'); scene.fog = new THREE.Fog('#d8eefc', 22, 60); }
  const objs = {};
  // named set objects
  set.group.traverse(o => { if (o.name && !objs['set:' + o.name]) objs['set:' + o.name] = o; });
  for (const n of spec.hideSet || []) { const o = objs['set:' + n]; if (o) o.visible = false; }
  // actors
  const actors = {};
  for (const a of spec.actors || []) {
    const ch = CAST[a.who]({ ...(a.opts || {}) });
    ch.position.set(...a.at); ch.rotation.y = a.rot || 0;
    if (a.scale) ch.scale.setScalar(a.scale);
    scene.add(ch);
    const rig = ch.userData.rig;
    const holds = {};
    for (const hd of a.hold || []) holds[hd.prop] = attachHold(ch, hd);
    const base = { pos: [...a.at], rotY: a.rot || 0, headRot: rig.head.rotation.toArray().slice(0, 3), headPos: rig.head.position.toArray() };
    const initPose = ch.userData.pose || 'idle';
    const poseCache = {};
    const poseRot = (name) => poseCache[name] ||= (pose(ch, name), { L: rig.armL.rotation.toArray().slice(0, 3), R: rig.armR.rotation.toArray().slice(0, 3) });
    // remember the initial arm rotation exactly as built
    poseCache.__init = { L: rig.armL.rotation.toArray().slice(0, 3), R: rig.armR.rotation.toArray().slice(0, 3) };
    const orig = rig.head.getObjectByName('faceDecal'); if (orig) orig.visible = false;
    const faceBase = ch.userData.faceBase || {};
    const initExpr = rig.head.userData.face?.expr || 'chill';
    actors[a.id] = { ch, rig, holds, base, poseRot, initPose, faceBase, initExpr, faces: {}, curFace: null, phase: hash(Object.keys(actors).length + 3) * 10, walk: 0, last: null };
    objs[a.id] = ch;
  }
  // props
  for (const p of spec.props || []) {
    const o = PROPS[p.type]();
    o.position.set(...p.at); o.rotation.y = p.rot || 0; if (p.scale) o.scale.setScalar(p.scale);
    scene.add(o); objs[p.id] = o;
  }
  // auto-attach held props referenced by visibility keys (e.g. 'mama:slipper')
  for (const v of spec.vis || []) {
    const [aid, prop] = v.id.split(':'); const A = actors[aid];
    if (A && prop && !A.holds[prop]) A.holds[prop] = attachHold(A.ch, HOLD_DEFAULTS[prop] || { prop, side: 'R' });
  }
  const camera = new THREE.PerspectiveCamera(50, w / h, 0.05, 200);
  const renderer = getRenderer(w, h);
  renderer.toneMappingExposure = spec.exposure ?? (outdoor ? 1.0 : 1.05);
  const composer = new EffectComposer(renderer);
  composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  if (spec.ao !== false) {
    const ao = new GTAOPass(scene, camera, w, h);
    ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = 0.85;
    ao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1, scale: 1, samples: spec.aoSamples || 12 });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
    composer.addPass(ao);
  }
  if (spec.bloom) composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), spec.bloom, 0.5, 0.85));
  composer.addPass(new OutputPass());
  S = { spec, scene, set, actors, objs, camera, composer, w, h, overlayKey: '', overlayEls: [], screenKey: '' };
  document.getElementById('overlay').innerHTML = ''; // no captions carried over from the previous shot
  await document.fonts.ready;
  return Object.keys(objs).length;
}

function teardown() {
  if (!S) return;
  S.composer.dispose();
  dispose(S.scene);
  S = null;
}

function faceFor(A, expr, talk, blink) {
  const key = `${expr}|${talk}|${blink ? 1 : 0}`;
  if (A.curFace === key) return;
  let m = A.faces[key];
  if (!m) { m = A.faces[key] = makeFaceDecal(A.rig.head, { ...A.faceBase, expr, talk, blink }); A.rig.head.add(m); }
  if (A.curFace) A.faces[A.curFace].visible = false;
  m.visible = true; A.curFace = key;
}

export function frame(f) {
  const { spec, actors, objs, camera } = S;
  const t = f.t;
  const tr = spec.tracks || {};
  // ---- actors
  for (const [id, A] of Object.entries(actors)) {
    const T = tr[id] || {};
    const { ch, rig, base } = A;
    // position (walk) and facing
    const pos = sampleLerp(T.pos, t) || base.pos;
    let moved = 0;
    if (A.last) moved = Math.hypot(pos[0] - A.last[0], pos[2] - A.last[2]);
    A.last = pos; A.walk += moved;
    const walking = moved > 0.004;
    ch.position.set(pos[0], pos[1], pos[2]);
    let rotY = base.rotY;
    if (T.rotY) rotY = sampleLerp(T.rotY, t, (a, b, k) => angLerp(a, b, k));
    else if (T.turn) { const [cur, prev, since] = sampleStep(T.turn, t); rotY = angLerp(prev ?? base.rotY, cur ?? base.rotY, smooth(since / 0.3)); }
    ch.rotation.y = rotY;
    // pose blend
    let armL, armR;
    if (T.pose) {
      const [cur, prev, since] = sampleStep(T.pose, t);
      const a = A.poseRot(prev ?? '__init'), b = A.poseRot(cur ?? '__init');
      const k = smooth(since / 0.22);
      armL = lerpA(a.L, b.L, k); armR = lerpA(a.R, b.R, k);
    } else { const p = A.poseRot('__init'); armL = p.L.slice(); armR = p.R.slice(); }
    // talking
    const talk = f.talk?.[id] || 0;
    A.talkEnv = lerp(A.talkEnv || 0, talk ? 1 : 0, 0.25);
    const te = A.talkEnv;
    // gestures while talking (small, so poses still read)
    armR[0] += Math.sin(t * 5.3 + A.phase) * 0.12 * te; armL[0] += Math.sin(t * 4.7 + A.phase + 1) * 0.08 * te;
    // wiggles
    for (const wg of T.wiggle || []) {
      if (t < wg.t0 || t > wg.t1) continue;
      const s = Math.sin((t - wg.t0) * wg.freq * Math.PI * 2);
      const add = (arr, mir) => { arr[0] += wg.amp[0] * s; arr[1] += wg.amp[1] * s; arr[2] += wg.amp[2] * s * mir; };
      if (wg.arm === 'R' || wg.arm === 'both') add(armR, 1);
      if (wg.arm === 'L' || wg.arm === 'both') add(armL, -1);
    }
    rig.armL.rotation.set(...armL); rig.armR.rotation.set(...armR);
    // body life: breathing, talking sway, walk bob, bounce
    const breath = Math.sin(t * 2.3 + A.phase);
    rig.torso.scale.set(1, 1 + breath * 0.012, 1);
    let bob = 0, rock = 0;
    if (walking) { bob = Math.abs(Math.sin(A.walk * 7)) * 0.06; rock = Math.sin(A.walk * 7) * 0.07; }
    for (const b of T.bounce || []) if (t >= b.t0 && t <= b.t1) bob += Math.abs(Math.sin((t - b.t0) * b.freq * Math.PI)) * b.amp;
    ch.position.y += bob;
    ch.rotation.z = rock + Math.sin(t * 3.1 + A.phase) * 0.025 * te;
    // head: nod while talking, tiny idle drift, optional turn track
    const hb = base.headRot;
    const yaw = T.head ? sampleLerp(T.head, t, (a, b, k) => lerp(a, b, k)) : 0;
    rig.head.rotation.set(hb[0] + Math.sin(t * 9.5 + A.phase) * 0.05 * te + Math.sin(t * 1.3 + A.phase) * 0.015,
      hb[1] + yaw + Math.sin(t * 0.9 + A.phase) * 0.03, hb[2] + Math.sin(t * 2.1 + A.phase) * 0.03 * te);
    rig.head.position.y = base.headPos[1] + breath * 0.006;
    // face
    const expr = T.expr ? (sampleStep(T.expr, t)[0] ?? A.initExpr) : A.initExpr;
    const blinkPhase = (t + A.phase * 0.37) % 3.4;
    const blink = !talk && blinkPhase < 0.11 && !['sleep', 'happy', 'cry'].includes(expr);
    faceFor(A, expr, talk, blink);
  }
  // ---- generic object tracks (props, set objects, sub-objects 'id/name')
  for (const [key, T] of Object.entries(tr)) {
    if (actors[key]) continue;
    let o = objs[key];
    if (!o && key.includes('/')) { const [pid, sub] = key.split('/'); o = (objs[pid] || objs['set:' + pid])?.getObjectByName(sub); if (o) objs[key] = o; }
    if (!o) continue;
    const before = o.position.clone();
    if (T.pos) o.position.set(...sampleLerp(T.pos, t));
    if (T.rot) o.rotation.set(...sampleLerp(T.rot, t));
    if (T.rotY) o.rotation.y = sampleLerp(T.rotY, t, (a, b, k) => lerp(a, b, k));
    if (T.scale) o.scale.setScalar(sampleLerp(T.scale, t, (a, b, k) => lerp(a, b, k)));
    if (o.userData.wheels && T.pos) {
      const d = o.position.distanceTo(before);
      o.userData.spin = (o.userData.spin || 0) + d / o.userData.wheelR;
      o.userData.wheels.forEach(wh => { wh.rotation.x = -o.userData.spin; });
    }
  }
  // ---- visibility keys
  for (const v of spec.vis || []) {
    const [aid, prop] = v.id.split(':');
    const o = prop ? actors[aid]?.holds[prop] : objs[aid];
    if (o) o.visible = !!sampleStep(v.keys, t)[0];
  }
  for (const v of spec.setVis || []) { const o = objs['set:' + v.name]; if (o) o.visible = !!sampleStep(v.keys, t)[0]; }
  // ---- TV screen
  if (spec.screen?.length) {
    const [cur] = sampleStep(spec.screen.map(k => [k[0], k]), t);
    const key = cur ? cur[1] + cur[2] : '';
    if (cur && key !== S.screenKey) {
      const scr = objs['set:tv']?.getObjectByName('screen');
      if (scr) { const tex = P.footballTex(cur[1], cur[2]); scr.material.map = tex; scr.material.emissiveMap = tex; scr.material.needsUpdate = true; }
      S.screenKey = key;
    }
  }
  // ---- camera: smooth moves, hard cuts when the view jumps
  const ck = spec.cam;
  let cp = ck[0][1], cl = ck[0][2], cf = ck[0][3];
  for (let i = 0; i < ck.length; i++) {
    const [t0, p0, l0, f0] = ck[i];
    if (t < t0) break;
    cp = p0; cl = l0; cf = f0;
    const nx = ck[i + 1];
    if (nx && t < nx[0]) {
      // explicit 'cut' / 'move' on the next key wins; otherwise a big jump means a hard cut
      const jump = nx[4] === 'cut' ? true : nx[4] === 'move' ? false
        : Math.hypot(...nx[1].map((v, j) => v - p0[j])) > 0.7 || Math.hypot(...nx[2].map((v, j) => v - l0[j])) > 0.6;
      if (!jump) { const k = smooth((t - t0) / (nx[0] - t0)); cp = lerpA(p0, nx[1], k); cl = lerpA(l0, nx[2], k); cf = lerp(f0, nx[3], k); }
    }
  }
  // handheld drift + shakes
  const drift = [Math.sin(t * 0.7) * 0.012, Math.sin(t * 0.9 + 1) * 0.008, Math.sin(t * 0.6 + 2) * 0.01];
  let sh = 0;
  for (const s of spec.shake || []) if (t >= s[0] && t <= s[1]) sh = Math.max(sh, s[2] * (1 - (t - s[0]) / (s[1] - s[0])));
  const fi = Math.floor(t * 30);
  camera.position.set(cp[0] + drift[0] + (hash(fi) - 0.5) * sh * 2, cp[1] + drift[1] + (hash(fi + 99) - 0.5) * sh * 2, cp[2] + drift[2]);
  camera.fov = cf; camera.aspect = S.w / S.h; camera.updateProjectionMatrix();
  camera.lookAt(cl[0] + drift[0] * 0.5, cl[1] + drift[1] * 0.5, cl[2]);
  // ---- render
  S.scene.updateMatrixWorld(true);
  S.composer.render();
  // ---- overlays
  const items = f.overlays || [];
  const okey = items.map(i => i.key + (i.type === 'phone' ? (i.age >= (i.aAt ?? 0.6) ? 'a' : 'q') : '')).join('|');
  if (okey !== S.overlayKey) { S.overlayEls = buildOverlayItems(items, S.w, S.h); S.overlayKey = okey; }
  S.overlayEls.forEach(({ el, base, it }) => { el.style.transform = `${base} scale(${popScale(it.age, it.type).toFixed(3)})`; });
  return true;
}

window.anim = { setup, frame, teardown };
