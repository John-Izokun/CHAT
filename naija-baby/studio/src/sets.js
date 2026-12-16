// Environments. Each returns a Group plus `marks` (handy positions for actors / cameras).
import * as THREE from 'three';
import { blob, lowCyl, lowSphere, mat, mesh, group, ankara, patternTex, rng } from './kit.js';
import * as P from './props.js';

function room({ w, d, h, wall, lower, wainscotH = 1.0, floor, ceil = '#f6f1e6', trim = '#fbf8f0', trimMat, wallMap, lowerMap, frontWall }) {
  const g = group('room');
  const T = trimMat || mat(trim, { rough: 0.6 });
  const wallM = wallMap ? new THREE.MeshStandardMaterial({ map: wallMap, roughness: 0.92 }) : mat(wall, { rough: 0.92, flat: false });
  const lowM = lowerMap ? new THREE.MeshStandardMaterial({ map: lowerMap, roughness: 0.9 }) : mat(lower || wall, { rough: 0.9, flat: false });
  const f = mesh(new THREE.PlaneGeometry(w, d), floor, [0, 0, 0], [-Math.PI / 2, 0, 0]); f.castShadow = false; g.add(f);
  const c = mesh(new THREE.PlaneGeometry(w, d), mat(ceil, { flat: false, side: THREE.DoubleSide }), [0, h, 0], [Math.PI / 2, 0, 0]); c.castShadow = false; g.add(c);
  if (frontWall !== false) {
    const fw = patternTex((x, S) => {
      const lowF = wainscotH / h;
      x.fillStyle = frontWall?.upper || wall || '#ddd'; x.fillRect(0, 0, S, S);
      if (wallMap) { x.drawImage(wallMap.image, 0, 0, S, S); }
      x.fillStyle = frontWall?.lower || lower || wall || '#ccc'; x.fillRect(0, S * (1 - lowF), S, S * lowF);
      if (lowerMap) { x.drawImage(lowerMap.image, 0, S * (1 - lowF), S, S * lowF); }
      x.fillStyle = frontWall?.trim || trim; x.fillRect(0, S * (1 - lowF) - 6, S, 10); x.fillRect(0, 0, S, 14); x.fillRect(0, S - 10, S, 10);
    }, [1, 1], 512);
    fw.wrapS = fw.wrapT = THREE.ClampToEdgeWrapping;
    const fwm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: fw, roughness: 0.92, side: THREE.FrontSide }));
    fwm.position.set(0, h / 2, d / 2); fwm.rotation.y = Math.PI; fwm.receiveShadow = true;
    g.add(fwm);
  }
  const walls = [
    { pos: [0, h / 2, -d / 2 - 0.05], size: [w + 0.2, h, 0.1], n: [0, 0, 1], len: w },
    { pos: [-w / 2 - 0.05, h / 2, 0], size: [0.1, h, d], n: [1, 0, 0], len: d },
    { pos: [w / 2 + 0.05, h / 2, 0], size: [0.1, h, d], n: [-1, 0, 0], len: d },
  ];
  for (const W of walls) {
    const wm = mesh(new THREE.BoxGeometry(...W.size), wallM, W.pos); wm.castShadow = false; g.add(wm);
    const off = (k) => W.pos.map((v, i) => i === 1 ? v : v + W.n[i] * k);
    const along = W.n[0] !== 0 ? [0.04, 1, W.len] : [W.len, 1, 0.04];
    const strip = (y, hh, depth, m) => { const sz = along.map((v, i) => i === 1 ? hh : (v === 0.04 ? depth : v)); const s = mesh(new THREE.BoxGeometry(...sz), m, off(0.06 + depth / 2)); s.position.y = y; s.castShadow = false; g.add(s); };
    strip(wainscotH / 2, wainscotH, 0.03, lowM);     // lower panel
    strip(wainscotH, 0.07, 0.06, T);                  // chair rail
    strip(0.06, 0.12, 0.05, T);                       // baseboard
    strip(h - 0.08, 0.16, 0.1, T);                    // crown moulding
  }
  return g;
}

