import * as THREE from 'three';
import { render, dispose } from './stage.js';
import { SHOTS } from './shots.js';
import { CAST } from './characters.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import './anim.js';

function esc(s) { return String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
// *word* -> yellow highlight
const rich = s => esc(s).replace(/\*(.+?)\*/g, '<b>$1</b>');

function project(v, camera, w, h) {
  const p = new THREE.Vector3(...v).project(camera);
  return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h];
}

function buildOverlay(items, camera, w, h) {
  const o = document.getElementById('overlay');
  o.innerHTML = '';
  const unit = w / 10; // overlay unit: 1/10 frame width
  o.style.setProperty('--s', unit + 'px');
  for (const it of items || []) {
    const el = document.createElement('div');
    const y = it.y != null ? it.y * h : null;
    switch (it.type) {
      case 'cap':
        el.className = 'cap'; el.innerHTML = rich(it.text);
        el.style.fontSize = (it.size || 0.62) * unit + 'px'; el.style.top = (y ?? h * 0.565) + 'px'; el.style.transform = 'translateY(-50%)';
        break;
      case 'big':
        el.className = 'big ' + (it.color || ''); el.innerHTML = rich(it.text);
        el.style.fontSize = (it.size || 1.25) * unit + 'px'; el.style.top = (y ?? h * 0.15) + 'px'; el.style.transform = `translateY(-50%) rotate(${it.rot || -2}deg)`;
        break;
      case 'timer':
        el.className = 'timer' + (it.red ? ' red' : ''); el.innerHTML = `<div class="t1">${esc(it.label)}</div><div class="t2">${esc(it.time)}</div>`;
        el.style.top = (y ?? h * 0.035) + 'px';
        break;
      case 'notif':
        el.className = 'notif'; el.innerHTML = `<div class="ic"><i></i></div><div><div class="who">${esc(it.who)}</div><div class="msg">${esc(it.msg)}</div></div><div class="now">now</div>`;
        el.style.top = (y ?? h * 0.06) + 'px';
        break;
      case 'pill': {
        const [px, py] = it.at3 ? project(it.at3, camera, w, h) : [it.x * w, y];
        el.className = 'pill'; el.innerHTML = rich(it.text) + (it.sub ? `<small>${esc(it.sub)}</small>` : '');
        el.style.left = px + 'px'; el.style.top = py + 'px'; if (it.size) el.style.fontSize = it.size * unit + 'px';
        break; }
      case 'fx': {
        const [px, py] = it.at3 ? project(it.at3, camera, w, h) : [it.x * w, y];
        el.className = 'fx'; el.textContent = it.text; el.style.left = px + 'px'; el.style.top = py + 'px';
        el.style.fontSize = (it.size || 0.8) * unit + 'px'; if (it.rot) el.style.transform += ` rotate(${it.rot}deg)`;
        break; }
      case 'tag': {
        const [px, py] = it.at3 ? project(it.at3, camera, w, h) : [it.x * w, y];
        el.className = 'tag'; el.innerHTML = `${esc(it.text)}<span>${esc(it.sub || '')}</span>` + (it.badge ? `<em class="badge ${it.kind || ''}">${esc(it.badge)}</em>` : '');
        el.style.left = px + 'px'; el.style.top = py + 'px'; el.style.fontSize = (it.size || 0.3) * unit + 'px';
        break; }
      case 'badge': {
        const [px, py] = it.at3 ? project(it.at3, camera, w, h) : [it.x * w, y];
        el.className = 'badge ' + (it.kind || ''); el.textContent = it.text;
        el.style.left = px + 'px'; el.style.top = py + 'px'; el.style.fontSize = (it.size || 0.22) * unit + 'px';
        break; }
      case 'title':
        el.className = 'sheet-title' + (it.light ? ' light' : ''); el.innerHTML = `${esc(it.text)}<span>${esc(it.sub || '')}</span>`;
        el.style.fontSize = (it.size || 0.6) * unit + 'px';
        break;
      case 'vignette': el.className = 'vignette'; break;
      case 'flash': el.className = 'flash'; break;
      case 'html': el.innerHTML = it.html; el.style.position = 'absolute'; el.style.inset = '0'; break;
    }
    o.appendChild(el);
  }
}

window.studio = {
  shots: () => Object.keys(SHOTS),
  async render(job) {
    const fn = SHOTS[job.shot];
    if (!fn) throw new Error('unknown shot ' + job.shot);
    const w = job.w || 1080, h = job.h || 1920;
    const s = await fn(job.params || {});
    if (s.camera.isOrthographicCamera) {
      const H = s.camera.userData.orthoH, W = H * w / h;
      Object.assign(s.camera, { left: -W, right: W, top: H, bottom: -H });
      s.camera.updateProjectionMatrix();
    } else { s.camera.aspect = w / h; s.camera.updateProjectionMatrix(); }
    s.scene.updateMatrixWorld(true);
    render(s.scene, s.camera, w, h, s.post || {});
    buildOverlay(job.overlay ?? s.overlay, s.camera, w, h);
    await document.fonts.ready;
    window.__lastScene = s.scene;
    if (job.keep) return true;
    dispose(s.scene);
    return true;
  },
};
window.studio.exportGLB = async (who, opts = {}) => {
  const ch = CAST[who](opts);
  ch.updateMatrixWorld(true);
  const buf = await new GLTFExporter().parseAsync(ch, { binary: true });
  let s = ''; const b = new Uint8Array(buf);
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return btoa(s);
};
window.studioReady = true;
