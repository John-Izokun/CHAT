#!/usr/bin/env node
// Renders an episode to JPEG frames (and an MP4 with the mixed audio).
//   node render-episode.cjs episodes/ep01_junior.cjs              full render -> build/<ep>/<ep>.mp4
//   node render-episode.cjs episodes/ep01_junior.cjs --preview    one still per line -> build/<ep>/preview/
//   options: --shots id1,id2   --scale 0.5   --workers 3   --no-mux   --cues (only write build/<ep>/cues.json)
//            --fix-heads (re-render only the overlay-free opening frames of each shot)
//            --resume (skip frames already rendered, e.g. after an interrupted render)
//            --reuse (after a small change: shots identical to build/<ep>/timeline_prev.json take their frames from
//                     build/<ep>/frames_prev/ instead of being rendered; build the timeline with --keep-phase)
// Needs build/<ep>/timeline.json (node build-audio.cjs) first.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const epFile = path.resolve(args.find(a => a.endsWith('.cjs')) || 'episodes/ep01_junior.cjs');
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const ep = require(epFile);
const name = path.basename(epFile, '.cjs');
const ROOT = __dirname;
const BUILD = path.join(ROOT, 'build', name);
const T = JSON.parse(fs.readFileSync(path.join(BUILD, 'timeline.json'), 'utf8'));
const FPS = T.fps, scale = +opt('scale', 1), W = Math.round(ep.w * scale), H = Math.round(ep.h * scale);
const preview = !!opt('preview', false);
const only = opt('shots', null) ? String(opt('shots')).split(',') : null;

// ---------- resolve a shot into plain numbers for the page ----------
function resolver(st) {
  return (ref) => {
    if (typeof ref === 'number') return ref;
    const m = /^(?:L(\d+)(e?)|E)([+-][\d.]+)?$/.exec(ref);
    if (!m) throw new Error(`bad time ref ${ref} in ${st.id}`);
    let v;
    if (m[1] != null) { const l = st.lines[+m[1]]; if (!l) throw new Error(`no line ${m[1]} in ${st.id}`); v = m[2] ? l.start + l.dur : l.start; }
    else v = st.dur;
    return v + (m[3] ? parseFloat(m[3]) : 0);
  };
}

function buildShot(s, st) {
  const R = resolver(st);
  const tracks = {};
  const tk = (id) => (tracks[id] ||= {});
  for (const [id, tr] of Object.entries(s.tracks || {})) {
    const o = tk(id);
    for (const [k, keys] of Object.entries(tr)) o[k] = keys.map(([t, ...v]) => [R(t), ...v]);
  }
  for (const a of s.acts || []) {
    const t = R(a.t), o = tk(a.id);
    if (a.pose) (o.pose ||= []).push([t, a.pose]);
    if (a.expr) (o.expr ||= []).push([t, a.expr]);
    if (a.rot != null) (o.turn ||= []).push([t, a.rot]);
  }
  for (const w of s.wiggle || []) (tk(w.id).wiggle ||= []).push({ ...w, t0: R(w.t0), t1: R(w.t1) });
  for (const b of s.bounce || []) (tk(b.id).bounce ||= []).push({ ...b, t0: R(b.t0), t1: R(b.t1) });
  for (const o of Object.values(tracks)) for (const k of ['pose', 'expr', 'turn', 'pos', 'rot', 'rotY', 'scale', 'head']) o[k]?.sort((a, b) => a[0] - b[0]);
  return {
    set: s.set, lights: s.lights, keyPos: s.keyPos, exposure: s.exposure, ao: s.ao, hideSet: s.hideSet,
    actors: s.actors, props: s.props, tracks,
    vis: (s.vis || []).map(v => ({ id: v.id, keys: v.keys.map(([t, x]) => [R(t), x]) })),
    setVis: (s.setVis || []).map(v => ({ name: v.name, keys: v.keys.map(([t, x]) => [R(t), x]) })),
    screen: (s.screen || []).map(([t, a, b]) => [R(t), a, b]),
    cam: s.cam.map(([t, p, l, f, m]) => [R(t), p, l, f, m]).sort((a, b) => a[0] - b[0]),
    shake: (s.shake || []).map(([a, b, amp]) => [R(a), R(b), amp]),
  };
}

