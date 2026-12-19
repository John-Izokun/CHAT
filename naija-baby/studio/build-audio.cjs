#!/usr/bin/env node
// Voices -> timeline. Generates every spoken line (cached), cleans and trims it, lays the lines
// out shot by shot, and writes build/<ep>/timeline.json with word timings and mouth levels per frame.
// Then calls audio/mix.py to mix voices + SFX + music into build/<ep>/mix.wav.
// Usage: node build-audio.cjs episodes/ep01_junior.cjs [--keep-phase]
//   --keep-phase: when a timeline already exists, a shot whose length changed is padded so the change is a whole
//   number of frames. Every other shot then moves by whole frames and its rendered frames can be reused
//   (render-episode.cjs --reuse).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const epFile = path.resolve(process.argv[2] || 'episodes/ep01_junior.cjs');
const ep = require(epFile);
const name = path.basename(epFile, '.cjs');
const BUILD = path.resolve(__dirname, 'build', name);
const CACHE = path.resolve(__dirname, 'build', 'voice-cache');
fs.mkdirSync(path.join(BUILD, 'lines'), { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });
const SR = 48000, FPS = ep.fps || 24;

const plain = (t) => t.replace(/[*()]/g, '').replace(/"/g, '').replace(/\s+/g, ' ').trim();
const FX = {
  base: 'highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2',
  loud: 'equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=3',
  deep: 'asetrate=48000*0.93,aresample=48000,atempo=1.0753',
  tv: 'highpass=f=320,lowpass=f=4800,aecho=0.8:0.4:35:0.2',
  phone: 'highpass=f=450,lowpass=f=3300,acrusher=bits=10:mix=0.25',
  robot: 'aecho=0.8:0.9:9|17:0.45|0.3,highpass=f=220,lowpass=f=6000',
  whisper: 'highpass=f=300,volume=0.45',
  // kids: cut mud, push presence, squash hard, a touch of grit
  posh: 'equalizer=f=3000:t=q:w=1.4:g=2,acompressor=threshold=-22dB:ratio=3:attack=4:release=90:makeup=2',
  // one-narrator voice: presence and air up, mud down, squashed hard so every word lands over music
  hero: 'highpass=f=90,equalizer=f=280:t=q:w=1:g=-2.5,equalizer=f=2600:t=q:w=1.3:g=3.5,equalizer=f=7500:t=q:w=1:g=2,acompressor=threshold=-28dB:ratio=6:attack=2:release=80:makeup=6,asoftclip=type=tanh:threshold=0.9',
  phonebot: 'highpass=f=380,lowpass=f=5200,aecho=0.6:0.5:12:0.25',
  kid: 'equalizer=f=300:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1.4:g=4,acompressor=threshold=-24dB:ratio=5:attack=2:release=70:makeup=4,asoftclip=type=tanh:threshold=0.85',
};

// 1) collect TTS jobs (a line may carry `say`: a respelling for the voice; captions keep `text`)
const md5 = (x) => crypto.createHash('md5').update(JSON.stringify(x)).digest('hex').slice(0, 12);
const fileSig = (f) => { try { return md5(fs.readFileSync(f).toString('base64')); } catch { return 'missing'; } };
const PERFORM_SIG = fileSig(path.join(__dirname, 'audio', 'perform.py'));
const KID_VERSION = '4437944f0ee7';  // change to re-generate every kid line after editing audio/kidvoice.py
const lines = [];
for (const s of ep.shots) s.lines?.forEach((l, i) => {
  const v = { ...ep.voices[l.who] };
  // pre-made clips (one narrator, recorded/generated elsewhere): <dir>/<clip>.wav + <clip>.json word times
  if (v.clips) {
    const base = path.resolve(__dirname, v.clips, l.clip);
    if (!fs.existsSync(base + '.wav')) throw new Error(`missing clip ${base}.wav`);
    lines.push({ shot: s.id, i, line: l, v, text: plain(l.text), src: base + '.wav', srcWords: base + '.json', clip: true });
    return;
  }
  if (l.whisper) { v.rate = '-8%'; v.volume = '+0%'; }
  const text = plain(l.say || l.text);
  const key = md5([text, v.voice, v.rate, v.pitch, v.volume, v.fish || '']);
  const L = { shot: s.id, i, line: l, v, text, key, mp3: path.join(CACHE, key + '.mp3'), words: path.join(CACHE, key + '.json') };
  L.src = L.mp3; L.srcWords = L.words;
  // performer: same TTS read, re-voiced with exaggerated pitch, accents on *stars*, optional child voice
  const preset = v.perform || (v.kid && v.kid.fallback);
  if (preset) {
    const pk = md5([key, preset, l.text, PERFORM_SIG]);
    L.perf = { preset, out: path.join(CACHE, pk + '_perf.wav'), outWords: path.join(CACHE, pk + '_perf.json') };
    L.src = L.perf.out; L.srcWords = L.perf.outWords;  // kid voice (below) replaces this when it passes
  }
  // kid voice: Chatterbox cloning the character's energetic prompt, best of N takes
  // (very short shouts make Chatterbox invent words: those stay with the performer)
  const nWords = plain(l.text).split(' ').filter(w => /[a-z0-9]/i.test(w)).length;
  if (v.kid && (nWords >= (v.kid.minWords || 1) || l.kid)) {
    const kc = { ...v.kid, ...(l.kid || {}) };
    const prompt = path.join(__dirname, 'audio', 'prompts', kc.prompt);
    const { accept, ...keyed } = kc;
    if (keyed.pick == null) delete keyed.pick;
    const kk = md5([plain(l.text), l.kid?.say || l.say || '', keyed, fileSig(prompt), KID_VERSION]);
    L.kid = { ...keyed, accept, prompt, text: l.text, say: kc.say || l.say, plain: L.mp3,
      out: path.join(CACHE, kk + '_kid.wav'), outWords: path.join(CACHE, kk + '_kid.json'), report: path.join(CACHE, kk + '_kid.rep.json') };
  }
  lines.push(L);
});
const todo = lines.filter(l => !l.clip && (!fs.existsSync(l.mp3) || !fs.existsSync(l.words)));
if (todo.length) {
  const jf = path.join(BUILD, 'tts-jobs.json');
  fs.writeFileSync(jf, JSON.stringify(todo.map(l => ({ text: l.text, voice: l.v.voice, rate: l.v.rate, pitch: l.v.pitch, volume: l.v.volume, fish: l.v.fish, mp3: l.mp3, words: l.words }))));
  execFileSync('python3', [path.join(__dirname, 'audio', 'tts.py'), jf], { stdio: 'inherit' });
}
const perfTodo = lines.filter(l => l.perf && !fs.existsSync(l.perf.out));
if (perfTodo.length) {
  const jf = path.join(BUILD, 'perform-jobs.json');
  fs.writeFileSync(jf, JSON.stringify(perfTodo.map(l => ({ src: l.mp3, words: l.words, text: l.line.text, preset: l.perf.preset, out: l.perf.out, outWords: l.perf.outWords }))));
  execFileSync('python3', [path.join(__dirname, 'audio', 'perform.py'), jf], { stdio: 'inherit' });
}
const kidTodo = lines.filter(l => l.kid && !fs.existsSync(l.kid.out));
if (kidTodo.length && !process.argv.includes('--no-kid')) {
  const jf = path.join(BUILD, 'kid-jobs.json');
  fs.writeFileSync(jf, JSON.stringify(kidTodo.map(l => l.kid)));
  execFileSync('python3', [path.join(__dirname, 'audio', 'kidvoice.py'), jf], { stdio: 'inherit' });
}
const report = [];
for (const l of lines.filter(l => l.kid || l.perf)) {
  const rep = l.kid && fs.existsSync(l.kid.report) ? JSON.parse(fs.readFileSync(l.kid.report, 'utf8')) : null;
  const useKid = rep && (rep.ok || l.kid.accept || !l.perf);  // accept: the editor read the report and likes the best take
  if (useKid) { l.src = l.kid.out; l.srcWords = l.kid.outWords; }
  else if (l.perf) { l.src = l.perf.out; l.srcWords = l.perf.outWords; }
  report.push({ line: `${l.shot}_${l.i}`, who: l.line.who, engine: useKid ? 'kid' : l.perf ? 'perform:' + l.perf.preset : 'tts', text: l.line.text, ...(rep || {}) });
}
if (report.length) fs.writeFileSync(path.join(BUILD, 'voice-report.json'), JSON.stringify(report, null, 1));

// 2) clean, trim silence, measure, mouth envelope
function decode(file, filters) {
  return execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-af', filters, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
}
function writeWav(file, f32) {
  const n = f32.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(f32[i] * 32767))), 44 + i * 2);
  fs.writeFileSync(file, b);
}
for (const l of lines) {
  const speed = l.line.speed || l.v.speed || 1;  // final pace trim (formants kept), word timings follow
  // a raw voice (voices.<who>.raw) is used exactly as generated: no tempo, EQ, compression, clipping or per-line effects
  const raw = !!l.v.raw;
  const chain = raw ? 'anull' : [speed !== 1 && `rubberband=tempo=${speed}:formant=preserved`, FX.base, l.v.fx && FX[l.v.fx], l.line.fx && FX[l.line.fx], l.line.whisper && FX.whisper].filter(Boolean).join(',');
  const buf = decode(l.src, chain);
  let pcm = new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4);
  let peak = 0; for (const x of pcm) peak = Math.max(peak, Math.abs(x));
  let g;
  if (raw) {
    // level only: bring the spoken part towards -19 dBFS RMS, by at most 6 dB either way, never past the peak ceiling
    let sq = 0, n = 0; for (const x of pcm) if (Math.abs(x) > 0.01) { sq += x * x; n++; }
    const rms = Math.sqrt(sq / Math.max(n, 1)) || 1e-4;
    g = Math.min(Math.max(Math.pow(10, -19 / 20) / rms, 0.5), 2, 0.97 / (peak || 1));
  } else g = (l.line.whisper ? 0.45 : 0.89) / (peak || 1);  // peak-normalise to -1 dBFS (whispers stay quieter)
  pcm = pcm.map(x => x * g);
  const thr = 0.02; let a = 0, b = pcm.length - 1;
  while (a < pcm.length && Math.abs(pcm[a]) < thr) a++;
  while (b > a && Math.abs(pcm[b]) < thr) b--;
  a = Math.max(0, a - Math.round(SR * 0.03)); b = Math.min(pcm.length - 1, b + Math.round(SR * 0.08));
  const trimmed = pcm.slice(a, b + 1);
  l.wav = path.join(BUILD, 'lines', `${l.shot}_${l.i}.wav`);
  writeWav(l.wav, trimmed);
  l.dur = trimmed.length / SR;
  const lead = a / SR;
  // words (shifted by the trimmed lead); fall back to proportional timing
  let words = JSON.parse(fs.readFileSync(l.srcWords, 'utf8')).map(w => ({ ...w, t0: Math.max(0, w.t0 / speed - lead), t1: Math.max(0, w.t1 / speed - lead) }));
  const tokens = l.line.text.replace(/[()]/g, '').split(/\s+/).filter(Boolean);
  const norm = s => s.replace(/[^a-z0-9]/gi, '').toLowerCase();
  const aligned = [];
  let wi = 0;
  for (const tok of tokens) {
    const n = norm(tok);
    let hit = null;
    for (let k = wi; k < Math.min(words.length, wi + 3); k++) { if (norm(words[k].w) && (n.startsWith(norm(words[k].w)) || norm(words[k].w).startsWith(n))) { hit = k; break; } }
    if (hit != null) { aligned.push({ tok, t0: words[hit].t0 }); wi = hit + 1; } else aligned.push({ tok, t0: null });
  }
  const total = tokens.reduce((s, t) => s + plain(t).length + 1, 0);
  let acc = 0;
  aligned.forEach(w => { const p = acc / total * l.dur * 0.95; if (w.t0 == null) w.t0 = p; acc += plain(w.tok).length + 1; });
  for (let k = 1; k < aligned.length; k++) if (aligned[k].t0 < aligned[k - 1].t0) aligned[k].t0 = aligned[k - 1].t0;
  l.tokens = aligned;
  // mouth levels per frame
  const win = Math.round(SR / FPS), env = [];
  for (let f = 0; f * win < trimmed.length; f++) {
    let s = 0; const end = Math.min(trimmed.length, (f + 1) * win);
    for (let k = f * win; k < end; k++) s += trimmed[k] * trimmed[k];
    env.push(Math.sqrt(s / (end - f * win)));
  }
  const mx = Math.max(...env, 1e-6);
  l.mouth = env.map(e => { const v = e / mx; return v < 0.12 ? 0 : v < 0.42 ? 1 : 2; });
}

