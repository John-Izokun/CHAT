// Low-poly "toy sitcom" kit: faceted geometry, flat-shaded materials,
// projected cartoon faces and procedural African-print textures.
import * as THREE from 'three';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';

// ---------- deterministic randomness ----------
export function rng(seed = 1) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
function hash3(x, y, z, seed) {
  let h = Math.imul(Math.round(x * 997) | 0, 73856093) ^
          Math.imul(Math.round(y * 997) | 0, 19349663) ^
          Math.imul(Math.round(z * 997) | 0, 83492791) ^
          Math.imul(seed | 0, 2654435761);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// ---------- geometry ----------
/**
 * Faceted rounded box: the backbone of the whole style.
 * round 0 = box, 1 = sphere. jitter adds hand-made unevenness.
 */
export function blob(w, h, d, o = {}) {
  const { seg = 3, round = 0.5, jitter = 0.02, seed = 7,
          taperTop = 0, taperBottom = 0, bellyFront = 0, bellyY = -0.3, flatBottom = false } = o;
  const g = new THREE.BoxGeometry(2, 2, 2, seg, seg, seg);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ox = v.x, oy = v.y, oz = v.z;
    const n = v.clone().normalize();
    v.lerp(n, round);
    // taper
    const t = (oy + 1) / 2;
    const k = 1 - taperTop * t - taperBottom * (1 - t);
    v.x *= k; v.z *= k;
    // belly bulge toward +z around middle
    if (bellyFront && oz > -0.2) {
      // smooth round gut: strongest just below the middle, fading to the sides
      const fy = Math.max(0, Math.cos(Math.min(Math.PI / 2, Math.abs(oy - bellyY) * 1.25)));
      const fx = Math.max(0, 1 - ox * ox * 0.55);
      v.z += bellyFront * fy * fx * (oz + 0.2) / 1.2;
      v.x *= 1 + bellyFront * 0.12 * fy;
    }
    if (flatBottom && oy < -0.99) v.y = -1;
    if (jitter) {
      v.x += (hash3(ox, oy, oz, seed) - 0.5) * jitter * 2;
      v.y += (hash3(oy, oz, ox, seed + 1) - 0.5) * jitter * 2;
      v.z += (hash3(oz, ox, oy, seed + 2) - 0.5) * jitter * 2;
    }
    p.setXYZ(i, v.x * w / 2, v.y * h / 2, v.z * d / 2);
  }
  g.computeVertexNormals();
  return g;
}

export function lowCyl(rTop, rBot, h, seg = 9, o = {}) {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, o.hseg || 1, !!o.open);
  if (o.jitter) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      p.setXYZ(i, x + (hash3(x, y, z, o.seed || 3) - 0.5) * o.jitter,
                  y + (hash3(y, z, x, o.seed || 3) - 0.5) * o.jitter,
                  z + (hash3(z, x, y, o.seed || 3) - 0.5) * o.jitter);
    }
  }
  g.computeVertexNormals();
  return g;
}

export function lowSphere(r, detail = 1, jitter = 0, seed = 5) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  if (jitter) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const s = 1 + (hash3(x, y, z, seed) - 0.5) * jitter;
      p.setXYZ(i, x * s, y * s, z * s);
    }
  }
  g.computeVertexNormals();
  return g;
}

// ---------- materials ----------
const matCache = new Map();
export function mat(color, o = {}) {
  const key = JSON.stringify([color, o.rough, o.metal, o.emissive, o.ei, o.opacity, o.side, !!o.map, o.map?.uuid, o.flat]);
  if (!o.map && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color, roughness: o.rough ?? 0.82, metalness: o.metal ?? 0,
    flatShading: o.flat ?? true,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1,
    transparent: o.opacity != null && o.opacity < 1, opacity: o.opacity ?? 1,
    side: o.side ?? THREE.FrontSide, map: o.map ?? null,
  });
  if (!o.map) matCache.set(key, m);
  return m;
}
export const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, transparent: !!o.opacity, opacity: o.opacity ?? 1, toneMapped: o.toneMapped ?? true });

