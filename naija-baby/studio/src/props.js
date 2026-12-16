// Naija household + shrine props, all low-poly.
import * as THREE from 'three';
import { blob, lowCyl, lowSphere, mat, mesh, group, patternTex, ankara, rng } from './kit.js';

const GOLD = () => mat('#f0b93a', { rough: 0.3, metal: 0.75 });

// ---------- textures ----------
export const tex = {
  planks: (c1 = '#c98a4e', c2 = '#b4743d', rep = [4, 4]) => patternTex((x, S) => {
    const R = rng(5); const rows = 8;
    for (let r = 0; r < rows; r++) {
      let xx = -R() * S * 0.5;
      while (xx < S) {
        const len = S * (0.35 + R() * 0.4);
        const t = R();
        x.fillStyle = t > 0.5 ? c1 : c2; x.globalAlpha = 1;
        x.fillRect(xx, r * S / rows, len, S / rows);
        x.globalAlpha = 0.08; x.fillStyle = '#000';
        for (let g = 0; g < 4; g++) x.fillRect(xx, r * S / rows + R() * S / rows, len, 1.5);
        x.globalAlpha = 0.35; x.fillRect(xx, r * S / rows, 2, S / rows);
        xx += len;
      }
      x.globalAlpha = 0.35; x.fillStyle = '#3a200e'; x.fillRect(0, r * S / rows, S, 2);
    }
    x.globalAlpha = 1;
  }, rep, 512),
  cement: (rep = [3, 3]) => patternTex((x, S) => {
    const R = rng(9);
    x.fillStyle = '#8d8a84'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 1800; i++) { x.fillStyle = `rgba(${R() > 0.5 ? '255,255,255' : '0,0,0'},${R() * 0.08})`; x.fillRect(R() * S, R() * S, 2 + R() * 5, 2 + R() * 5); }
    x.strokeStyle = 'rgba(40,30,20,0.35)'; x.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) { x.beginPath(); let px = R() * S, py = R() * S; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (R() - 0.5) * 60; py += (R() - 0.3) * 40; x.lineTo(px, py); } x.stroke(); }
  }, rep, 512),
  lino: (rep = [3, 3]) => patternTex((x, S) => { // patterned vinyl "carpet" seen in many Naija parlours
    x.fillStyle = '#7a2a1c'; x.fillRect(0, 0, S, S);
    const c = S / 4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const cx = i * c + c / 2, cy = j * c + c / 2;
      x.fillStyle = (i + j) % 2 ? '#9b3a22' : '#6a2014'; x.fillRect(i * c + 3, j * c + 3, c - 6, c - 6);
      x.fillStyle = '#e8b04a';
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.beginPath(); x.ellipse(cx + Math.cos(a) * c * 0.2, cy + Math.sin(a) * c * 0.2, c * 0.08, c * 0.04, a, 0, 7); x.fill(); }
      x.fillStyle = '#f3e3c0'; x.beginPath(); x.arc(cx, cy, c * 0.08, 0, 7); x.fill();
    }
    x.strokeStyle = '#e8b04a'; x.lineWidth = 3; x.strokeRect(2, 2, S - 4, S - 4);
  }, rep, 512),
  marble: (rep = [3, 3]) => patternTex((x, S) => {
    const R = rng(12); const c = S / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      x.fillStyle = (i + j) % 2 ? '#f6f2ea' : '#e2dccf'; x.fillRect(i * c, j * c, c, c);
    }
    x.strokeStyle = 'rgba(120,110,100,0.25)'; x.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) { x.beginPath(); let px = R() * S, py = R() * S; x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (R() - 0.5) * 50; py += (R() - 0.5) * 50; x.lineTo(px, py); } x.stroke(); }
    x.strokeStyle = '#d4a637'; x.lineWidth = 4; x.strokeRect(0, 0, c, c); x.strokeRect(c, c, c, c); x.strokeRect(c, 0, c, c); x.strokeRect(0, c, c, c);
  }, rep, 512),
  dirt: (rep = [4, 4]) => patternTex((x, S) => {
    const R = rng(21);
    x.fillStyle = '#5a3a24'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${R() > 0.5 ? '200,150,100' : '20,10,5'},${R() * 0.15})`; x.beginPath(); x.arc(R() * S, R() * S, 1 + R() * 4, 0, 7); x.fill(); }
  }, rep, 512),
  stainedWall: (top, bottom, rep = [1, 1]) => patternTex((x, S) => {
    const R = rng(4);
    x.fillStyle = top; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 9; i++) {
      const g = x.createRadialGradient(R() * S, S * (0.3 + R() * 0.7), 0, R() * S, S * 0.8, S * (0.1 + R() * 0.2));
      g.addColorStop(0, 'rgba(120,90,50,0.22)'); g.addColorStop(1, 'rgba(120,90,50,0)');
      x.fillStyle = g; x.fillRect(0, 0, S, S);
    }
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(0,0,0,${R() * 0.04})`; x.fillRect(R() * S, R() * S, 3, 3); }
  }, rep, 512),
  rock: (rep = [3, 3]) => patternTex((x, S) => {
    const R = rng(33);
    x.fillStyle = '#4a3a32'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 600; i++) { x.fillStyle = `rgba(${R() > 0.5 ? '130,100,80' : '10,5,5'},${R() * 0.25})`; x.beginPath(); x.arc(R() * S, R() * S, 3 + R() * 12, 0, 7); x.fill(); }
  }, rep, 512),
  basket: (rep = [3, 1]) => patternTex((x, S) => {
    x.fillStyle = '#c9963f'; x.fillRect(0, 0, S, S);
    x.strokeStyle = '#8a5f22'; x.lineWidth = 4;
    for (let i = 0; i < S; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 16, S); x.stroke(); x.beginPath(); x.moveTo(i + 16, 0); x.lineTo(i, S); x.stroke(); }
  }, rep),
};