// captions: 1-3 word chunks timed from the voice's word boundaries
function captions(st) {
  const out = [];
  st.lines.forEach((l, li) => {
    let hi = false;
    const toks = l.tokens.map(tk => {
      let isHi = false; let clean = '';
      for (const ch of tk.tok) { if (ch === '*') { hi = !hi; continue; } clean += ch; if (hi) isHi = true; }
      return { clean, hi: isHi, t0: tk.t0 };
    }).filter(t => t.clean.replace(/[()]/g, '').length);
    const chunks = [];
    let cur = [];
    toks.forEach((tk, i) => {
      const len = cur.reduce((s, c) => s + c.clean.length + 1, 0);
      if (cur.length && (cur.length >= 3 || len + tk.clean.length > 17 || /[.!?,:]$/.test(cur[cur.length - 1].clean))) { chunks.push(cur); cur = []; }
      cur.push(tk);
    });
    if (cur.length) chunks.push(cur);
    const next = st.lines[li + 1];
    const lineEnd = Math.min(l.start + l.dur + 0.3, next ? next.start : st.dur);
    chunks.forEach((c, ci) => {
      const t0 = l.start + c[0].t0;
      const t1 = ci < chunks.length - 1 ? l.start + chunks[ci + 1][0].t0 : lineEnd;
      out.push({ t0, t1, text: c.map(x => x.hi ? `*${x.clean}*` : x.clean).join(' ') });
    });
  });
  return out;
}

function frameData(s, st, spec, caps, t) {
  const R = resolver(st);
  const talk = {};
  for (const l of st.lines) {
    if (!l.actor) continue;
    const i = Math.floor((t - l.start) * FPS);
    if (i >= 0 && i < l.mouth.length) talk[l.actor] = Math.max(talk[l.actor] || 0, l.mouth[i]);
  }
  const overlays = [];
  (s.overlays || []).forEach((o, i) => {
    const t0 = R(o.t0), t1 = R(o.t1);
    if (t >= t0 && t < t1) { const { t0: _a, t1: _b, ...it } = o; overlays.push({ ...it, key: 'o' + i, age: t - t0 }); }
  });
  caps.forEach((c, i) => { if (t >= c.t0 && t < c.t1) overlays.push({ type: 'cap', text: c.text, key: 'c' + i, age: t - c.t0 }); });
  return { t, talk, overlays };
}

// ---------- browsers ----------
function serve() {
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json' };
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, () => res(srv));
  });
}