export function mesh(geo, material, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, shadows = true) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  if (Array.isArray(scale)) m.scale.set(...scale); else m.scale.setScalar(scale);
  m.castShadow = shadows; m.receiveShadow = shadows;
  return m;
}
export function group(name, children = [], pos = [0, 0, 0], rot = [0, 0, 0]) {
  const g = new THREE.Group();
  g.name = name;
  children.forEach(c => c && g.add(c));
  g.position.set(...pos); g.rotation.set(...rot);
  return g;
}

// ---------- canvas textures ----------
function canvasTex(size, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 4;
  return t;
}

/** Bold wax-print / Ankara style pattern. */
export function ankara(palette, style = 'circles', repeat = [2, 2], seed = 3) {
  const [bg, a, b, c, d = '#ffffff'] = palette;
  const R = rng(seed);
  return canvasTex(512, (x, S) => {
    x.fillStyle = bg; x.fillRect(0, 0, S, S);
    const cell = S / 4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const cx = i * cell + cell / 2 + (j % 2 ? cell / 2 : 0), cy = j * cell + cell / 2;
      if (style === 'circles') {
        [[0.46, a], [0.36, b], [0.26, c], [0.16, d], [0.08, a]].forEach(([r, col]) => {
          x.fillStyle = col; x.beginPath(); x.arc(cx % S, cy, cell * r, 0, Math.PI * 2); x.fill();
        });
        x.fillStyle = c;
        for (let k = 0; k < 6; k++) { x.beginPath(); x.arc((i * cell + (j % 2 ? 0 : cell / 2)) % S + 4, j * cell + 6 + k * 8, 3, 0, 7); x.fill(); }
      } else if (style === 'leaves') {
        x.save(); x.translate(cx % S, cy); x.rotate(R() * Math.PI);
        for (let k = 0; k < 4; k++) {
          x.rotate(Math.PI / 2);
          x.fillStyle = [a, b, c, a][k];
          x.beginPath(); x.ellipse(0, cell * 0.22, cell * 0.12, cell * 0.24, 0, 0, Math.PI * 2); x.fill();
        }
        x.fillStyle = d; x.beginPath(); x.arc(0, 0, cell * 0.1, 0, 7); x.fill();
        x.restore();
        x.fillStyle = b; x.beginPath(); x.arc(i * cell + 6, j * cell + 6, 6, 0, 7); x.fill();
      } else if (style === 'diamonds') {
        x.save(); x.translate(cx % S, cy);
        [[0.48, a], [0.34, b], [0.2, c], [0.08, d]].forEach(([r, col]) => {
          x.fillStyle = col; x.beginPath();
          x.moveTo(0, -cell * r); x.lineTo(cell * r, 0); x.lineTo(0, cell * r); x.lineTo(-cell * r, 0); x.fill();
        });
        x.restore();
      } else if (style === 'stripes') { // aso-oke style woven stripes
        for (let y = 0; y < S; y += 32) {
          x.fillStyle = a; x.fillRect(0, y, S, 14);
          x.fillStyle = b; x.fillRect(0, y + 16, S, 4);
          x.fillStyle = c; x.fillRect(0, y + 24, S, 3);
        }
        x.globalAlpha = 0.18; x.fillStyle = d;
        for (let k = 0; k < 400; k++) x.fillRect(R() * S, R() * S, 2, 1);
        x.globalAlpha = 1;
      }
    }
  }, repeat);
}

export function patternTex(draw, repeat = [1, 1], size = 256) { return canvasTex(size, draw, repeat); }