// ---------- furniture ----------
export function plasticChair(color = '#f4f4f0') {
  const m = mat(color, { rough: 0.45 });
  const g = group('plasticChair', [
    mesh(blob(0.5, 0.05, 0.46, { round: 0.3, seg: 2, jitter: 0 }), m, [0, 0.45, 0]),
    mesh(blob(0.5, 0.48, 0.05, { round: 0.3, seg: 2, jitter: 0 }), m, [0, 0.72, -0.22], [-0.12, 0, 0]),
    mesh(blob(0.06, 0.06, 0.44, { round: 0.4, seg: 2, jitter: 0 }), m, [0.25, 0.62, 0]),
    mesh(blob(0.06, 0.06, 0.44, { round: 0.4, seg: 2, jitter: 0 }), m, [-0.25, 0.62, 0]),
  ]);
  for (const [x, z] of [[0.22, 0.2], [-0.22, 0.2], [0.22, -0.2], [-0.22, -0.2]]) g.add(mesh(lowCyl(0.03, 0.04, 0.45, 6), m, [x * 1.05, 0.22, z * 1.05], [z * 0.15, 0, -x * 0.15]));
  // slot details on the back
  for (let i = -1; i <= 1; i++) g.add(mesh(new THREE.BoxGeometry(0.08, 0.2, 0.06), mat('#d9d9d2'), [i * 0.13, 0.78, -0.235], [-0.12, 0, 0], 1, false));
  return g;
}

export function woodTable(w = 0.9, d = 0.55, h = 0.48, color = '#8a4b26') {
  const m = mat(color);
  const g = group('table', [mesh(blob(w, 0.06, d, { round: 0.2, seg: 2, jitter: 0.004 }), m, [0, h, 0])]);
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) g.add(mesh(blob(0.06, h, 0.06, { round: 0.2, seg: 2 }), m, [x * (w / 2 - 0.06), h / 2, z * (d / 2 - 0.06)]));
  return g;
}

