// Print the one-narrator script as markdown (shot, whose mouth moves, caption, acting direction), with times if a timeline exists.
//   node audio/narrator/script-md.cjs episodes/ep01_v2_A.cjs
const fs = require('fs'), path = require('path');
const epFile = path.resolve(process.argv[2]); const ep = require(epFile);
const dirs = Object.fromEntries(require('./ep01_lines.json').lines.map(([id, , d]) => [id, d]));
const tl = path.join(__dirname, '..', '..', 'build', path.basename(epFile, '.cjs'), 'timeline.json');
const T = fs.existsSync(tl) ? JSON.parse(fs.readFileSync(tl, 'utf8')) : null;
const mmss = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
const out = ['| Time | Shot | Mouth | Junior says | How |', '|---|---|---|---|---|'];
ep.shots.forEach((s, si) => (s.lines || []).forEach((l, i) => {
  const t = T ? mmss(T.shots[si].start + T.shots[si].lines[i].start) : '';
  out.push(`| ${t} | ${s.id} | ${l.actor || '(voice-over)'} | ${l.text.replace(/\|/g, '/')} | ${dirs[l.clip] || ''} |`);
}));
console.log(out.join('\n'));