// ---------- faces ----------
/*
 Expressions are painted onto a canvas and projected onto the faceted head
 with a decal so they follow the facets, exactly like the reference look:
 black slab eyes, thick angled brows, pink blush, a white shine on the forehead.
*/
const EXPR = ['chill', 'shock', 'angry', 'cry', 'happy', 'sleep', 'sly', 'scream', 'evil', 'worried', 'smug'];
export const EXPRESSIONS = EXPR;

function drawFace(x, S, f) {
  const {
    expr = 'chill', browColor = '#1b120c', blush = true, shine = true,
    eyeGap = 0.21, eyeY = 0.50, eyeColor = '#0d0d0f', eyeGlow = null,
    mouth = 'small', chalk = null, browY = 0.37, browSize = 1, mustache = false, beard = false, lipColor = '#3a1a14',
    talk = 0, blink = false,
  } = f;
  const cx = S / 2, L = cx - S * eyeGap, Rr = cx + S * eyeGap;
  const rr = (X, Y, W, H, r) => { x.beginPath(); x.roundRect(X - W / 2, Y - H / 2, W, H, r); x.fill(); };

  // chalk / tribal marks (drawn under features)
  if (chalk) {
    x.fillStyle = chalk.color || '#f4f1ea';
    x.strokeStyle = chalk.color || '#f4f1ea';
    if (chalk.dots) for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(cx, S * (0.10 + i * 0.045), S * 0.013, 0, 7); x.fill(); }
    if (chalk.cheeks) {
      x.lineWidth = S * 0.018; x.lineCap = 'round';
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
        x.beginPath(); x.moveTo(cx + sx * S * 0.27, S * (0.60 + i * 0.05)); x.lineTo(cx + sx * S * 0.40, S * (0.60 + i * 0.05)); x.stroke();
      }
    }
    if (chalk.eyeRings) {
      x.lineWidth = S * 0.03;
      for (const ex of [L, Rr]) { x.beginPath(); x.ellipse(ex, S * eyeY, S * 0.11, S * 0.085, 0, 0, Math.PI * 2); x.stroke(); }
    }
  }
  // blush
  if (blush) {
    x.fillStyle = 'rgba(236,120,110,0.55)';
    for (const ex of [L - S * 0.04, Rr + S * 0.04]) { x.beginPath(); x.ellipse(ex, S * 0.63, S * 0.07, S * 0.045, 0, 0, 7); x.fill(); }
  }
  // forehead shine (signature!)
  if (shine) {
    x.fillStyle = 'rgba(255,255,255,0.85)';
    x.beginPath(); x.ellipse(cx + S * 0.02, S * 0.20, S * 0.10, S * 0.028, -0.05, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.5)';
    x.beginPath(); x.ellipse(cx - S * 0.11, S * 0.215, S * 0.03, S * 0.016, 0, 0, 7); x.fill();
  }
  // brows
  x.fillStyle = browColor;
  const brow = (bx, dir, tilt, lift = 0) => {
    x.save(); x.translate(bx, S * (browY - lift)); x.rotate(tilt * dir); x.scale(dir, 1);
    const W = S * 0.2 * browSize, H = S * 0.065 * browSize;
    // outer end at -W/2, inner end at +W/2 (mirrored for the right brow)
    x.beginPath();
    x.moveTo(-W / 2, H * 0.15);
    x.lineTo(W / 2, H / 2);
    x.lineTo(W / 2, -H / 2 + H * 0.1);
    x.lineTo(-W / 2 + W * 0.2, -H / 2);
    x.lineTo(-W / 2 - W * 0.05, -H * 1.05); // little horn tip, like the reference
    x.closePath(); x.fill();
    x.restore();
  };
  const browTilt = { chill: 0.08, shock: -0.15, angry: 0.42, cry: -0.35, happy: -0.1, sleep: 0.0, sly: 0.2, scream: -0.2, evil: 0.5, worried: -0.4, smug: 0.12 }[expr] ?? 0;
  const browLift = { shock: 0.05, cry: 0.02, worried: 0.03, scream: 0.06 }[expr] ?? 0;
  if (browSize > 0) { brow(L, 1, browTilt, browLift); brow(Rr, -1, browTilt, browLift); }
  // eyes
  const ey = S * eyeY;
  x.fillStyle = eyeColor;
  const glow = () => { if (eyeGlow) { x.shadowColor = eyeGlow; x.shadowBlur = S * 0.06; } };
  if (blink) {
    x.strokeStyle = eyeColor; x.lineWidth = S * 0.03; x.lineCap = 'round';
    for (const ex of [L, Rr]) { x.beginPath(); x.moveTo(ex - S * 0.08, ey + S * 0.01); x.quadraticCurveTo(ex, ey + S * 0.035, ex + S * 0.08, ey + S * 0.01); x.stroke(); }
  } else switch (expr) {
    case 'shock': case 'scream':
      for (const ex of [L, Rr]) { glow(); x.beginPath(); x.ellipse(ex, ey, S * 0.09, S * 0.1, 0, 0, 7); x.fill(); x.shadowBlur = 0;
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(ex + S * 0.025, ey - S * 0.03, S * 0.018, 0, 7); x.fill(); x.fillStyle = eyeColor; }
      break;
    case 'happy':
      x.strokeStyle = eyeColor; x.lineWidth = S * 0.035; x.lineCap = 'round';
      for (const ex of [L, Rr]) { x.beginPath(); x.arc(ex, ey + S * 0.03, S * 0.06, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
      break;
    case 'sleep':
      x.strokeStyle = eyeColor; x.lineWidth = S * 0.03; x.lineCap = 'round';
      for (const ex of [L, Rr]) { x.beginPath(); x.arc(ex, ey - S * 0.02, S * 0.06, Math.PI * 0.15, Math.PI * 0.85); x.stroke(); }
      break;
    case 'angry': case 'evil':
      for (const [ex, d] of [[L, 1], [Rr, -1]]) {
        const hl = d > 0 ? -0.05 : 0.0, hr = d > 0 ? 0.0 : -0.05;
        glow(); x.beginPath();
        x.moveTo(ex - S * 0.095, ey + S * hl * 1.2); x.lineTo(ex + S * 0.095, ey + S * hr * 1.2);
        x.lineTo(ex + S * 0.095, ey + S * 0.045); x.lineTo(ex - S * 0.095, ey + S * 0.045); x.closePath(); x.fill(); x.shadowBlur = 0;
      }
      break;
    case 'sly': case 'smug':
      for (const ex of [L, Rr]) { glow(); rr(ex, ey + S * 0.012, S * 0.18, S * 0.05, S * 0.018); }
      x.shadowBlur = 0; break;
    case 'cry':
      for (const ex of [L, Rr]) rr(ex, ey, S * 0.18, S * 0.045, S * 0.018);
      x.fillStyle = 'rgba(120,200,255,0.95)';
      for (const ex of [L, Rr]) { x.beginPath(); x.moveTo(ex - S * 0.03, ey + S * 0.02); x.lineTo(ex + S * 0.03, ey + S * 0.02); x.lineTo(ex + S * 0.025, S * 0.98); x.lineTo(ex - S * 0.025, S * 0.98); x.fill(); }
      x.fillStyle = eyeColor; break;
    case 'worried':
      for (const ex of [L, Rr]) { x.beginPath(); x.ellipse(ex, ey, S * 0.06, S * 0.07, 0, 0, 7); x.fill(); }
      x.fillStyle = '#fff'; for (const ex of [L, Rr]) { x.beginPath(); x.arc(ex + S * 0.02, ey - S * 0.025, S * 0.014, 0, 7); x.fill(); }
      x.fillStyle = eyeColor; break;
    default: // chill: the iconic half-lidded black slabs
      for (const ex of [L, Rr]) {
        glow(); rr(ex, ey, S * 0.19, S * 0.095, S * 0.025); x.shadowBlur = 0;
        x.fillStyle = 'rgba(255,255,255,0.10)'; rr(ex, ey - S * 0.032, S * 0.16, S * 0.014, 2); x.fillStyle = eyeColor;
      }
  }
  // mustache / beard
  if (mustache) {
    x.fillStyle = browColor;
    x.beginPath(); x.ellipse(cx - S * 0.06, S * 0.775, S * 0.075, S * 0.025, 0.15, 0, 7); x.fill();
    x.beginPath(); x.ellipse(cx + S * 0.06, S * 0.775, S * 0.075, S * 0.025, -0.15, 0, 7); x.fill();
  }
  // mouth
  x.fillStyle = lipColor;
  const my = S * 0.83;
  const m = talk ? 'talk' : ({ shock: 'o', scream: 'scream', happy: 'smile', angry: 'frown', cry: 'wobble', evil: 'grin', worried: 'wobble', smug: 'smirk' }[expr] || mouth);
  if (m === 'talk') {
    const big = talk >= 2 || expr === 'scream' || expr === 'shock';
    const mw = S * (big ? 0.085 : 0.06), mh = S * (big ? 0.075 : 0.04);
    x.fillStyle = '#2a0d0a'; x.beginPath(); x.ellipse(cx, my + S * 0.01, mw, mh, 0, 0, 7); x.fill();
    x.fillStyle = '#c94a4a'; x.beginPath(); x.ellipse(cx, my + S * 0.01 + mh * 0.5, mw * 0.6, mh * 0.38, 0, 0, 7); x.fill();
    if (big) { x.fillStyle = '#f4efe4'; x.fillRect(cx - mw * 0.6, my + S * 0.01 - mh * 0.92, mw * 1.2, mh * 0.28); }
    x.strokeStyle = lipColor; x.lineWidth = S * 0.012; x.beginPath(); x.ellipse(cx, my + S * 0.01, mw, mh, 0, 0, 7); x.stroke();
  }
  else if (m === 'o') { x.beginPath(); x.ellipse(cx, my, S * 0.03, S * 0.04, 0, 0, 7); x.fill(); }
  else if (m === 'scream') { x.beginPath(); x.ellipse(cx, my + S * 0.02, S * 0.08, S * 0.07, 0, 0, 7); x.fill(); x.fillStyle = '#d9534f'; x.beginPath(); x.ellipse(cx, my + S * 0.06, S * 0.05, S * 0.025, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(cx - S * 0.05, my - S * 0.045, S * 0.1, S * 0.02); }
  else if (m === 'smile') { x.strokeStyle = lipColor; x.lineWidth = S * 0.022; x.lineCap = 'round'; x.beginPath(); x.arc(cx, my - S * 0.03, S * 0.05, Math.PI * 0.2, Math.PI * 0.8); x.stroke(); }
  else if (m === 'grin') { x.beginPath(); x.moveTo(cx - S * 0.1, my - S * 0.02); x.quadraticCurveTo(cx, my + S * 0.08, cx + S * 0.1, my - S * 0.02); x.closePath(); x.fill(); x.fillStyle = '#f2ead8'; for (let i = -2; i <= 2; i++) x.fillRect(cx + i * S * 0.035 - S * 0.012, my - S * 0.015, S * 0.024, S * 0.025); }
  else if (m === 'frown') { x.strokeStyle = lipColor; x.lineWidth = S * 0.022; x.lineCap = 'round'; x.beginPath(); x.arc(cx, my + S * 0.04, S * 0.04, Math.PI * 1.2, Math.PI * 1.8); x.stroke(); }
  else if (m === 'wobble') { x.strokeStyle = lipColor; x.lineWidth = S * 0.018; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - S * 0.05, my); for (let i = 1; i <= 4; i++) x.lineTo(cx - S * 0.05 + i * S * 0.025, my + (i % 2 ? -1 : 1) * S * 0.012); x.stroke(); }
  else if (m === 'smirk') { x.strokeStyle = lipColor; x.lineWidth = S * 0.02; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - S * 0.04, my); x.quadraticCurveTo(cx + S * 0.02, my + S * 0.015, cx + S * 0.06, my - S * 0.025); x.stroke(); }
  else if (m === 'teeth') { x.beginPath(); x.roundRect(cx - S * 0.05, my - S * 0.02, S * 0.1, S * 0.04, S * 0.012); x.fill(); x.fillStyle = '#fff'; x.fillRect(cx - S * 0.04, my - S * 0.018, S * 0.08, S * 0.015); }
  else { x.beginPath(); x.roundRect(cx - S * 0.02, my - S * 0.008, S * 0.04, S * 0.016, S * 0.008); x.fill(); }
  if (beard) {
    x.fillStyle = beard;
    x.beginPath(); x.moveTo(cx - S * 0.3, S * 0.78); x.quadraticCurveTo(cx, S * 1.15, cx + S * 0.3, S * 0.78);
    x.quadraticCurveTo(cx, S * 0.9, cx - S * 0.3, S * 0.78); x.fill();
  }
}