export function doily(r = 0.22) {
  const t = patternTex((x, S) => {
    x.clearRect(0, 0, S, S); x.fillStyle = '#ffffff';
    x.beginPath(); x.arc(S / 2, S / 2, S * 0.48, 0, 7); x.fill();
    x.globalCompositeOperation = 'destination-out';
    for (let ring = 1; ring < 5; ring++) for (let k = 0; k < ring * 8; k++) { const a = k / (ring * 8) * Math.PI * 2; x.beginPath(); x.arc(S / 2 + Math.cos(a) * ring * S * 0.1, S / 2 + Math.sin(a) * ring * S * 0.1, S * 0.018, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'source-over';
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3, roughness: 0.9 });
  return mesh(new THREE.CircleGeometry(r, 24), m, [0, 0, 0], [-Math.PI / 2, 0, 0], 1, false);
}

export function crtTV() {
  const body = mat('#3b3a3f');
  const g = group('crt', [
    mesh(blob(0.7, 0.55, 0.55, { round: 0.25, seg: 2, jitter: 0.005 }), body, [0, 0.28, 0]),
    mesh(blob(0.5, 0.4, 0.05, { round: 0.3, seg: 2, jitter: 0 }), mat('#2a4a4a', { rough: 0.2, emissive: '#3a6a6a', ei: 0.4 }), [-0.06, 0.3, 0.27]),
    mesh(new THREE.BoxGeometry(0.1, 0.36, 0.02), mat('#2a2a2e'), [0.27, 0.3, 0.27]),
    mesh(lowCyl(0.02, 0.02, 0.03, 6), mat('#c9c9c9'), [0.27, 0.42, 0.29], [Math.PI / 2, 0, 0]),
    mesh(lowCyl(0.02, 0.02, 0.03, 6), mat('#c9c9c9'), [0.27, 0.34, 0.29], [Math.PI / 2, 0, 0]),
    mesh(lowSphere(0.05, 0), mat('#2a2a2e'), [0, 0.57, 0]),
    mesh(lowCyl(0.006, 0.006, 0.55, 4), mat('#d0d0d0', { metal: 0.6, rough: 0.3 }), [-0.13, 0.8, 0], [0, 0, 0.5]),
    mesh(lowCyl(0.006, 0.006, 0.55, 4), mat('#d0d0d0', { metal: 0.6, rough: 0.3 }), [0.13, 0.8, 0], [0, 0, -0.5]),
  ]);
  return g;
}

export function standingFan(color = '#f2f2f2') {
  const m = mat(color, { rough: 0.5 }), blue = mat('#5aa7e0', { rough: 0.4 });
  const head = group('fanHead', [
    mesh(lowCyl(0.25, 0.25, 0.12, 14, { open: true }), mat('#d8d8d8', { metal: 0.4, rough: 0.4, side: THREE.DoubleSide }), [0, 0, 0], [Math.PI / 2, 0, 0]),
    mesh(lowSphere(0.06, 0), m, [0, 0, 0.02]),
    mesh(blob(0.16, 0.18, 0.2, { round: 0.6, seg: 2 }), m, [0, 0, -0.14]),
  ], [0, 1.25, 0], [0.1, 0.4, 0]);
  for (let i = 0; i < 3; i++) head.add(mesh(blob(0.12, 0.2, 0.01, { round: 0.6, seg: 2, jitter: 0 }), blue, [Math.sin(i * 2.09) * 0.12, Math.cos(i * 2.09) * 0.12, 0.01], [0, 0, -i * 2.09]));
  return group('fan', [
    mesh(lowCyl(0.25, 0.27, 0.05, 10), m, [0, 0.025, 0]),
    mesh(lowCyl(0.025, 0.025, 1.15, 6), m, [0, 0.6, 0]),
    head,
  ]);
}

export function kerosineStove() {
  const g = group('stove', [
    mesh(lowCyl(0.2, 0.22, 0.18, 10), mat('#2a62b8', { rough: 0.4 }), [0, 0.09, 0]),
    mesh(lowCyl(0.16, 0.18, 0.05, 10), mat('#c9c9c9', { metal: 0.6, rough: 0.35 }), [0, 0.2, 0]),
  ]);
  for (let i = 0; i < 3; i++) { const a = i * 2.09; g.add(mesh(new THREE.BoxGeometry(0.04, 0.12, 0.04), mat('#6b6b6b', { metal: 0.6 }), [Math.cos(a) * 0.16, 0.28, Math.sin(a) * 0.16])); }
  // blue flame ring
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.add(mesh(new THREE.ConeGeometry(0.018, 0.06, 4), new THREE.MeshBasicMaterial({ color: '#5fb8ff' }), [Math.cos(a) * 0.11, 0.25, Math.sin(a) * 0.11], [0, 0, 0], 1, false)); }
  return g;
}

export function soupPot(meat = 7, s = 1, soupColor = '#e2a51e') {
  const enamel = mat('#f3efe6', { rough: 0.35 });
  const g = group('pot', [
    mesh(lowCyl(0.24 * s, 0.2 * s, 0.24 * s, 12, { open: true }), mat('#f3efe6', { rough: 0.35, side: THREE.DoubleSide }), [0, 0.12 * s, 0]),
    mesh(new THREE.CircleGeometry(0.2 * s, 12), enamel, [0, 0.002, 0], [-Math.PI / 2, 0, 0]),
    mesh(new THREE.TorusGeometry(0.24 * s, 0.015 * s, 4, 12), mat('#1d4fa0'), [0, 0.24 * s, 0], [Math.PI / 2, 0, 0]),
    mesh(new THREE.CircleGeometry(0.225 * s, 12), mat(soupColor), [0, 0.215 * s, 0], [-Math.PI / 2, 0, 0], 1, false),
  ]);
  // painted flowers on the enamel
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; g.add(mesh(new THREE.CircleGeometry(0.04 * s, 8), mat('#d8382c'), [Math.sin(a) * 0.226 * s, 0.12 * s, Math.cos(a) * 0.226 * s], [0, a, 0], 1, false)); }
  for (const sx of [-1, 1]) g.add(mesh(blob(0.06 * s, 0.03 * s, 0.05 * s, { round: 0.4, seg: 2 }), mat('#1d4fa0'), [sx * 0.27 * s, 0.2 * s, 0]));
  const R = rng(meat + 2);
  for (let i = 0; i < meat; i++) {
    const a = R() * Math.PI * 2, r = 0.05 + R() * 0.12;
    g.add(mesh(blob(0.08 * s, 0.05 * s, 0.07 * s, { round: 0.4, seg: 2, seed: i + 4, jitter: 0.008 }), mat('#6b3418'), [Math.cos(a) * r * s, 0.225 * s, Math.sin(a) * r * s], [0, R() * 3, 0]));
  }
  // green leaves (ugu) floating
  for (let i = 0; i < 6; i++) { const a = R() * Math.PI * 2, r = R() * 0.17; g.add(mesh(new THREE.CircleGeometry(0.03 * s, 5), mat('#2d7a2d'), [Math.cos(a) * r * s, 0.218 * s, Math.sin(a) * r * s], [-Math.PI / 2, 0, R() * 3], [1, 0.5, 1], false)); }
  return g;
}