async function worker(url, jobs, outDir, log) {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.studioReady === true && window.anim, null, { timeout: 60000 });
  for (const job of jobs) {
    const t0 = Date.now();
    await page.evaluate(([spec, w, h]) => window.anim.setup(spec, w, h), [job.spec, W, H]);
    for (const f of job.frames) {
      await page.evaluate(fd => window.anim.frame(fd), f.data);
      await page.screenshot({ path: path.join(outDir, f.file), type: 'jpeg', quality: 90 });
    }
    log(`${job.id}: ${job.frames.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
  await browser.close();
}

// a finished JPEG ends with the FFD9 marker; a render killed mid-write leaves a truncated file
function jpegDone(p) {
  try { const b = fs.readFileSync(p); return b.length > 2000 && b[b.length - 2] === 0xff && b[b.length - 1] === 0xd9; } catch { return false; }
}

// sound cues for audio/mix.py: sfx + music sections (absolute seconds), plus a pop for each pop-up graphic
function writeCues() {
  const sfx = [], music = [];
  const POP = { big: ['pop', 0.45], fx: ['pop', 0.3], pill: ['pop', 0.35], phone: ['blip', 0.4], notif: ['blip', 0.35] };
  ep.shots.forEach((s, i) => {
    const st = T.shots[i];
    if (!st || st.id !== s.id) throw new Error('timeline out of date: run build-audio.cjs');
    const R = resolver(st), at = (t) => +(st.start + Math.max(0, R(t))).toFixed(3);
    for (const [t, name, gain] of s.sfx || []) sfx.push({ t: at(t), name, gain: gain ?? 1, shot: s.id });
    for (const o of s.overlays || []) if (POP[o.type] && !o.silent) sfx.push({ t: at(o.t0), name: POP[o.type][0], gain: POP[o.type][1], shot: s.id });
    for (const [t, style, gain] of s.music || []) music.push({ t: at(t), style, gain: gain ?? 1 });
  });
  sfx.sort((a, b) => a.t - b.t); music.sort((a, b) => a.t - b.t);
  const dialog = T.shots.flatMap(st => st.lines.map(l => ({ t0: +(st.start + l.start).toFixed(3), t1: +(st.start + l.start + l.dur).toFixed(3), wav: l.wav, who: l.who })));
  fs.writeFileSync(path.join(BUILD, 'cues.json'), JSON.stringify({ duration: T.duration, dialog, sfx, music }, null, 1));
}

(async () => {
  writeCues();
  if (opt('cues', false)) { console.log('wrote', path.join(BUILD, 'cues.json')); return; }
  const shots = ep.shots.map((s, i) => ({ s, st: T.shots[i] })).filter(({ s }) => !only || only.includes(s.id));
  const outDir = path.join(BUILD, preview ? 'preview' : 'frames');
  fs.mkdirSync(outDir, { recursive: true });
  const manifest = {}, reused = [];
  const prevDir = path.join(BUILD, 'frames_prev'), prevTL = path.join(BUILD, 'timeline_prev.json'), prevMF = path.join(BUILD, 'frames_prev.json');
  const prev = opt('reuse', false) && fs.existsSync(prevDir) && fs.existsSync(prevTL)
    ? { dir: prevDir, T: JSON.parse(fs.readFileSync(prevTL, 'utf8')), manifest: fs.existsSync(prevMF) ? JSON.parse(fs.readFileSync(prevMF, 'utf8')) : null } : null;
  const jobs = shots.map(({ s, st }) => {
    if (st.id !== s.id) throw new Error('timeline out of date: run build-audio.cjs');
    const spec = buildShot(s, st);
    const caps = captions(st);
    let times;
    const f0 = Math.round(st.start * FPS), f1 = Math.round((st.start + st.dur) * FPS);
    if (preview) {
      times = st.lines.length ? st.lines.map(l => l.start + Math.min(l.dur * 0.6, l.dur - 0.05)) : [st.dur / 2];
      times = times.map((t, i) => ({ t, file: `${s.id}_${i}.jpg` }));
    } else {
      times = []; for (let fi = f0; fi < f1; fi++) times.push({ t: fi / FPS - st.start, file: `f${String(fi).padStart(5, '0')}.jpg` });
    }
    let frames = times.map(x => ({ file: x.file, data: frameData(s, st, spec, caps, x.t) }));
    // --fix-heads: re-render only each shot's opening frames that show no overlay (repairs stale-caption frames)
    if (opt('fix-heads', false)) { const k = frames.findIndex(f => f.data.overlays.length); frames = frames.slice(0, k < 0 ? frames.length : k); }
    if (opt('resume', false)) frames = frames.filter(f => !jpegDone(path.join(outDir, f.file)));
    const sig = crypto.createHash('md5').update(JSON.stringify([spec, caps, st.dur, st.lines])).digest('hex');
    manifest[s.id] = sig;
    if (prev && !preview && !opt('fix-heads', false)) {
      // same shot, same content, same sub-frame phase: the old frames are exactly these frames, under shifted numbers
      const o = prev.T.shots.find(x => x.id === s.id);
      const same = o && (prev.manifest ? prev.manifest[s.id] === sig : JSON.stringify([o.dur, o.lines]) === JSON.stringify([st.dur, st.lines]));
      if (same) {
        const o0 = Math.round(o.start * FPS), o1 = Math.round((o.start + o.dur) * FPS);
        const phase = Math.abs((o0 / FPS - o.start) - (f0 / FPS - st.start));
        const src = (k) => path.join(prev.dir, `f${String(o0 + k).padStart(5, '0')}.jpg`);
        if (o1 - o0 === f1 - f0 && phase < 2e-4 && times.every((_, k) => jpegDone(src(k)))) {
          times.forEach((x, k) => fs.copyFileSync(src(k), path.join(outDir, x.file)));
          reused.push(s.id); frames = [];
        }
      }
    }
    return { id: s.id, spec, frames };
  }).filter(j => j.frames.length);
  const N = Math.min(+opt('workers', 3), jobs.length);
  const queues = Array.from({ length: N }, () => ({ load: 0, jobs: [] }));
  [...jobs].sort((a, b) => b.frames.length - a.frames.length).forEach(j => { const q = queues.reduce((m, q) => q.load < m.load ? q : m); q.jobs.push(j); q.load += j.frames.length + 30; });
  const srv = await serve();
  const url = `http://127.0.0.1:${srv.address().port}/index.html`;
  const total = jobs.reduce((s, j) => s + j.frames.length, 0);
  if (reused.length) console.log(`reused ${reused.length} unchanged shots from frames_prev`);
  console.log(`${preview ? 'preview' : 'render'}: ${jobs.length} shots, ${total} frames @ ${W}x${H}, ${N} workers`);
  const t0 = Date.now();
  await Promise.all(queues.map((q, i) => worker(url, q.jobs, outDir, m => console.log(`[w${i}] ${m}`))));
  srv.close();
  if (!preview && !only && !opt('fix-heads', false)) {  // what the frames on disk were rendered from, for a later --reuse
    fs.writeFileSync(path.join(BUILD, 'frames.json'), JSON.stringify(manifest));
    fs.copyFileSync(path.join(BUILD, 'timeline.json'), path.join(BUILD, 'frames_timeline.json'));
  }
  console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  if (preview || only || opt('no-mux', false) || opt('fix-heads', false)) return;
  const mix = path.join(BUILD, 'mix.wav');
  const out = path.join(BUILD, `${name}.mp4`);
  const a = fs.existsSync(mix) ? ['-i', mix, '-c:a', 'aac', '-b:a', '192k'] : [];
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(outDir, 'f%05d.jpg'), ...a.slice(0, 2),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', ...a.slice(2), '-movflags', '+faststart', '-shortest', out], { stdio: 'inherit' });
  console.log('wrote', out);
})().catch(e => { console.error(e); process.exit(1); });