// ------------------------------------------------------------------ POOR
export function poorHouse(o = {}) {
  const w = 6, d = 5, h = 3;
  const g = room({
    w, d, h, wainscotH: 1.1,
    wallMap: P.tex.stainedWall('#c6e3d7'), lowerMap: P.tex.stainedWall('#4f9a8a'),
    floor: new THREE.MeshStandardMaterial({ map: P.tex.cement([3, 3]), roughness: 0.95 }),
    trim: '#eef3ee', ceil: '#eef0ea', frontWall: { upper: '#c6e3d7', lower: '#4f9a8a', trim: '#eef3ee' },
  });
  // vinyl carpet
  const lino = mesh(new THREE.BoxGeometry(3.8, 0.012, 3.0), new THREE.MeshStandardMaterial({ map: P.tex.lino([3, 2.4]), roughness: 0.6 }), [-0.2, 0.006, 0.1]);
  lino.castShadow = false; g.add(lino);
  // back wall dressing
  const win = P.windowBars(1.3, 1.1); win.position.set(-1.3, 1.75, -d / 2 + 0.02); g.add(win);
  const curt = P.curtain(0.55, 1.4, mat('#ffffff', { map: ankara(['#f29a1d', '#1b4f9c', '#ffd94a', '#d8382c'], 'leaves', [1, 2], 11) }));
  curt.position.set(-2.15, 2.4, -d / 2 + 0.12); g.add(curt);
  const cal = P.calendar(); cal.position.set(1.55, 1.95, -d / 2 + 0.03); g.add(cal);
  const clk = P.wallClock(); clk.position.set(0.25, 2.45, -d / 2 + 0.03); g.add(clk);
  const photo = P.wallFrame(0.55, 0.42, (x, S) => {
    x.fillStyle = '#d9c7a4'; x.fillRect(0, 0, S, S);
    x.fillStyle = '#5a3a22';
    [[0.3, 0.55, 0.13], [0.62, 0.5, 0.15], [0.47, 0.7, 0.09]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a * S, b * S, r * S, 0, 7); x.fill(); x.fillRect(a * S - r * S, b * S + r * S * 0.8, r * S * 2, S); });
  }, '#7a5230'); photo.position.set(2.35, 1.85, -d / 2 + 0.03); g.add(photo);
  // "God's time is the best" plaque
  const plaque = P.wallFrame(0.9, 0.22, (x, S) => {
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, S, S);
    x.fillStyle = '#1f6f3f'; x.font = `900 ${S * 0.072}px Nunito, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.save(); x.scale(1, 4); x.fillText("GOD'S TIME IS THE BEST", S / 2, S / 8); x.restore();
  }, '#c9a35a'); plaque.position.set(-1.3, 2.62, -d / 2 + 0.03); g.add(plaque);
  if (o.junior) return juniorParlour(g, w, d, h);
  // TV on a low stand + DVD player
  const stand = P.woodTable(0.9, 0.5, 0.5, '#6b3a1e'); stand.position.set(0.3, 0, -d / 2 + 0.35); g.add(stand);
  const tv = P.crtTV(); tv.position.set(0.3, 0.53, -d / 2 + 0.38); g.add(tv);
  // plastic chairs + center table
  const t = P.woodTable(0.95, 0.6, 0.48); t.position.set(-0.3, 0, 0.35); g.add(t);
  const doily = P.doily(0.24); doily.position.set(-0.3, 0.515, 0.35); g.add(doily);
  const flask = group('flask', [mesh(lowCyl(0.08, 0.08, 0.3, 8), mat('#d8382c', { rough: 0.4 }), [0, 0.15, 0]), mesh(lowCyl(0.06, 0.08, 0.06, 8), mat('#f2f2f2'), [0, 0.33, 0])]);
  flask.position.set(-0.1, 0.51, 0.3); g.add(flask);
  const cup = mesh(lowCyl(0.05, 0.04, 0.1, 8), mat('#f3efe6'), [-0.45, 0.57, 0.42]); g.add(cup);
  [[-2.25, -0.55, 1.1], [0.85, -1.25, -0.5], [-0.3, -0.9, 0]].forEach(([x, z, r], i) => { const c = P.plasticChair(i === 2 ? '#d8382c' : '#f4f4f0'); c.position.set(x, 0, z); c.rotation.y = r; g.add(c); });
  const fan = P.standingFan(); fan.position.set(-2.55, 0, -1.6); fan.rotation.y = 0.7; g.add(fan);
  // kitchen corner (stove on the floor, pot of soup)
  const stove = P.kerosineStove(); stove.position.set(2.2, 0, -1.25); g.add(stove);
  const pot = P.soupPot(7); pot.position.set(2.2, 0.3, -1.25); pot.name = 'pot'; g.add(pot);
  const jc = P.jerrycan(); jc.position.set(2.7, 0, 0.35); jc.rotation.y = -1.2; g.add(jc);
  const bk = P.bucket(); bk.position.set(2.65, 0, -0.55); g.add(bk);
  const shelf = P.woodTable(0.7, 0.4, 0.9, '#7a4a26'); shelf.position.set(2.7, 0, -2.25); g.add(shelf);
  [['#f3efe6', 0], ['#1d4fa0', 0.18], ['#d8382c', -0.18]].forEach(([c, x]) => g.add(mesh(lowCyl(0.12, 0.09, 0.06, 10), mat(c), [2.7 + x, 0.96, -2.25])));
  // hanging bulb
  const bulb = P.hangingBulb(0.5); bulb.position.set(-0.3, h, 0.2); g.add(bulb);
  const ptLight = new THREE.PointLight('#ffe2a8', 2.2, 7, 1.5); ptLight.position.set(-0.3, h - 0.65, 0.2); g.add(ptLight);
  // door with lace curtain on the left wall
  const door = mesh(new THREE.BoxGeometry(0.06, 2.2, 1.0), mat('#3a2a1e'), [-w / 2 + 0.06, 1.1, 1.4]); g.add(door);
  const lace = P.curtain(1.0, 2.0, mat('#f4c9d6', { opacity: 0.9, side: THREE.DoubleSide }));
  lace.rotation.y = Math.PI / 2; lace.position.set(-w / 2 + 0.12, 2.2, 1.4); g.add(lace);
  const rm = P.mat_raffia(1.3, 0.8); rm.position.set(-1.75, 0, 1.05); rm.rotation.y = Math.PI / 2; g.add(rm);
  return { group: g, marks: {
    center: [-0.3, 0, 0.9], pot: [2.2, 0, -1.25], potFront: [1.75, 0, -0.65], door: [-2.6, 0, 1.4], tv: [0.3, 0, -1.9],
    chair: [-2.25, 0, -0.55], chair2: [0.85, 0, -1.25], mat: [-1.75, 0, 1.05],
  } };
}

// Episode 1 (Junior) layout: TV under the window, Papa's sofa facing it, kitchen corner right,
// open floor centre-right for the quiz, generator in the back-left corner.
function juniorParlour(g, w, d, h) {
  const stand = P.woodTable(1.1, 0.55, 0.45, '#6b3a1e'); stand.position.set(-1.3, 0, -d / 2 + 0.4); g.add(stand);
  const tv = P.boxTV(P.footballTex()); tv.position.set(-1.3, 0.48, -d / 2 + 0.42); tv.name = 'tv'; g.add(tv);
  const so = P.poorSofa(2.0); so.position.set(-1.3, 0, 0.55); so.rotation.y = Math.PI; so.name = 'sofa'; g.add(so);
  const side = P.woodTable(0.45, 0.45, 0.5, '#7a4a26'); side.position.set(-2.65, 0, 0.6); g.add(side);
  const flask = group('flask', [mesh(lowCyl(0.08, 0.08, 0.3, 8), mat('#d8382c', { rough: 0.4 }), [0, 0.15, 0]), mesh(lowCyl(0.06, 0.08, 0.06, 8), mat('#f2f2f2'), [0, 0.33, 0])]);
  flask.position.set(-2.65, 0.53, 0.6); g.add(flask);
  const gen = P.generator(); gen.position.set(-2.45, 0, -1.6); gen.rotation.y = 0.5; gen.name = 'generator'; g.add(gen);
  const cloth = P.clothCover(0.78, 0.66, 0.6); cloth.position.set(-2.45, 0, -1.6); cloth.rotation.y = 0.5; cloth.name = 'genCloth'; cloth.visible = false; g.add(cloth);
  const fan = P.standingFan(); fan.position.set(0.6, 0, -2.0); fan.rotation.y = -0.2; g.add(fan);
  const chair = P.plasticChair('#f4f4f0'); chair.position.set(2.55, 0, 1.55); chair.rotation.y = -2.2; g.add(chair);
  // kitchen corner
  const stove = P.kerosineStove(); stove.position.set(2.2, 0, -1.25); g.add(stove);
  const pot = P.soupPot(7); pot.position.set(2.2, 0.3, -1.25); pot.name = 'pot'; g.add(pot);
  const jc = P.jerrycan(); jc.position.set(1.55, 0, -1.95); jc.rotation.y = 0.3; jc.name = 'jerrycan'; g.add(jc);
  const bk = P.bucket(); bk.position.set(2.65, 0, -0.45); g.add(bk);
  const shelf = P.woodTable(0.7, 0.4, 0.9, '#7a4a26'); shelf.position.set(2.7, 0, -2.25); g.add(shelf);
  [['#f3efe6', 0], ['#1d4fa0', 0.18], ['#d8382c', -0.18]].forEach(([c, x]) => g.add(mesh(lowCyl(0.12, 0.09, 0.06, 10), mat(c), [2.7 + x, 0.96, -2.25])));
  const bulb = P.hangingBulb(0.5); bulb.position.set(0.2, h, 0.2); g.add(bulb);
  const ptLight = new THREE.PointLight('#ffe2a8', 2.2, 7, 1.5); ptLight.position.set(0.2, h - 0.65, 0.2); g.add(ptLight);
  const door = mesh(new THREE.BoxGeometry(0.06, 2.2, 1.0), mat('#3a2a1e'), [-w / 2 + 0.06, 1.1, 1.6]); g.add(door);
  const lace = P.curtain(1.0, 2.0, mat('#f4c9d6', { opacity: 0.9, side: THREE.DoubleSide }));
  lace.rotation.y = Math.PI / 2; lace.position.set(-w / 2 + 0.12, 2.2, 1.6); g.add(lace);
  return { group: g, marks: {
    sofa: [-1.3, 0, 0.6], tv: [-1.3, 0, -1.9], stove: [2.2, 0, -1.25], cook: [1.55, 0, -0.75], gen: [-2.45, 0, -1.6],
    quizJ: [0.55, 0, 0.95], quizW: [1.25, 0, 0.95], quizA: [2.05, 0, 0.35], quizM: [-0.2, 0, 0.35], jerry: [1.55, 0, -1.95], door: [-2.6, 0, 1.6],
  } };
}

// Outside the house: dirt compound, face-me-I-face-you facade, road in front, Papa's Corolla.
export function compound() {
  const g = group('compound');
  const ground = mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: P.tex.dirt([10, 7]), color: '#ffe2bd', roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  ground.castShadow = false; g.add(ground);
  const road = mesh(new THREE.PlaneGeometry(60, 4.2), mat('#55565a', { flat: false, rough: 0.95 }), [0, 0.01, 5.2], [-Math.PI / 2, 0, 0]); road.castShadow = false; g.add(road);
  for (let i = 0; i < 12; i++) g.add(mesh(new THREE.PlaneGeometry(1.4, 0.14), mat('#f2c418', { flat: false }), [-24 + i * 4.2, 0.02, 5.2], [-Math.PI / 2, 0, 0], 1, false));
  // house facade
  const wallT = P.tex.stainedWall('#c6e3d7');
  const fac = mesh(new THREE.BoxGeometry(11, 3.2, 0.4), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.95 }), [0, 1.6, -3]); g.add(fac);
  g.add(mesh(new THREE.BoxGeometry(11.02, 1.0, 0.42), mat('#4f9a8a'), [0, 0.5, -3]));
  const roof = mesh(new THREE.BoxGeometry(11.8, 0.12, 2.6), new THREE.MeshStandardMaterial({ map: patternTex((x, S) => { x.fillStyle = '#8d9196'; x.fillRect(0, 0, S, S); for (let i = 0; i < S; i += 16) { x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(i, 0, 5, S); } x.fillStyle = 'rgba(140,70,30,0.35)'; x.fillRect(S * 0.6, 0, S * 0.2, S); }, [6, 1]), roughness: 0.6, metalness: 0.3 }), [0, 3.45, -2.4], [0.18, 0, 0]);
  g.add(roof);
  const door = mesh(new THREE.BoxGeometry(1.0, 2.2, 0.06), mat('#6b3a1e'), [-1.6, 1.1, -2.77]); g.add(door);
  for (const x of [-4, 0.6, 3.6]) { const wb = P.windowBars(1.3, 1.1); wb.position.set(x, 1.75, -2.78); g.add(wb); }
  g.add(mesh(new THREE.BoxGeometry(1.6, 0.12, 1.2), mat('#a0a0a0'), [-1.6, 0.06, -2.3]));
  // dressing: washing line, palm, pole, generator, chicken, bucket
  const wl = P.washingLine(4); wl.position.set(3.4, 2.2, -1.2); g.add(wl);
  const palm = P.pottedPalm(3.2); palm.children[0].visible = false; palm.scale.setScalar(1.5); palm.position.set(-6.2, 0, -1.2); g.add(palm);
  g.add(mesh(lowCyl(0.1, 0.12, 7, 6), mat('#6a5a4a'), [6.5, 3.5, 3.1]));
  g.add(mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), mat('#6a5a4a'), [6.5, 6.6, 3.1]));
  const gen = P.generator(); gen.position.set(4.9, 0, -2.2); gen.scale.setScalar(1.3); g.add(gen);
  const ck = P.chicken(); ck.position.set(-0.5, 0, 2.7); ck.rotation.y = -0.9; ck.scale.setScalar(0.9); g.add(ck);
  const bk = P.bucket(); bk.position.set(-3.1, 0, -2.2); g.add(bk);
  const car = P.corolla(); car.position.set(-3.2, 0, 1.4); car.rotation.y = Math.PI / 2; car.name = 'corolla'; g.add(car);
  const R = rng(5);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    const hh = 3 + R() * 2;
    g.add(mesh(blob(5, hh, 4, { round: 0.06, seg: 2 }), mat(['#f2d48a', '#f4b6a6', '#e8e2d0', '#c6d98a'][i % 4]), [s * (9 + i * 5.2), hh / 2, -3.5 - R() * 2]));
  }
  for (let i = 0; i < 8; i++) g.add(mesh(blob(4, 3 + R() * 2, 4, { round: 0.06, seg: 2 }), mat(['#e8e2d0', '#9fd3c7', '#f2e6b8'][i % 3]), [-20 + i * 5.5, 1.8, 11.5]));
  return { group: g, marks: { door: [-1.6, 0, -2.0], front: [0, 0, 0], corolla: [-3.2, 0, 1.4], stop: [2.2, 0, 4.9] } };
}

// ------------------------------------------------------------------ RICH
export function mansion() {
  const w = 10, d = 8, h = 4.4;
  const GOLD = P.GOLD();
  const g = room({ w, d, h, wall: '#f6eedd', lower: '#fffaf0', wainscotH: 1.2, trimMat: GOLD, frontWall: { upper: '#f6eedd', lower: '#fffaf0', trim: '#d4a637' },
    floor: new THREE.MeshStandardMaterial({ map: P.tex.marble([5, 4]), roughness: 0.25, metalness: 0.05 }), ceil: '#fbf6ec' });
  // round royal rug
  const rug = mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.015, 40), new THREE.MeshStandardMaterial({ map: patternTex((x, S) => {
    const cs = ['#7a1420', '#c99a1e', '#7a1420', '#f3e2b8', '#7a1420', '#c99a1e', '#3a0a10'];
    cs.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(S / 2, S / 2, S / 2 * (1 - i * 0.13), 0, 7); x.fill(); });
    x.strokeStyle = '#f3e2b8'; x.lineWidth = 3; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; x.beginPath(); x.moveTo(S / 2, S / 2); x.lineTo(S / 2 + Math.cos(a) * S * 0.36, S / 2 + Math.sin(a) * S * 0.36); x.stroke(); }
  }), roughness: 0.9 }), [0, 0.008, 0.6]);
  rug.castShadow = false; g.add(rug);
  // sofa + portrait of Chief
  const so = P.sofa(3.4); so.position.set(0, 0, -d / 2 + 0.75); g.add(so);
  const portrait = P.wallFrame(1.5, 1.8, (x, S) => {
    const gr = x.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#5a2a7a'); gr.addColorStop(1, '#2a0a3a'); x.fillStyle = gr; x.fillRect(0, 0, S, S);
    x.fillStyle = '#4b2a8a'; x.beginPath(); x.moveTo(S * 0.1, S); x.lineTo(S * 0.3, S * 0.6); x.lineTo(S * 0.7, S * 0.6); x.lineTo(S * 0.9, S); x.fill();
    x.fillStyle = '#573420'; x.fillRect(S * 0.36, S * 0.28, S * 0.28, S * 0.32);
    x.fillStyle = '#4b2a8a'; x.fillRect(S * 0.33, S * 0.16, S * 0.36, S * 0.14); x.save(); x.translate(S * 0.6, S * 0.12); x.rotate(-0.5); x.fillRect(-S * 0.1, -S * 0.05, S * 0.28, S * 0.1); x.restore();
    x.fillStyle = '#d8462a'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(S * (0.38 + i * 0.018), S * (0.62 + Math.sin(i / 13 * Math.PI) * 0.06), S * 0.012, 0, 7); x.fill(); }
    x.fillStyle = '#111'; x.fillRect(S * 0.4, S * 0.4, S * 0.07, S * 0.03); x.fillRect(S * 0.53, S * 0.4, S * 0.07, S * 0.03);
    x.fillStyle = '#f0c24a'; x.font = `900 ${S * 0.06}px Nunito, sans-serif`; x.textAlign = 'center'; x.fillText('CHIEF (DR.) ADEWALE', S / 2, S * 0.95);
  }, '#d4a637'); portrait.scale.setScalar(1.0); portrait.position.set(0, 2.75, -d / 2 + 0.04); g.add(portrait);
  // TV on right wall
  const tv = P.flatTV(2.6, '#123a6a'); tv.rotation.y = -Math.PI / 2; tv.position.set(w / 2 - 0.04, 2.2, 0.5); g.add(tv);
  // columns, vases, palms, AC, chandelier
  [-1, 1].forEach(s => { const c = P.column(h); c.position.set(s * 3.9, 0, -d / 2 + 0.6); g.add(c); });
  [-1, 1].forEach(s => { const v = P.vase(1.0, s > 0 ? '#1d3f8a' : '#7a1420'); v.position.set(s * 2.25, 0, -d / 2 + 0.6); g.add(v); });
  [-1, 1].forEach(s => { const p = P.pottedPalm(1.9); p.position.set(s * 4.4, 0, -d / 2 + 1.6); g.add(p); });
  const ac = P.acUnit(); ac.position.set(2.6, 3.6, -d / 2 + 0.13); g.add(ac);
  const ch = P.chandelier(1.3); ch.position.set(0, h - 0.6, 0.3); g.add(ch);
  const cl = new THREE.PointLight('#fff1c8', 5, 12, 1.4); cl.position.set(0, h - 1.1, 0.3); g.add(cl);
  // glass coffee table
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe8ef', transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.1 });
  const ct = group('coffee', [mesh(new THREE.BoxGeometry(1.6, 0.05, 0.8), glass, [0, 0.45, 0])]);
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) ct.add(mesh(lowCyl(0.025, 0.025, 0.45, 6), GOLD, [x * 0.75, 0.22, z * 0.35]));
  ct.add(mesh(lowCyl(0.25, 0.22, 0.04, 12), GOLD, [0, 0.5, 0]));
  ['#d8261c', '#f0b020', '#3a8a2a', '#f0b020', '#7a2a8a'].forEach((c, i) => ct.add(mesh(lowSphere(0.06, 0), mat(c), [Math.cos(i * 1.3) * 0.12, 0.57, Math.sin(i * 1.3) * 0.12])));
  ct.position.set(0, 0, -d / 2 + 2.3); g.add(ct);
  // drapes on left wall with window
  const win = mesh(new THREE.PlaneGeometry(2.4, 2.8), new THREE.MeshBasicMaterial({ color: '#cde9ff' }), [-w / 2 + 0.02, 2.1, -0.5], [0, Math.PI / 2, 0]); g.add(win);
  [-1, 1].forEach(s => { const c = P.curtain(1.0, 3.4, mat('#e2b84a', { rough: 0.5 })); c.rotation.y = Math.PI / 2; c.position.set(-w / 2 + 0.2, 3.95, -0.5 + s * 1.5); g.add(c); });
  return { group: g, marks: { sofa: [0, 0, -2.9], sofaL: [-1.0, 0, -2.9], sofaR: [1.0, 0, -2.9], center: [0, 0, 0.6], front: [0, 0, 1.8] } };
}

// ------------------------------------------------------------------ JUJU CAVE
export function cave() {
  const g = group('cave');
  const R = rng(5);
  const rockM = new THREE.MeshStandardMaterial({ map: P.tex.rock([4, 2]), roughness: 0.95, flatShading: true, color: '#b08a7a' });
  const floor = mesh(new THREE.CircleGeometry(9, 24), new THREE.MeshStandardMaterial({ map: P.tex.dirt([5, 5]), roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  floor.castShadow = false; g.add(floor);
  // rocky dome
  const domeG = new THREE.IcosahedronGeometry(7, 2);
  const p = domeG.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const s = 1 + (Math.sin(v.x * 1.7) * Math.cos(v.z * 1.3) + Math.sin(v.y * 2.1)) * 0.06; p.setXYZ(i, v.x * s, v.y * s, v.z * s); }
  domeG.computeVertexNormals();
  const dome = mesh(domeG, rockM, [0, 0.5, -1.5], [0, 0, 0], [1.25, 0.72, 1.0]);
  dome.material.side = THREE.BackSide; dome.castShadow = false; g.add(dome);
  // boulders along the walls
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI * 0.95 + i / 13 * Math.PI * 0.9 * 1.0;
    const r = 5.2 + R() * 1.2;
    const b = mesh(lowSphere(0.6 + R() * 0.8, 1, 0.35, i), rockM, [Math.cos(a) * r, 0.2, Math.sin(a) * r * 0.85 - 1.2], [R(), R(), R()]);
    g.add(b);
  }
  // shrine platform with red cloth
  const red = mat('#c8161d', { rough: 0.75 });
  const plat = mesh(blob(3.6, 0.5, 1.3, { round: 0.3, seg: 3, seed: 3, jitter: 0.04 }), mat('#7a4a2c'), [0, 0.25, -3.4]); g.add(plat);
  g.add(mesh(blob(3.7, 0.08, 1.35, { round: 0.2, seg: 3, jitter: 0.02 }), red, [0, 0.52, -3.4]));
  g.add(mesh(new THREE.BoxGeometry(3.7, 0.4, 0.04), red, [0, 0.33, -2.74]));
  // white cloth with chalk patterns behind
  const banner = mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshStandardMaterial({ map: patternTex((x, S) => {
    x.fillStyle = '#8e0e14'; x.fillRect(0, 0, S, S);
    x.strokeStyle = '#f4efe6'; x.lineWidth = 10; x.lineCap = 'round';
    x.beginPath(); x.arc(S / 2, S / 2, S * 0.3, 0, 7); x.stroke();
    x.beginPath(); x.arc(S / 2, S / 2, S * 0.14, 0, 7); x.stroke();
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; x.beginPath(); x.moveTo(S / 2 + Math.cos(a) * S * 0.33, S / 2 + Math.sin(a) * S * 0.33); x.lineTo(S / 2 + Math.cos(a) * S * 0.45, S / 2 + Math.sin(a) * S * 0.45); x.stroke(); }
    x.fillStyle = '#f4efe6'; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; x.beginPath(); x.arc(S / 2 + Math.cos(a) * S * 0.22, S / 2 + Math.sin(a) * S * 0.22, 7, 0, 7); x.fill(); }
    x.fillStyle = '#111'; x.fillRect(0, 0, S, 18); x.fillRect(0, S - 18, S, 18);
  }), roughness: 0.9, side: THREE.DoubleSide }), [0, 2.0, -4.15], [0.05, 0, 0]);
  g.add(banner);
  // shrine objects
  const tot = P.totem(1.3); tot.position.set(0, 0.55, -3.6); g.add(tot);
  [[-1.2, -3.3, 1], [1.25, -3.35, 0.85]].forEach(([x, z, s]) => { const sk = P.skull(s); sk.position.set(x, 0.56, z); sk.rotation.y = -x * 0.3; g.add(sk); });
  [[-0.65, -3.1], [0.7, -3.15]].forEach(([x, z]) => { const cp = P.clayPot(1.1); cp.position.set(x, 0.56, z); g.add(cp); });
  const cw = P.cowriePile(36, 0.28); cw.position.set(0.0, 0.56, -2.95); g.add(cw);
  [[-1.6, -3.0, '#d01818', 0.35], [-0.35, -2.95, '#f4efe6', 0.25], [0.35, -2.9, '#d01818', 0.3], [1.6, -3.05, '#f4efe6', 0.4], [-1.45, -3.6, '#d01818', 0.45], [1.5, -3.65, '#d01818', 0.3]]
    .forEach(([x, z, c, hh]) => { const k = P.candle(hh, c); k.position.set(x, 0.56, z); g.add(k); });
  // cracked mirror
  const mir = P.wallFrame(0.55, 0.75, (x, S) => {
    const gr = x.createLinearGradient(0, 0, S, S); gr.addColorStop(0, '#dfe9f0'); gr.addColorStop(1, '#8aa0b0'); x.fillStyle = gr; x.fillRect(0, 0, S, S);
    x.strokeStyle = '#2a2a2a'; x.lineWidth = 3; for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(S * 0.55, S * 0.4); x.lineTo(S * 0.55 + Math.cos(k) * S * 0.6, S * 0.4 + Math.sin(k * 1.7) * S * 0.6); x.stroke(); }
  }, '#3a1a0e'); mir.position.set(-1.9, 1.7, -3.9); mir.rotation.set(0, 0.35, 0.08); g.add(mir);
  // feathers stuck in the platform
  for (let i = 0; i < 5; i++) g.add(mesh(blob(0.05, 0.35, 0.012, { round: 0.6, seg: 2, seed: 50 + i }), mat(i % 2 ? '#161616' : '#f6f2ea'), [-0.95 + i * 0.12, 0.75, -3.75], [0, 0, (i - 2) * 0.2]));
  // fire pit
  const pit = group('firepit');
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; pit.add(mesh(lowSphere(0.14, 0, 0.3, i), mat('#5a4a44'), [Math.cos(a) * 0.45, 0.08, Math.sin(a) * 0.45])); }
  for (let i = 0; i < 4; i++) pit.add(mesh(lowCyl(0.04, 0.05, 0.6, 5), mat('#3a2010'), [0, 0.12, 0], [Math.PI / 2, i * 0.8, 0]));
  [[0, 0, 1.6], [0.12, 0.08, 1.1], [-0.12, -0.06, 1.2], [0.05, -0.12, 0.9]].forEach(([x, z, s]) => { const f = P.flame(s); f.position.set(x, 0.1, z); pit.add(f); });
  pit.position.set(0, 0, -1.1);
  g.add(pit);
  // red cloth strips hanging from the ceiling
  for (let i = 0; i < 7; i++) g.add(mesh(blob(0.22, 1.6 + R() * 0.8, 0.02, { round: 0.3, seg: 2, seed: 60 + i }), red, [-3 + i, 3.9, -2.8 + R() * 0.6], [0, R() - 0.5, (R() - 0.5) * 0.2]));
  // white fowl waiting for its fate
  const ck = P.chicken(); ck.position.set(2.2, 0, -2.3); ck.rotation.y = -0.6; g.add(ck);
  const sk3 = P.skull(0.7); sk3.position.set(-2.6, 0, -1.6); sk3.rotation.y = 0.8; g.add(sk3);
  return { group: g, marks: { shrine: [0, 0, -2.4], left: [-1.6, 0, -1.2], right: [1.5, 0, -1.4], entrance: [0, 0, 2.5], fire: [0, 0, -1.1] }, fires: [[0, 1.0, -1.1], [0, 1.2, -3.0]] };
}

// ------------------------------------------------------------------ LAGOS STREET
export function street() {
  const g = group('street');
  const road = mesh(new THREE.PlaneGeometry(9, 60), mat('#55565a', { flat: false, rough: 0.95 }), [0, 0, -20], [-Math.PI / 2, 0, 0]); road.castShadow = false; g.add(road);
  for (let i = 0; i < 14; i++) g.add(mesh(new THREE.PlaneGeometry(0.18, 1.6), mat('#f2c418', { flat: false }), [0, 0.01, 6 - i * 4], [-Math.PI / 2, 0, 0], 1, false));
  [-1, 1].forEach(s => {
    const walk = mesh(new THREE.BoxGeometry(3, 0.18, 60), mat('#bdb3a3'), [s * 6, 0.09, -20]); walk.castShadow = false; g.add(walk);
    const dirt = mesh(new THREE.PlaneGeometry(20, 60), mat('#b88a5a', { flat: false }), [s * 17, 0.02, -20], [-Math.PI / 2, 0, 0]); dirt.castShadow = false; g.add(dirt);
  });
  const R = rng(8);
  const walls = ['#f2d48a', '#9fd3c7', '#f4b6a6', '#e8e2d0', '#c6d98a', '#f2e6b8'];
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
    const hh = 3 + R() * 2.5, ww = 4 + R() * 2;
    const hs = group('house', [
      mesh(blob(ww, hh, 5, { round: 0.06, seg: 2, jitter: 0.02 }), mat(walls[(i * 2 + (s > 0 ? 1 : 0)) % walls.length]), [0, hh / 2, 0]),
      mesh(new THREE.ConeGeometry(ww * 0.78, 1.4, 4), mat(R() > 0.5 ? '#6a6a6a' : '#8a3a2a'), [0, hh + 0.7, 0], [0, Math.PI / 4, 0], [1, 1, 0.9]),
    ], [s * (10 + R()), 0, 4 - i * 6.2]);
    for (let k = 0; k < 2; k++) hs.add(mesh(new THREE.BoxGeometry(0.9, 0.9, 0.05), mat('#3a5a7a', { rough: 0.2 }), [-s * 0 + (k - 0.5) * 1.6, hh * 0.6, 2.52]));
    hs.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
    g.add(hs);
  }
  // electric poles with tangled wires
  for (let i = 0; i < 6; i++) {
    const z = 3 - i * 9;
    g.add(mesh(lowCyl(0.1, 0.12, 7, 6), mat('#6a5a4a'), [5.2, 3.5, z]));
    g.add(mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), mat('#6a5a4a'), [5.2, 6.6, z]));
    for (let k = 0; k < 3; k++) {
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(4.6 + k * 0.5, 6.6, z), new THREE.Vector3(4.6 + k * 0.5 + (R() - 0.5), 5.6 - R(), z - 4.5), new THREE.Vector3(4.6 + k * 0.5, 6.6, z - 9));
      g.add(mesh(new THREE.TubeGeometry(curve, 12, 0.015, 3), mat('#111'), [0, 0, 0], [0, 0, 0], 1, false));
    }
  }
  // palm trees
  for (let i = 0; i < 5; i++) { const pp = P.pottedPalm(3.2); pp.children[0].visible = false; pp.position.set(-7 + (i % 2) * 0.6, 0, 2 - i * 8); pp.scale.setScalar(1.6); g.add(pp); }
  // danfo + kiosk
  const bus = P.danfo(); bus.position.set(1.8, 0, -4); bus.rotation.y = Math.PI + 0.05; g.add(bus);
  const kiosk = group('kiosk', [
    mesh(new THREE.BoxGeometry(2, 2, 1.6), mat('#2a62b8'), [0, 1, 0]),
    mesh(new THREE.BoxGeometry(2.4, 0.1, 2.0), mat('#d8382c'), [0, 2.1, 0.2]),
    mesh(new THREE.BoxGeometry(1.6, 0.8, 0.05), mat('#1a1a1a'), [0, 1.3, 0.81]),
  ], [-6.2, 0.18, -3]);
  kiosk.rotation.y = 0.4; g.add(kiosk);
  return { group: g, marks: { walk: [-5.5, 0.18, 0], road: [0, 0, 0] } };
}

export const SETS = { poorHouse, parlour: () => poorHouse({ junior: true }), mansion, cave, street, compound };