export function bone(s = 1) {
  const m = mat('#f4ead6');
  return group('bone', [
    mesh(lowCyl(0.022 * s, 0.022 * s, 0.2 * s, 6), m, [0, 0, 0], [0, 0, Math.PI / 2]),
    mesh(lowSphere(0.035 * s, 0), m, [0.1 * s, 0.02 * s, 0]), mesh(lowSphere(0.035 * s, 0), m, [0.1 * s, -0.02 * s, 0]),
    mesh(lowSphere(0.035 * s, 0), m, [-0.1 * s, 0.02 * s, 0]), mesh(lowSphere(0.035 * s, 0), m, [-0.1 * s, -0.02 * s, 0]),
    mesh(blob(0.07 * s, 0.05 * s, 0.05 * s, { round: 0.5, seg: 2 }), mat('#6b3418'), [0.02 * s, 0, 0.0]),
  ]);
}

export function jerrycan(color = '#f2c418') {
  return group('jerrycan', [
    mesh(blob(0.34, 0.42, 0.2, { round: 0.2, seg: 2, jitter: 0.004 }), mat(color, { rough: 0.5 }), [0, 0.21, 0]),
    mesh(new THREE.TorusGeometry(0.06, 0.02, 4, 8, Math.PI), mat(color), [0.05, 0.42, 0]),
    mesh(lowCyl(0.035, 0.035, 0.06, 6), mat('#2a62b8'), [-0.11, 0.45, 0]),
  ]);
}

export function bucket(color = '#2a8ad8') {
  return group('bucket', [
    mesh(lowCyl(0.17, 0.13, 0.3, 10), mat(color, { rough: 0.45 }), [0, 0.15, 0]),
    mesh(new THREE.TorusGeometry(0.17, 0.008, 4, 10, Math.PI), mat('#dddddd'), [0, 0.3, 0], [0, 0, 0]),
  ]);
}

export function generator() {
  const red = mat('#d32f2f', { rough: 0.45 });
  return group('gen', [
    mesh(new THREE.BoxGeometry(0.55, 0.36, 0.38), mat('#2b2b2b'), [0, 0.22, 0]),
    mesh(blob(0.5, 0.18, 0.36, { round: 0.4, seg: 2, jitter: 0 }), red, [0, 0.45, 0]),
    mesh(lowCyl(0.05, 0.05, 0.03, 8), mat('#111'), [0.15, 0.55, 0]),
    mesh(blob(0.12, 0.14, 0.12, { round: 0.3, seg: 2 }), mat('#8a8a8a', { metal: 0.6, rough: 0.4 }), [-0.24, 0.22, 0.12]),
    ...[[0.27, 0.19], [-0.27, 0.19], [0.27, -0.19], [-0.27, -0.19]].map(([x, z]) => mesh(lowCyl(0.02, 0.02, 0.62, 5), mat('#1a1a1a'), [x, 0.3, z])),
  ]);
}

export function hangingBulb(drop = 0.6, on = true) {
  return group('bulb', [
    mesh(lowCyl(0.006, 0.006, drop, 4), mat('#111'), [0, -drop / 2, 0], [0, 0, 0], 1, false),
    mesh(lowSphere(0.06, 1), new THREE.MeshStandardMaterial({ color: on ? '#fff7dd' : '#bbbbbb', emissive: on ? '#ffe9b0' : '#000', emissiveIntensity: on ? 2.5 : 0 }), [0, -drop - 0.06, 0], [0, 0, 0], 1, false),
  ]);
}

export function wallFrame(w, h, draw, frameColor = '#6b4423') {
  const t = patternTex(draw, [1, 1], 512);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return group('frame', [
    mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.04), mat(frameColor), [0, 0, 0]),
    mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), [0, 0, 0.022], [0, 0, 0], 1, false),
  ]);
}

export function wallClock() {
  const t = patternTex((x, S) => {
    x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, S, S);
    x.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(S / 2 + Math.sin(a) * S * 0.38 - 4, S / 2 - Math.cos(a) * S * 0.38 - 4, 8, 8); }
    x.strokeStyle = '#222'; x.lineCap = 'round'; x.lineWidth = 10; x.beginPath(); x.moveTo(S / 2, S / 2); x.lineTo(S / 2 + S * 0.18, S / 2 - S * 0.1); x.stroke();
    x.lineWidth = 6; x.beginPath(); x.moveTo(S / 2, S / 2); x.lineTo(S / 2 - S * 0.05, S / 2 - S * 0.32); x.stroke();
  });
  return group('clock', [
    mesh(lowCyl(0.2, 0.2, 0.05, 14), mat('#c0392b'), [0, 0, 0], [Math.PI / 2, 0, 0]),
    mesh(new THREE.CircleGeometry(0.17, 14), new THREE.MeshStandardMaterial({ map: t }), [0, 0, 0.027], [0, 0, 0], 1, false),
  ]);
}