/**
 * Paint an expression onto a head mesh (decal that hugs the facets).
 * head: the Mesh. dims: [w,h,d] used to build the head blob.
 */
export function setFace(head, face = {}) {
  const old = head.getObjectByName('faceDecal');
  if (old) { head.remove(old); old.geometry.dispose(); old.material.map?.dispose(); old.material.dispose(); }
  const m = makeFaceDecal(head, face);
  head.add(m);
  head.userData.face = face;
  return m;
}

/** Build (but don't attach) a face decal mesh for this head. */
export function makeFaceDecal(head, face = {}) {
  const [w, h, d] = head.userData.dims;
  const size = 512;
  const c = document.createElement('canvas'); c.width = c.height = size;
  drawFace(c.getContext('2d'), size, face);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  // build decal in head-local space
  const tmp = new THREE.Mesh(head.geometry);
  tmp.updateMatrixWorld(true);
  const fw = w * (face.width ?? 0.92), fh = h * (face.height ?? 0.9);
  const pos = new THREE.Vector3(0, h * (face.yOff ?? -0.02), d * 0.35);
  const geo = new DecalGeometry(tmp, pos, new THREE.Euler(0, 0, 0), new THREE.Vector3(fw, fh, d * 0.6));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4,
    roughness: 0.6, flatShading: true,
    emissive: face.eyeGlow ? 0xffffff : 0x000000, emissiveMap: face.eyeGlow ? tex : null, emissiveIntensity: face.eyeGlow ? 0.6 : 0,
  }));
  m.name = 'faceDecal'; m.renderOrder = 2;
  return m;
}

/** Raycast from the front onto a mesh surface (local coords) to stick props like noses. */
export function surfacePoint(meshObj, x, y, dir = new THREE.Vector3(0, 0, -1)) {
  const tmp = new THREE.Mesh(meshObj.geometry);
  tmp.updateMatrixWorld(true);
  const rc = new THREE.Raycaster(new THREE.Vector3(x, y, 0).addScaledVector(dir, -10), dir);
  const hit = rc.intersectObject(tmp)[0];
  if (!hit) return { point: new THREE.Vector3(x, y, 0), normal: dir.clone().negate() };
  return { point: hit.point, normal: hit.face.normal.clone() };
}

export function headMesh(w, h, d, material, o = {}) {
  const m = mesh(blob(w, h, d, { seg: o.seg ?? 4, round: o.round ?? 0.5, jitter: o.jitter ?? 0.025, seed: o.seed ?? 11, taperTop: o.taperTop ?? 0.0, taperBottom: o.taperBottom ?? 0.08 }), material);
  m.userData.dims = [w, h, d];
  m.name = 'head';
  return m;
}