// 3) timeline
let cursor = 0;
const TL = path.join(BUILD, 'timeline.json');
// reference: the timeline the frames on disk were rendered with (render-episode.cjs writes frames_timeline.json)
const prevTL = [path.join(BUILD, 'frames_timeline.json'), TL].find(f => fs.existsSync(f));
const prevT = process.argv.includes('--keep-phase') && prevTL ? JSON.parse(fs.readFileSync(prevTL, 'utf8')) : null;
const GAP = ep.gap ?? 0.045;  // between lines (v1: tight 0.045; the one-narrator cut breathes more)
const T = { fps: FPS, shots: [] };
const byShot = {};
lines.forEach(l => (byShot[l.shot] ||= []).push(l));
for (const s of ep.shots) {
  let t = s.pre ?? 0.12;
  const ls = (byShot[s.id] || []).map((l, i) => {
    t += l.line.pause || 0;
    const o = { i, who: l.line.who, actor: l.line.vo ? null : (l.line.actor || l.line.who), vo: !!l.line.vo, text: l.line.text, start: +t.toFixed(3), dur: +l.dur.toFixed(3), wav: l.wav, tokens: l.tokens, mouth: l.mouth };
    t += l.dur + GAP;
    return o;
  });
  let dur = +(t - GAP + (s.post ?? 0.2)).toFixed(3);
  const was = prevT && prevT.shots.find(x => x.id === s.id);
  if (was) dur = Math.abs(dur - was.dur) < 5e-4 ? was.dur : +(was.dur + Math.ceil((dur - was.dur) * FPS - 1e-6) / FPS).toFixed(6);
  T.shots.push({ id: s.id, start: +cursor.toFixed(6), dur, lines: ls });
  cursor += dur;
}
T.duration = +cursor.toFixed(6);
fs.writeFileSync(TL, JSON.stringify(T, null, 1));
console.log(`timeline: ${T.shots.length} shots, ${lines.length} lines, ${T.duration.toFixed(1)} s`);
for (const s of T.shots) console.log(`  ${s.id.padEnd(18)} ${s.start.toFixed(1).padStart(6)}  ${s.dur.toFixed(2)}s`);