export function calendar() {
  return wallFrame(0.5, 0.75, (x, S) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, S, S);
    x.fillStyle = '#1f9d55'; x.fillRect(0, 0, S, S * 0.45);
    x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(S * 0.5, S * 0.22, S * 0.14, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.font = `900 ${S * 0.08}px Nunito, sans-serif`; x.textAlign = 'center'; x.fillText('2027', S * 0.5, S * 0.42);
    x.fillStyle = '#c0392b'; x.fillRect(0, S * 0.45, S, S * 0.07);
    x.fillStyle = '#333'; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) x.fillRect(S * (0.08 + j * 0.125), S * (0.57 + i * 0.08), S * 0.08, S * 0.05);
  }, '#ffffff');
}

export function windowBars(w = 1.2, h = 1.1, sky = '#bfe3ff') {
  const f = mat('#f4f1ea');
  const g = group('window', [
    mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: sky }), [0, 0, -0.02], [0, 0, 0], 1, false),
    mesh(new THREE.BoxGeometry(w + 0.12, 0.08, 0.12), f, [0, h / 2, 0]), mesh(new THREE.BoxGeometry(w + 0.12, 0.08, 0.16), f, [0, -h / 2, 0.02]),
    mesh(new THREE.BoxGeometry(0.08, h, 0.12), f, [w / 2, 0, 0]), mesh(new THREE.BoxGeometry(0.08, h, 0.12), f, [-w / 2, 0, 0]),
  ]);
  // burglary-proof bars
  const bar = mat('#2a2a2a', { metal: 0.6, rough: 0.4 });
  for (let i = 1; i < 6; i++) g.add(mesh(new THREE.BoxGeometry(0.025, h, 0.025), bar, [-w / 2 + i * w / 6, 0, 0.04]));
  for (let i = 1; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(w, 0.025, 0.025), bar, [0, -h / 2 + i * h / 3, 0.04]));
  return g;
}

export function curtain(w = 0.7, h = 1.6, material) {
  const g = group('curtain');
  const n = 5;
  for (let i = 0; i < n; i++) g.add(mesh(blob(w / n * 1.25, h, 0.06, { round: 0.5, seg: 2, seed: 40 + i, jitter: 0.01 }), material, [-w / 2 + (i + 0.5) * w / n, -h / 2, (i % 2) * 0.03]));
  g.add(mesh(lowCyl(0.015, 0.015, w + 0.2, 6), mat('#c9a35a', { metal: 0.5 }), [0, 0.03, 0], [0, 0, Math.PI / 2]));
  return g;
}

export function mat_raffia(w = 1.6, d = 1.0) {
  const t = patternTex((x, S) => {
    x.fillStyle = '#d6b46a'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < S; i += 12) { x.fillStyle = (i / 12) % 5 === 0 ? '#a8322a' : (i / 12) % 5 === 2 ? '#2a6a3a' : 'rgba(120,80,30,0.25)'; x.fillRect(0, i, S, 5); }
  }, [1, 1]);
  return mesh(new THREE.BoxGeometry(w, 0.015, d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }), [0, 0.008, 0]);
}

export function marketBasket(s = 1) {
  const g = group('basket', [mesh(lowCyl(0.3 * s, 0.22 * s, 0.22 * s, 12), new THREE.MeshStandardMaterial({ map: tex.basket(), roughness: 0.9, flatShading: true }), [0, 0.11 * s, 0])]);
  const R = rng(3);
  const cols = ['#d8261c', '#e8401c', '#3a8a2a', '#f2c418', '#d8261c'];
  for (let i = 0; i < 14; i++) { const a = R() * 6.28, r = R() * 0.22 * s; g.add(mesh(lowSphere(0.06 * s, 0), mat(cols[i % 5]), [Math.cos(a) * r, 0.24 * s + R() * 0.06 * s, Math.sin(a) * r])); }
  return g;
}

// ---------- rich props ----------
export function sofa(w = 2.6, color = '#f3ead8', legs = GOLD()) {
  const m = mat(color, { rough: 0.55 });
  const g = group('sofa', [
    mesh(blob(w, 0.32, 0.9, { round: 0.3, seg: 3, jitter: 0.006 }), m, [0, 0.36, 0]),
    mesh(blob(w, 0.7, 0.28, { round: 0.35, seg: 3, jitter: 0.006 }), m, [0, 0.75, -0.34]),
    mesh(blob(0.28, 0.5, 0.92, { round: 0.4, seg: 3 }), m, [w / 2, 0.55, 0]),
    mesh(blob(0.28, 0.5, 0.92, { round: 0.4, seg: 3 }), m, [-w / 2, 0.55, 0]),
  ]);
  const n = Math.round(w / 0.85);
  for (let i = 0; i < n; i++) g.add(mesh(blob(w / n - 0.04, 0.14, 0.7, { round: 0.45, seg: 2, seed: i }), m, [-w / 2 + (i + 0.5) * w / n, 0.56, 0.06]));
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) g.add(mesh(lowCyl(0.035, 0.02, 0.2, 6), legs, [x * (w / 2 - 0.05), 0.1, z * 0.35]));
  // gold piping
  g.add(mesh(new THREE.BoxGeometry(w + 0.3, 0.03, 0.03), legs, [0, 0.21, 0.46]));
  return g;
}

