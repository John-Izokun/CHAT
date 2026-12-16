#!/usr/bin/env node
// Builds a silent 9:16 animatic MP4 from the rendered storyboard frames:
// each frame is held for its caption duration with a slow push-in that continues across a beat.
// Usage: node make-animatic.cjs [jobs/ep01.cjs] [out.mp4]
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const jobsFile = path.resolve(process.argv[2] || 'jobs/ep01.cjs');
const out = path.resolve(process.argv[3] || '../art/storyboard/ep01_animatic.mp4');
const jobs = require(jobsFile);
const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'animatic-'));
const FPS = 30;
// group frames by beat (file prefix NN_)
const beats = {};
jobs.forEach(j => { const k = path.basename(j.out).slice(0, 2); (beats[k] = beats[k] || []).push(j); });
const list = [];
let n = 0;
for (const k of Object.keys(beats).sort()) {
  const frames = beats[k];
  const total = frames.reduce((a, f) => a + f.dur, 0);
  let t = 0;
  for (const f of frames) {
    const img = path.resolve(path.dirname(jobsFile), '..', f.out);
    const N = Math.round(f.dur * FPS);
    const z0 = 1 + 0.06 * (t / total), z1 = 1 + 0.06 * ((t + f.dur) / total);
    const clip = path.join(tmp, `c${String(n++).padStart(3, '0')}.mp4`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-i', img, '-frames:v', String(N),
      '-vf', `scale=2160:3840,zoompan=z='${z0}+(${z1 - z0})*on/${N}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=${FPS},format=yuv420p`,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-r', String(FPS), clip]);
    list.push(`file '${clip}'`);
    t += f.dur;
  }
}
fs.writeFileSync(path.join(tmp, 'list.txt'), list.join('\n'));
fs.mkdirSync(path.dirname(out), { recursive: true });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-c', 'copy', '-movflags', '+faststart', out]);
fs.rmSync(tmp, { recursive: true, force: true });
console.log('wrote', out);
