// EPISODE 1 — "WHO CHOP MAMA MEAT?"  (≈60 s, 9:16)
// One beat = one 3D shot. Each caption line in `caps` becomes its own frame (captions flash 1–4 words at a time).
// Render: node render.cjs jobs/ep01.cjs        Animatic: node make-animatic.cjs
const OUT = '../art/storyboard/ep01';
const T = (time, red = false) => ({ type: 'timer', label: 'MAMA DEY COME IN', time, red });
const BIG = (text, color) => ({ type: 'big', text, y: 0.15, size: 1.35, color });

// aim: camera `d` metres from target, at azimuth `az` (0 = straight in front, +x is camera to the right)
const aim = (t, d, az, camH, lookH, fov = 52) => ({ cam: [t[0] + d * Math.sin(az), camH, t[2] + d * Math.cos(az)], look: [t[0], lookH, t[2]], fov });
const HOOK_CAM = aim([1.55, 0, -0.45], 2.1, -0.45, 1.25, 0.85);
const CHIDI_AT_POT = { who: 'chidi', at: [1.55, 0, -0.45], faceCam: true };

const beats = [
  { id: 'hook', set: 'poorHouse', ...HOOK_CAM, dur: 1.3,
    actors: [{ ...CHIDI_AT_POT, expr: 'chill', pose: 'holdR', hold: { prop: 'bone', side: 'R', pos: [0, -0.06, 0.08], rot: [0, 0.3, 0.6] } }],
    caps: ['Seven pieces of *meat*.', 'I chop *all*.', 'Make I explain.'] },

  { id: 'this-morning', set: 'poorHouse', ...aim([1.75, 0, -1.6], 3.4, -0.5, 1.75, 1.55, 55), dur: 1.4,
    actors: [{ who: 'mama', opts: { pose: 'idle', expr: 'sly' }, at: [1.55, 0, -1.75], faceCam: true, rot: -0.35, pose: 'point' }],
    extra: [BIG('THIS MORNING')],
    caps: ['One, two, three... *seven*.', 'Seven meat dey this pot.', 'If one *miss*... na your head.'] },

  { id: 'market', set: 'poorHouse', ...aim([-2.1, 0, 1.4], 3.5, 0.9, 1.75, 1.6, 55), dur: 1.3,
    actors: [{ who: 'mama', opts: { pose: 'idle', expr: 'angry' }, at: 'door', off: [0.5, 0, 0], faceCam: true, pose: 'point', onHead: 'basket', onHeadY: 0.27 }],
    caps: ['I dey go market.', 'Nobody *touch* am!'] },

  { id: 'temptation', set: 'poorHouse', cam: [2.55, 1.15, -2.05], look: [1.75, 0.8, -0.55], fov: 52, dur: 1.4,
    actors: [{ who: 'chidi', at: [1.75, 0, -0.55], faceCam: true, expr: 'sly' }],
    extra: [{ type: 'fx', text: '👀', x: 0.78, y: 0.34, size: 1.1 }],
    caps: ['Small taste...', 'no dey *kill* person.'] },

  { id: 'eating', set: 'poorHouse', ...aim([1.55, 0, -0.45], 1.35, -0.45, 1.05, 0.95, 50), dur: 1.5,
    actors: [{ ...CHIDI_AT_POT, expr: 'happy', pose: 'holdR', hold: { prop: 'meat', side: 'R', pos: [0.02, 0.0, 0.1] } }],
    extra: [{ type: 'fx', text: '✨', x: 0.22, y: 0.3, size: 1.0 }, { type: 'fx', text: '✨', x: 0.8, y: 0.24, size: 0.8 }],
    caps: ['E sweet me *die*.'] },

  { id: 'empty-pot', set: 'poorHouse', cam: [1.85, 1.25, -0.55], look: [2.2, 0.4, -1.25], fov: 50, dur: 1.4, hidePot: true,
    props: [{ type: 'potEmpty', at: [2.2, 0.3, -1.25] }, { type: 'bone', at: [1.85, 0.02, -0.95], rot: 0.6 }],
    caps: ['...till e *finish*.'] },

  { id: 'notification', set: 'poorHouse', cam: [1.0, 1.05, 0.78], look: [1.0, 0, 0.32], fov: 50, dur: 2.2,
    props: [{ type: 'phone', at: [1.0, 0.02, 0.35], rot: 0.2 }],
    extra: [{ type: 'notif', who: 'Mummy 🛒', msg: 'I don reach junction. I count the meat before I comot o. SEVEN.', y: 0.06 }],
    caps: ['Mama *dey come*.'] },

  { id: 'wahala', set: 'poorHouse', ...aim([0.6, 0, 0.6], 1.6, -0.2, 1.1, 0.9, 50), dur: 1.5,
    actors: [{ who: 'chidi', at: [0.6, 0, 0.6], faceCam: true, expr: 'shock' }],
    extra: [T('9:44'), { type: 'fx', text: '💦', x: 0.74, y: 0.3, size: 0.9 }],
    caps: ['Wahala don *land*!'] },

  { id: 'plan-a', set: 'poorHouse', cam: [-0.85, 2.85, 2.45], look: [-1.45, 0.2, 0.55], fov: 55, dur: 1.4,
    actors: [
      { who: 'papa', at: [-1.75, 0, -0.15], lie: true, rot: Math.PI / 2, expr: 'sleep', lieY: 0.21 },
      { who: 'chidi', at: [-0.85, 0, 0.85], faceCam: true, expr: 'sly', pose: 'holdR', hold: { prop: 'bone', side: 'R', pos: [0, -0.06, 0.08], rot: [0, 0.3, 0.6] } },
    ],
    extra: [T('8:10'), BIG('PLAN A'), { type: 'fx', text: '💤', at3: [-1.6, 0.9, 2.2], size: 0.9 }],
    caps: ['*Plan A.*', 'Blame *Papa*.'] },

  { id: 'papa-eats', set: 'poorHouse', cam: [-0.3, 1.65, 4.1], look: [-1.4, 1.2, 1.1], fov: 55, dur: 1.4,
    actors: [
      { who: 'papa', at: [-1.95, 0, 0.9], faceCam: true, expr: 'happy', pose: 'holdR', hold: { prop: 'bone', side: 'R', pos: [0, -0.04, 0.1], rot: [0, 0.3, 0.6] } },
      { who: 'chidi', at: [-0.55, 0, 1.55], faceCam: true, rot: 0.45, expr: 'angry' },
    ],
    extra: [T('7:31')],
    caps: ['Papa chop the *bone* join.', '*Useless* man.'] },

  { id: 'plan-b', set: 'poorHouse', ...HOOK_CAM, dur: 1.3,
    actors: [{ ...CHIDI_AT_POT, expr: 'sly', pose: 'holdR', hold: { prop: 'slipper', side: 'R', pos: [0, -0.06, 0.08], rot: [0.4, 0, 0.3] } }],
    extra: [T('6:12'), BIG('PLAN B')],
    caps: ['*Plan B.*', 'Papa *slippers*...', 'cut am *small small*.'] },

  { id: 'slipper-soup', set: 'poorHouse', cam: [1.15, 1.4, 0.9], look: [1.75, 0.6, -0.95], fov: 52, dur: 1.4, hidePot: true,
    props: [{ type: 'potSlippers', at: [2.2, 0.3, -1.25] }],
    actors: [{ who: 'chidi', at: [1.45, 0, -0.75], faceCam: true, rot: 0.3, expr: 'worried' }],
    extra: [T('4:55')],
    caps: ['E no resemble meat.', 'E resemble *slippers*.'] },

  { id: 'plan-c', set: 'cave', cam: [-0.7, 1.5, 2.7], look: [0.1, 1.2, -1.6], fov: 55, dur: 1.4,
    actors: [
      { who: 'babaJuju', at: 'shrine', off: [0, 0, 0.2], faceCam: true, expr: 'evil' },
      { who: 'chidi', at: [0.25, 0, 1.05], rot: Math.PI - 0.25, expr: 'chill' },
    ],
    extra: [T('3:40'), BIG('PLAN C', 'red')],
    caps: ['*Plan C.*', 'Baba, I need *meat*.'] },

  { id: 'baba', set: 'cave', cam: [0.3, 2.0, 0.2], look: [0, 1.8, -2.2], fov: 48, dur: 1.6,
    actors: [{ who: 'babaJuju', at: 'shrine', off: [0, 0, 0.2], faceCam: true, expr: 'evil' }],
    extra: [T('3:12')],
    caps: ['Wetin you *carry come*?'] },

  { id: 'payment', set: 'cave', ...aim([0.3, 0, 0.3], 1.5, -0.2, 1.05, 0.88, 50), dur: 1.4,
    actors: [{ who: 'chidi', at: [0.3, 0, 0.3], faceCam: true, expr: 'sly', pose: 'holdR', hold: { prop: 'naira', side: 'R', pos: [0, -0.05, 0.08] } }],
    extra: [T('2:58')],
    caps: ['Fifty naira...', 'and one *sweet*.'] },

  { id: 'the-spell', set: 'cave', cam: [0.15, 1.5, 2.7], look: [0, 1.35, -2.0], fov: 55, dur: 1.3, post: { bloom: 0.6, bloomThreshold: 0.75 },
    actors: [
      { who: 'babaJuju', at: 'shrine', off: [0, 0, 0.2], faceCam: true, expr: 'shock', pose: 'cast' },
      { who: 'chidi', at: [-0.65, 0, 0.95], rot: Math.PI + 0.35, expr: 'shock' },
    ],
    props: [{ type: 'smoke', at: [0.0, 0.1, -1.1], scale: 0.5 }],
    extra: [T('2:20')],
    caps: ['Oya, *bring am*.', 'When you reach house...', 'shout *MEAT MULTIPLY*...', '*three times*.'] },

  { id: 'mama-jazz', set: 'cave', cam: [0.95, 1.45, 3.0], look: [-0.35, 1.2, -0.4], fov: 55, dur: 1.5,
    actors: [
      { who: 'witch', at: 'left', off: [0.2, 0, 0], faceCam: true, expr: 'sly' },
      { who: 'chidi', at: [0.7, 0, 0.85], faceCam: true, rot: -0.6, expr: 'shock' },
    ],
    extra: [T('1:45')],
    caps: ['Small pikin dey do *jazz*?', 'I no see *anybody* o.'] },

  { id: 'meat-multiply', set: 'poorHouse', ...HOOK_CAM, dur: 1.0,
    actors: [{ ...CHIDI_AT_POT, expr: 'scream', pose: 'armsUp' }],
    extra: [T('0:20', true), { type: 'fx', text: '⚡', x: 0.2, y: 0.3, size: 1.2 }, { type: 'fx', text: '⚡', x: 0.82, y: 0.36, size: 1.0 }],
    caps: ['MEAT *MULTIPLY*!', 'MEAT *MULTIPLY*!!', 'MEAT—'] },

  { id: 'goat', set: 'poorHouse', cam: [0.2, 1.4, 2.0], look: [1.4, 0.8, -0.55], fov: 55, dur: 1.8, hidePot: true,
    props: [{ type: 'goat', at: [2.05, 0, -0.85], rot: -0.95 }, { type: 'smoke', at: [2.45, -0.25, -1.6], scale: 0.8 }],
    actors: [{ who: 'chidi', at: [0.7, 0, 0.15], faceCam: true, rot: -0.7, expr: 'shock' }],
    extra: [T('0:07', true), { type: 'flash' }],
    caps: ['...*GOAT*?!'] },

  { id: 'mama-home', set: 'poorHouse', ...aim([-2.05, 0, 1.4], 3.4, 0.8, 1.8, 1.75, 55), dur: 1.8,
    actors: [{ who: 'mama', at: 'door', off: [0.55, 0, 0], faceCam: true, expr: 'angry', onHead: 'basket', onHeadY: 0.27 }],
    extra: [T('0:00', true), { type: 'fx', text: '🔥', x: 0.5, y: 0.18, size: 1.3 }],
    caps: ['*CHIDIEBERE!!!*'] },

  { id: 'innocent', set: 'poorHouse', cam: [0.55, 1.2, 1.75], look: [1.65, 0.85, -0.55], fov: 52, dur: 1.4, hidePot: true,
    props: [{ type: 'goat', at: [2.2, 0, -0.8], rot: -0.9 }],
    actors: [{ who: 'chidi', at: [1.3, 0, -0.25], faceCam: true, expr: 'happy' }],
    extra: [{ type: 'fx', text: '✨', x: 0.3, y: 0.32, size: 0.9 }, { type: 'fx', text: '✨', x: 0.62, y: 0.27, size: 0.7 }],
    caps: ['Mummy, you talk say...', 'make I no *touch* meat.', 'I no touch am.', 'E still dey *alive*.'] },

  { id: 'next-customer', set: 'cave', cam: [0.2, 1.7, 0.6], look: [0, 1.55, -2.2], fov: 50, dur: 2.2,
    actors: [{ who: 'babaJuju', at: 'shrine', off: [0, 0, 0.2], faceCam: true, expr: 'happy' }],
    extra: [{ type: 'pill', text: 'FOLLOW FOR PART 2', x: 0.5, y: 0.2, size: 0.55 }],
    caps: ['*Next customer!*'] },
];

const jobs = [];
beats.forEach((b, i) => {
  const { id, caps, dur, extra = [], ...shot } = b;
  caps.forEach((c, k) => {
    jobs.push({
      shot: 'set', w: 1080, h: 1920,
      out: `${OUT}/${String(i + 1).padStart(2, '0')}_${id}_${k + 1}.png`,
      params: { ...shot, overlay: [...extra, { type: 'cap', text: c, size: c.length > 22 ? 0.56 : 0.66 }] },
      dur,
    });
  });
});
module.exports = jobs;
module.exports.beats = beats;