export function chandelier(s = 1) {
  const g = group('chandelier', [mesh(lowCyl(0.01, 0.01, 0.6, 4), GOLD(), [0, 0.3, 0])]);
  const crystal = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff4d8', emissiveIntensity: 1.2, roughness: 0.1, metalness: 0.2, flatShading: true });
  [[0.5, 0], [0.34, 0.25], [0.18, 0.45]].forEach(([r, y]) => {
    g.add(mesh(new THREE.TorusGeometry(r * s, 0.02 * s, 4, 16), GOLD(), [0, y * s - 0.1, 0], [Math.PI / 2, 0, 0]));
    const n = Math.round(r * 30);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.add(mesh(new THREE.OctahedronGeometry(0.04 * s, 0), crystal, [Math.cos(a) * r * s, y * s - 0.2, Math.sin(a) * r * s], [0, 0, 0], [1, 1.8, 1], false)); }
  });
  return g;
}

export function flatTV(w = 2.2, screen = '#101820') {
  return group('flatTV', [
    mesh(new THREE.BoxGeometry(w, w * 0.56, 0.06), mat('#111114', { rough: 0.3 })),
    mesh(new THREE.PlaneGeometry(w * 0.96, w * 0.52), new THREE.MeshStandardMaterial({ color: screen, emissive: screen, emissiveIntensity: 0.8, roughness: 0.15 }), [0, 0, 0.032], [0, 0, 0], 1, false),
  ]);
}

export function column(h = 4, r = 0.22) {
  const m = mat('#fbf6ea', { rough: 0.6 });
  return group('column', [
    mesh(new THREE.BoxGeometry(r * 2.6, 0.2, r * 2.6), m, [0, 0.1, 0]),
    mesh(lowCyl(r, r * 1.08, h - 0.4, 12), m, [0, h / 2, 0]),
    mesh(new THREE.BoxGeometry(r * 2.6, 0.2, r * 2.6), m, [0, h - 0.1, 0]),
    mesh(new THREE.TorusGeometry(r * 1.1, 0.03, 4, 12), GOLD(), [0, h - 0.26, 0], [Math.PI / 2, 0, 0]),
    mesh(new THREE.TorusGeometry(r * 1.15, 0.03, 4, 12), GOLD(), [0, 0.26, 0], [Math.PI / 2, 0, 0]),
  ]);
}

export function vase(h = 0.9, color = '#1d3f8a') {
  const pts = [[0.001, 0], [0.18, 0.02], [0.24, 0.3], [0.16, 0.65], [0.1, 0.8], [0.14, 0.9], [0.001, 0.9]].map(([r, y]) => new THREE.Vector2(r * h, y * h));
  return group('vase', [
    mesh(new THREE.LatheGeometry(pts, 10), mat(color, { rough: 0.25 })),
    mesh(new THREE.TorusGeometry(0.22 * h, 0.015, 4, 10), GOLD(), [0, 0.3 * h, 0], [Math.PI / 2, 0, 0]),
  ]);
}

export function pottedPalm(h = 1.8) {
  const g = group('palm', [mesh(lowCyl(0.22, 0.17, 0.4, 8), mat('#f0e6d0'), [0, 0.2, 0]), mesh(lowCyl(0.03, 0.04, h * 0.5, 5), mat('#7a5a2a'), [0, 0.4 + h * 0.25, 0])]);
  const leaf = mat('#3e8f3a');
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const l = group('leaf', [mesh(blob(0.14, 0.03, 0.7, { round: 0.5, seg: 2, taperTop: 0, jitter: 0.01, seed: i }), leaf, [0, 0, 0.35])], [0, 0.4 + h * 0.5, 0], [0.5 + (i % 2) * 0.3, a, 0]);
    g.add(l);
  }
  return g;
}

export function acUnit() {
  return group('ac', [
    mesh(blob(1.0, 0.3, 0.22, { round: 0.3, seg: 2, jitter: 0 }), mat('#fbfbf8', { rough: 0.4 })),
    mesh(new THREE.BoxGeometry(0.85, 0.03, 0.02), mat('#cfcfcf'), [0, -0.1, 0.11]),
    mesh(new THREE.CircleGeometry(0.015, 6), new THREE.MeshBasicMaterial({ color: '#3cff6a' }), [0.4, 0.07, 0.112], [0, 0, 0], 1, false),
  ]);
}

// ---------- shrine props ----------
export function skull(s = 1) {
  const bone = mat('#efe6cf');
  const dark = mat('#1a0d0a');
  return group('skull', [
    mesh(blob(0.26 * s, 0.24 * s, 0.26 * s, { round: 0.7, seg: 3, seed: 61 }), bone, [0, 0.13 * s, 0]),
    mesh(blob(0.18 * s, 0.1 * s, 0.16 * s, { round: 0.4, seg: 2, seed: 62 }), bone, [0, 0.03 * s, 0.04 * s]),
    mesh(blob(0.07 * s, 0.07 * s, 0.03 * s, { round: 0.6, seg: 2 }), dark, [-0.055 * s, 0.14 * s, 0.12 * s]),
    mesh(blob(0.07 * s, 0.07 * s, 0.03 * s, { round: 0.6, seg: 2 }), dark, [0.055 * s, 0.14 * s, 0.12 * s]),
    mesh(new THREE.ConeGeometry(0.02 * s, 0.04 * s, 3), dark, [0, 0.08 * s, 0.13 * s], [Math.PI, 0, 0]),
  ]);
}

export function flame(s = 1) {
  return group('flame', [
    mesh(new THREE.ConeGeometry(0.06 * s, 0.22 * s, 5), new THREE.MeshBasicMaterial({ color: '#ff5a14' }), [0, 0.11 * s, 0], [0, 0, 0], 1, false),
    mesh(new THREE.ConeGeometry(0.035 * s, 0.15 * s, 5), new THREE.MeshBasicMaterial({ color: '#ffd23a' }), [0, 0.08 * s, 0.01 * s], [0, 0, 0], 1, false),
  ]);
}

export function candle(h = 0.25, color = '#d01818') {
  const f = flame(0.45); f.position.y = h;
  return group('candle', [mesh(lowCyl(0.035, 0.04, h, 7), mat(color), [0, h / 2, 0]), f]);
}

export function clayPot(s = 1, color = '#9a4a24') {
  const pts = [[0.001, 0], [0.16, 0.02], [0.24, 0.16], [0.2, 0.3], [0.12, 0.36], [0.14, 0.4]].map(([r, y]) => new THREE.Vector2(r * s, y * s));
  return group('clayPot', [
    mesh(new THREE.LatheGeometry(pts, 9), mat(color, { side: THREE.DoubleSide })),
    mesh(new THREE.TorusGeometry(0.2 * s, 0.012 * s, 4, 9), mat('#f2eee6'), [0, 0.2 * s, 0], [Math.PI / 2, 0, 0]),
  ]);
}

export function cowriePile(n = 30, r = 0.25) {
  const g = group('cowriePile'); const R = rng(77);
  const cm = mat('#f3ead2', { rough: 0.4 });
  for (let i = 0; i < n; i++) { const a = R() * 6.28, rr = Math.sqrt(R()) * r; g.add(mesh(lowSphere(0.028, 0), cm, [Math.cos(a) * rr, 0.015 + (r - rr) * 0.15, Math.sin(a) * rr], [R() * 3, R() * 3, 0], [0.8, 0.55, 1.15])); }
  return g;
}

export function totem(h = 1.2) {
  const wood = mat('#4a2a16');
  const g = group('totem', [
    mesh(blob(0.32, h * 0.55, 0.28, { round: 0.3, seg: 2, seed: 71 }), wood, [0, h * 0.28, 0]),
    mesh(blob(0.4, h * 0.4, 0.34, { round: 0.25, seg: 2, seed: 72 }), wood, [0, h * 0.75, 0]),
  ]);
  const white = mat('#f2eee6'), red = mat('#c8161d');
  g.add(mesh(blob(0.08, 0.05, 0.02, { round: 0.5, seg: 2 }), white, [-0.09, h * 0.8, 0.17]));
  g.add(mesh(blob(0.08, 0.05, 0.02, { round: 0.5, seg: 2 }), white, [0.09, h * 0.8, 0.17]));
  g.add(mesh(blob(0.2, 0.06, 0.02, { round: 0.5, seg: 2 }), red, [0, h * 0.65, 0.17]));
  g.add(mesh(new THREE.ConeGeometry(0.04, 0.12, 4), wood, [0, h * 0.72, 0.2], [Math.PI / 2, 0, 0]));
  return g;
}

export function chicken() {
  const w = mat('#f7f4ec'), red = mat('#d8261c'), y = mat('#f0b020');
  return group('chicken', [
    mesh(blob(0.28, 0.22, 0.36, { round: 0.7, seg: 2, seed: 81 }), w, [0, 0.22, 0]),
    mesh(blob(0.14, 0.16, 0.14, { round: 0.6, seg: 2, seed: 82 }), w, [0, 0.38, 0.16]),
    mesh(new THREE.ConeGeometry(0.025, 0.07, 4), y, [0, 0.38, 0.26], [Math.PI / 2, 0, 0]),
    mesh(blob(0.03, 0.07, 0.08, { round: 0.5, seg: 2 }), red, [0, 0.48, 0.16]),
    mesh(blob(0.18, 0.2, 0.06, { round: 0.5, seg: 2, seed: 83 }), w, [0, 0.32, -0.18], [0.5, 0, 0]),
    mesh(lowCyl(0.012, 0.012, 0.12, 4), y, [0.06, 0.06, 0]), mesh(lowCyl(0.012, 0.012, 0.12, 4), y, [-0.06, 0.06, 0]),
    mesh(new THREE.CircleGeometry(0.015, 6), new THREE.MeshBasicMaterial({ color: '#111' }), [0.071, 0.4, 0.19], [0, Math.PI / 2, 0], 1, false),
    mesh(new THREE.CircleGeometry(0.015, 6), new THREE.MeshBasicMaterial({ color: '#111' }), [-0.071, 0.4, 0.19], [0, -Math.PI / 2, 0], 1, false),
  ]);
}

export function goat(o = {}) {
  const body = mat(o.color || '#f2ede2'), patch = mat('#6b4a2e'), horn = mat('#cdbb98'), dark = mat('#2a1a10');
  const g = group('goat', [
    mesh(blob(0.42, 0.4, 0.8, { round: 0.5, seg: 3, seed: 91 }), body, [0, 0.62, 0]),
    mesh(blob(0.3, 0.26, 0.3, { round: 0.4, seg: 2, seed: 92 }), patch, [0.07, 0.7, -0.15]),
    mesh(blob(0.24, 0.26, 0.34, { round: 0.45, seg: 3, seed: 93 }), body, [0, 0.92, 0.46], [0.35, 0, 0]),
    mesh(blob(0.06, 0.12, 0.04, { round: 0.5, seg: 2 }), body, [0, 0.72, 0.58]),
    mesh(new THREE.ConeGeometry(0.035, 0.2, 4), horn, [0.07, 1.1, 0.38], [-0.6, 0, -0.2]),
    mesh(new THREE.ConeGeometry(0.035, 0.2, 4), horn, [-0.07, 1.1, 0.38], [-0.6, 0, 0.2]),
    mesh(blob(0.14, 0.05, 0.08, { round: 0.5, seg: 2 }), body, [0.15, 0.98, 0.4], [0, 0, -0.5]),
    mesh(blob(0.14, 0.05, 0.08, { round: 0.5, seg: 2 }), body, [-0.15, 0.98, 0.4], [0, 0, 0.5]),
    mesh(blob(0.06, 0.1, 0.06, { round: 0.5, seg: 2 }), mat('#ddd4c2'), [0, 0.75, 0.58]),
    mesh(blob(0.1, 0.12, 0.05, { round: 0.5, seg: 2 }), body, [0, 0.82, -0.42], [-0.6, 0, 0]),
  ]);
  for (const [x, z] of [[0.13, 0.28], [-0.13, 0.28], [0.13, -0.28], [-0.13, -0.28]]) {
    g.add(mesh(blob(0.08, 0.45, 0.08, { round: 0.3, seg: 2 }), body, [x, 0.24, z]));
    g.add(mesh(blob(0.085, 0.06, 0.09, { round: 0.3, seg: 2 }), dark, [x, 0.03, z]));
  }
  // eyes: big shocked cartoon eyes
  for (const sx of [-1, 1]) {
    g.add(mesh(new THREE.CircleGeometry(0.04, 10), new THREE.MeshBasicMaterial({ color: '#fff' }), [sx * 0.105, 0.98, 0.55], [0, sx * 0.6, 0], 1, false));
    g.add(mesh(new THREE.CircleGeometry(0.022, 8), new THREE.MeshBasicMaterial({ color: '#111' }), [sx * 0.108, 0.98, 0.556], [0, sx * 0.6, 0], 1, false));
  }
  return g;
}

export function danfo() {
  const y = mat('#f6c21a', { rough: 0.45 }), blk = mat('#1a1a1a'), glass = mat('#7fb3d6', { rough: 0.1, metal: 0.3 });
  const g = group('danfo', [
    mesh(blob(1.9, 1.5, 4.2, { round: 0.18, seg: 3, jitter: 0.01, seed: 101 }), y, [0, 1.15, 0]),
    mesh(new THREE.BoxGeometry(1.92, 0.12, 4.0), blk, [0, 0.95, 0]),
    mesh(new THREE.BoxGeometry(1.92, 0.08, 4.0), blk, [0, 1.25, 0]),
    mesh(new THREE.BoxGeometry(1.7, 0.6, 0.05), glass, [0, 1.55, 2.1], [-0.15, 0, 0]),
  ]);
  for (let i = 0; i < 4; i++) { g.add(mesh(new THREE.BoxGeometry(0.02, 0.5, 0.7), glass, [0.96, 1.55, 1.3 - i * 0.9])); g.add(mesh(new THREE.BoxGeometry(0.02, 0.5, 0.7), glass, [-0.96, 1.55, 1.3 - i * 0.9])); }
  for (const [x, z] of [[0.85, 1.4], [-0.85, 1.4], [0.85, -1.4], [-0.85, -1.4]]) g.add(mesh(lowCyl(0.38, 0.38, 0.28, 10), blk, [x, 0.38, z], [0, 0, Math.PI / 2]));
  for (const sx of [-1, 1]) g.add(mesh(new THREE.CircleGeometry(0.12, 8), new THREE.MeshBasicMaterial({ color: '#fff7d0' }), [sx * 0.65, 0.95, 2.11], [0, 0, 0], 1, false));
  // roof rack with load
  g.add(mesh(new THREE.BoxGeometry(1.5, 0.05, 2.5), blk, [0, 1.95, -0.3]));
  g.add(mesh(blob(0.7, 0.4, 0.6, { round: 0.3, seg: 2 }), mat('#2a62b8'), [0.3, 2.18, -0.5]));
  g.add(mesh(blob(0.5, 0.35, 0.5, { round: 0.3, seg: 2 }), mat('#c0392b'), [-0.35, 2.15, 0.2]));
  return g;
}

export { GOLD };
