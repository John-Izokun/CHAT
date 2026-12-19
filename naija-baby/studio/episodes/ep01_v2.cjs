// OGA PIKIN · Episode 1: "LONDON PEOPLE DON LAND"
// Every shot: set, actors, props, spoken lines (in order), camera keys, actions and overlays.
// Times are seconds from the shot start, or line refs: 'L0' = line 0 starts, 'L0e' = line 0 ends,
// 'E' = shot end, with optional +/- offsets ('L1e+0.2').
// *word* in a line = yellow highlight in the caption (stripped for the voice).

const PI = Math.PI;
// aim: camera d metres from target t, at azimuth az (0 = from +z), height camH, looking at lookH.
// In a 9:16 frame the visible width is about 0.58 x d at fov 55, so babies need d of about 1.7 (single) to 3 (two-shot).
const aim = (t, d, az, camH, lookH, fov = 55) => ({ pos: [t[0] + d * Math.sin(az), camH, t[2] + d * Math.cos(az)], look: [t[0], lookH, t[2]], fov });
// K: a camera key from an aim() result; m = 'cut' | 'move' to force a cut or a smooth move into this key
const K = (t, a, m) => [t, a.pos, a.look, a.fov, m];
const TIMER = (time, red = false) => ({ type: 'timer', label: 'LONDON PEOPLE DEY COME IN', time, red });
const SCORE = (w, j) => ({ type: 'timer', label: 'WESLEY  vs  JUNIOR', time: `${w} - ${j}`, score: true });
const BIG = (text, color, extra = {}) => ({ type: 'big', text, color, y: 0.2, size: 1.3, ...extra });

// ONE VOICE: Junior narrates the story in first person and performs everybody's lines himself,
// like the reference POV videos. Each line names its clip (`clip`), the character whose mouth moves
// (`actor`; none = voice-over), and the caption (`text`, Pidgin spelling, *highlight*).
// The clips come from a voice set made by audio/narrator.py (one folder per version, see episodes/ep01_v2_*.cjs).
const VOICES = {
  junior: { clips: 'build/voice-sets/A', fx: 'hero' },
};
const J = (clip, text, actor, extra = {}) => ({ who: 'junior', clip, text, actor: actor || null, vo: !actor, ...extra });

// recurring placements
const PAPA_SOFA = { id: 'papa', who: 'papa', opts: { jersey: true, sit: 0.68, pose: 'sofaArms', expr: 'chill' }, at: [-1.3, 0, 0.45], rot: PI };
const MAMA_COOK = { id: 'mama', who: 'mama', opts: { pose: 'stir', expr: 'chill' }, at: [1.55, 0, -0.75], rot: 2.21, hold: [{ prop: 'spoon', side: 'R', pos: [0, -0.06, 0.05], rot: [0.4, 0, 0] }] };
const QJ = [0.45, 0, 0.6], QW = [1.15, 0, 0.6], QA = [2.05, 0, -0.15], QM = [-0.4, 0, -0.35];
const QUIZ_ACTORS = (o = {}) => [
  { id: 'junior', who: 'junior', at: QJ, rot: 0.35, ...(o.junior || {}) },
  { id: 'wesley', who: 'wesley', at: QW, rot: -0.1, ...(o.wesley || {}) },
  { id: 'aunty', who: 'aunty', opts: { expr: 'smug' }, at: QA, rot: -0.85, ...(o.aunty || {}) },
  { id: 'mama', who: 'mama', opts: { pose: 'akimbo', expr: 'chill' }, at: QM, rot: 0.4, ...(o.mama || {}) },
  { ...PAPA_SOFA, ...(o.papa || {}) },
];
// the parlour's front wall is see-through from outside, so cameras may sit past z = 2.5
const KIDS_CAM = aim([0.8, 0, 0.6], 3.1, 0.1, 1.1, 0.85, 56);
const KIDS_PUSH = aim([0.8, 0, 0.6], 2.6, 0.1, 1.05, 0.88, 54);
const AUNTY_CAM = aim(QA, 2.3, -0.4, 1.55, 1.6, 55);
const AUNTY_PUSH = aim(QA, 1.85, -0.4, 1.7, 1.85, 50);
const MAMA_CAM = aim(QM, 2.3, -0.1, 1.55, 1.55, 55);
const PAPA_POV = { pos: [-1.3, 1.5, -1.65], look: [-1.3, 1.4, 0.45], fov: 60 };
const JUNIOR_CLOSE = (az = 0, d = 1.75) => aim(QJ, d, 0.35 + az, 1.0, 0.95, 55);
const WESLEY_CLOSE = aim(QW, 1.75, -0.1, 1.0, 0.95, 55);
const J0 = [0.35, 0, 1.3];

const shots = [
  // ───────────────────────── COLD OPEN
  {
    id: 'open', set: 'parlour', pre: 0.1,
    actors: [{ id: 'junior', who: 'junior', at: [0.35, 0, 1.3], rot: 0.12, opts: { expr: 'angry' } }, PAPA_SOFA, MAMA_COOK],
    lines: [
      J('o1', '*ABEG SHIFT!*', 'junior'),
      J('o2', 'My name na *Junior.* Lagos boy. I no dey *dull.*', 'junior'),
      J('o3', 'Make I tell una wetin happen the day my *London cousin* land.', 'junior'),
    ],
    cam: [K(0, aim(J0, 2.6, 0.12, 1.05, 0.95, 56)), K('L0e', aim(J0, 2.15, 0.1, 1.0, 0.95, 54), 'move'), K('E', aim(J0, 1.8, 0.08, 0.98, 0.98, 52), 'move')],
    shake: [['L0', 'L0+0.5', 0.04]],
    music: [[0, 'groove']],
    sfx: [['L0', 'hit', 0.6]],
    acts: [
      { t: 0, id: 'junior', pose: 'armsUp' }, { t: 'L0e', id: 'junior', pose: 'akimbo', expr: 'chill' },
      { t: 'L1+1.2', id: 'junior', pose: 'point' }, { t: 'L2', id: 'junior', pose: 'idle', expr: 'smug' },
    ],
    overlays: [{ t0: 'L0', t1: 'L0e', ...BIG('ABEG SHIFT!', 'green', { size: 1.05, y: 0.15 }) }],
  },
  // ───────────────────────── PAPA & THE FOOTBALL
  {
    id: 'match', set: 'parlour',
    actors: [PAPA_SOFA, MAMA_COOK],
    lines: [J('m1', 'This one na my *papa.* Twenty years *Man U* fan.')],
    cam: [[0, [-1.3, 1.75, 0.1], [-1.36, 0.95, -1.73], 60], ['L0+0.55', [-1.33, 1.7, -0.1], [-1.36, 0.92, -1.73], 54, 'move'], ['L0+0.6', [-1.3, 1.5, -1.6], [-1.3, 1.45, 0.45], 58, 'cut']],
    sfx: [[0, 'crowd', 0.7]],
    screen: [[0, 'MUN 0 - 3', "86'"], ['L0+0.6', 'MUN 0 - 4', "87'"]],
    acts: [{ t: 'L0+0.6', id: 'papa', pose: 'armsUp', expr: 'shock' }],
  },
  {
    id: 'papa-rage', set: 'parlour',
    actors: [{ ...PAPA_SOFA, opts: { ...PAPA_SOFA.opts, expr: 'scream' } }],
    lines: [
      J('p2', 'Una wan give me *hypertension?!*', 'papa'),
      J('p1', 'Twenty years... of *pain.*', null, { pause: 0.2 }),
    ],
    cam: [K(0, PAPA_POV), ['L1', [-1.3, 1.5, -1.45], [-1.3, 1.45, 0.45], 56, 'move'], ['E', [-1.3, 1.55, -1.25], [-1.3, 1.5, 0.45], 52, 'move']],
    shake: [['L0', 'L0+0.6', 0.05]],
    acts: [
      { t: 0, id: 'papa', pose: 'armsUp' }, { t: 'L1', id: 'papa', pose: 'sofaArms', expr: 'cry' },
    ],
    screen: [[0, 'MUN 0 - 4', "87'"]],
    overlays: [{ t0: 'L1', t1: 'L1e', type: 'fx', text: '😩', x: 0.75, y: 0.3, size: 1.1 }],
  },
  // ───────────────────────── THE PHONE CALL
  {
    id: 'call', set: 'parlour',
    actors: [{ ...MAMA_COOK, opts: { pose: 'phoneEar', expr: 'happy' }, rot: -0.55, hold: [{ prop: 'phone', side: 'R', pos: [0.02, -0.08, 0.06], rot: [0.2, 1.4, 1.2], scale: 0.9 }] }, PAPA_SOFA],
    lines: [
      J('c2', 'Sister *Bisi!* How *body?*', 'mama', { pause: 0.6 }),
      J('c3', 'Mama smile... until she hear say *Wesley* dey come too.'),
      J('c4', 'God *whyyy?!*', 'mama', { pause: 0.25 }),
    ],
    cam: [K(0, aim([1.55, 0, -0.75], 2.5, -0.55, 1.5, 1.45, 56)), K('L1e', aim([1.55, 0, -0.75], 2.1, -0.55, 1.55, 1.55, 54), 'move'), K('L2', aim([1.55, 0, -0.75], 1.5, -0.3, 1.65, 1.72, 48), 'cut')],
    sfx: [[0, 'ring', 0.8], ['L2-0.12', 'scratch', 0.5]],
    music: [['L2-0.1', 'off']],
    acts: [
      { t: 0, id: 'mama', pose: 'stir', expr: 'chill', rot: 2.21 }, { t: 0.55, id: 'mama', pose: 'phoneEar', expr: 'happy', rot: -0.55 },
      { t: 'L1+1.2', id: 'mama', expr: 'shock' }, { t: 'L1e+0.1', id: 'mama', pose: 'idle', expr: 'angry' },
    ],
    vis: [{ id: 'mama:phone', keys: [[0, false], [0.55, true], ['L1e+0.1', false]] }],
    shake: [['L2', 'L2+0.4', 0.05]],
    overlays: [{ t0: 0, t1: 0.9, type: 'fx', text: '📞', x: 0.5, y: 0.25, size: 1.3 }, { t0: 'L2', t1: 'E', type: 'fx', text: '💢', x: 0.7, y: 0.22, size: 1.1 }],
  },
  {
    id: 'clean-up', set: 'parlour',
    actors: [{ id: 'mama', who: 'mama', opts: { pose: 'point', expr: 'angry' }, at: [0.9, 0, 0.0], rot: -1.2 }, PAPA_SOFA],
    lines: [
      J('cl1', 'Aunty Bisi. Two years for *London,* now she dey form *British.*'),
      J('cl2', 'Clean this house... *NOW!*', 'mama'),
    ],
    cam: [K(0, aim([0.9, 0, 0], 2.4, -0.65, 1.5, 1.5, 56)), K('E', aim([0.9, 0, 0], 1.9, -0.65, 1.55, 1.6, 52), 'move')],
    acts: [{ t: 'L0', id: 'mama', pose: 'akimbo', expr: 'smug' }, { t: 'L1', id: 'mama', pose: 'point', expr: 'scream' }],
    music: [[0, 'tense', 0.8]],
    shake: [['L1', 'L1+0.5', 0.05]],
  },
  {
    id: 'montage-1', set: 'parlour', post: 0.1,
    actors: [{ id: 'junior', who: 'junior', opts: { pose: 'push', expr: 'angry' }, at: [2.0, 0, -1.75], rot: -1.75 }],
    props: [{ id: 'jc', type: 'jerrycan', at: [1.5, 0, -1.85], rot: 0.3 }],
    hideSet: ['jerrycan'],
    lines: [J('mo1', 'Operation *Five-Star Hotel!*')],
    music: [[0, 'hype']],
    sfx: [[0, 'whoosh', 0.5]],
    cam: [[0, [-0.6, 1.0, -0.2], [1.3, 0.62, -1.65], 56], ['E', [-0.8, 1.0, -0.35], [0.6, 0.62, -1.5], 56, 'move']],
    tracks: { junior: { pos: [[0, [2.0, 0, -1.75]], ['E', [0.75, 0, -1.4]]] }, jc: { pos: [[0, [1.5, 0, -1.85]], ['E', [0.25, 0, -1.5]]] } },
    overlays: [{ t0: 0, t1: 'E', ...TIMER('4:59') }],
  },
  {
    id: 'montage-2', set: 'parlour', post: 0.15,
    actors: [{ id: 'papa', who: 'papa', opts: { jersey: true, pose: 'present', expr: 'chill' }, at: [-1.7, 0, -0.9], rot: -2.35 }],
    lines: [J('mo2', 'Generator? Na *side table* now.', null, { pause: 0.5 })],
    cam: [[0, [-0.85, 1.65, 1.95], [-2.0, 1.2, -1.2], 58], ['E', [-0.95, 1.6, 1.65], [-2.0, 1.2, -1.2], 56, 'move']],
    setVis: [{ name: 'genCloth', keys: [[0, false], [0.45, true]] }, { name: 'generator', keys: [[0, true], [0.45, false]] }],
    tracks: { 'set:genCloth': { pos: [[0.45, [-2.45, 0.5, -1.6]], [0.75, [-2.45, 0, -1.6]]] }, papa: { rotY: [[0.5, -2.35], [1.0, 0.3]] } },
    acts: [{ t: 0.5, id: 'papa', pose: 'akimbo', expr: 'smug' }],
    sfx: [[0.45, 'whoosh', 0.6]],
    overlays: [{ t0: 0, t1: 'E', ...TIMER('2:41') }],
  },
  // ───────────────────────── ARRIVAL
  {
    id: 'g-wagon', set: 'compound', pre: 0.75,
    actors: [],
    props: [{ id: 'gw', type: 'gwagon', at: [16, 0, 5.0], rot: -PI / 2 }],
    lines: [J('g1', 'Then we hear am...'), J('g2', '*G-WAGON!*', null, { pause: 0.5 })],
    cam: [[0, [-3.2, 0.7, 7.4], [8, 1.0, 5.0], 42], ['L1', [-3.4, 0.85, 7.6], [2.6, 1.1, 5.0], 48, 'move']],
    tracks: { gw: { pos: [[0, [16, 0, 5.0]], ['L1', [2.6, 0, 5.0]]] } },
    sfx: [[0, 'horn', 0.9], [0.3, 'engine', 0.6], ['L1-1.3', 'riser', 0.5], ['L1', 'braam', 0.85]],
    music: [[0, 'off'], ['L1', 'flex']],
    shake: [['L1', 'L1+0.5', 0.05]],
    overlays: [{ t0: 'L1', t1: 'E', ...BIG('G-WAGON', '', { y: 0.22 }) }],
  },
  {
    id: 'corolla', set: 'compound',
    actors: [{ id: 'papa', who: 'papa', opts: { jersey: true, pose: 'wipe', expr: 'chill' }, at: [-4.6, 0, 2.7], rot: PI, hold: [{ prop: 'rag', side: 'R', pos: [0, -0.05, 0.08] }] }],
    lines: [
      J('co1', 'Our own na grey *Corolla.* Two thousand and *four.*'),
      J('co2', 'E dey start when e *feel like.*'),
      J('co3', '*Chai.*', null, { pause: 0.55 }),
    ],
    cam: [[0, [1.4, 1.8, 7.8], [-3.2, 0.8, 1.6], 50], ['L1', [1.1, 1.7, 7.3], [-3.3, 0.8, 1.6], 48, 'move'], ['L1e-0.35', [-9.2, 1.35, 2.7], [-5.2, 0.8, 1.8], 58, 'cut'], ['L2', [-8.9, 1.4, 2.7], [-5.1, 1.0, 1.9], 56, 'move']],
    wiggle: [{ id: 'papa', arm: 'R', t0: 0, t1: 'L1e', amp: [0.25, 0.35, 0], freq: 2.2 }],
    tracks: { 'corolla/bumperRear': { pos: [['L1e', [0, 0.46, -2.05]], ['L1e+0.22', [-0.05, 0.07, -2.4]], ['L1e+0.32', [-0.12, 0.18, -2.55]], ['L1e+0.45', [-0.2, 0.07, -2.7]]], rot: [['L1e', [0, 0, 0]], ['L1e+0.22', [0, 0.15, 0.25]], ['L1e+0.32', [0, 0.25, -0.1]], ['L1e+0.45', [0, 0.35, 0]]] } },
    acts: [{ t: 'L1e+0.2', id: 'papa', rot: -1.4 }, { t: 'L2', id: 'papa', pose: 'armsUp', expr: 'shock' }],
    sfx: [['L1e+0.25', 'clank', 0.9]],
    music: [[0, 'off']],
  },
  {
    id: 'aunty-arrives', set: 'compound',
    actors: [
      { id: 'aunty', who: 'aunty', opts: { expr: 'happy' }, at: [1.5, 0, 3.55], rot: -2.45 },
      { id: 'wesley', who: 'wesley', opts: { expr: 'smug' }, at: [2.5, 0, 3.55], rot: -2.6 },
    ],
    props: [{ id: 'gw', type: 'gwagon', at: [2.6, 0, 5.0], rot: -PI / 2 }],
    lines: [
      J('a2', 'Hello *darlings!* Oh my goodness, it\'s so... *cosy.*', 'aunty', { pause: 0.4 }),
    ],
    cam: [[0, [-0.2, 1.4, -0.6], [1.6, 1.3, 3.0], 55], ['E', [0.1, 1.45, 0.0], [1.6, 1.4, 2.75], 52, 'move']],
    tracks: {
      'gw/doorR': { rotY: [[0, 0], [0.4, -1.1]] },
      aunty: { pos: [[0.15, [1.5, 0, 3.75]], ['L0+0.3', [1.2, 0, 2.7]]] },
      wesley: { pos: [[0.3, [2.5, 0, 3.75]], ['L0+0.6', [2.0, 0, 2.8]]] },
    },
    acts: [{ t: 'L0', id: 'aunty', pose: 'wave' }, { t: 'L0+1.0', id: 'aunty', pose: 'holdL', expr: 'worried' }, { t: 'L0e-0.5', id: 'aunty', expr: 'smug' }],
    sfx: [[0.05, 'door', 0.6]],
    music: [[0, 'flex', 0.8]],
  },
  {
    id: 'cosy', set: 'compound',
    actors: [{ id: 'junior', who: 'junior', opts: { expr: 'sly' }, at: [-0.6, 0, 0.9], rot: 0.5 }, { id: 'papa', who: 'papa', opts: { jersey: true, expr: 'chill' }, at: [-1.5, 0, 0.0], rot: 0.6 }],
    lines: [J('cz1', '*Cosy.* Na so rich people dey talk *"small".*', 'junior')],
    music: [[0, 'groove', 0.85]],
    cam: [K(0, aim([-0.6, 0, 0.9], 2.1, 0.5, 1.0, 0.95, 55)), K('E', aim([-0.6, 0, 0.9], 1.75, 0.45, 1.0, 0.98, 52), 'move')],
  },
  {
    id: 'aircon', set: 'compound',
    actors: [
      { id: 'wesley', who: 'wesley', opts: { expr: 'worried' }, at: [0.6, 0, 1.25], rot: 0.35 },
      { id: 'junior', who: 'junior', opts: { expr: 'chill' }, at: [-0.35, 0, 0.95], rot: 0.5 },
    ],
    lines: [
      J('ac1', 'Mummy, it\'s so *hot!* No *air con?*', 'wesley'),
      J('ac2', 'Air con dey. Na *the window.*', 'junior'),
    ],
    cam: [K(0, aim([0.6, 0, 1.25], 1.9, 0.35, 1.0, 0.95, 55)), K('L1', aim([0.12, 0, 1.1], 3.0, 0.42, 1.1, 0.9, 56), 'cut')],
    acts: [{ t: 0, id: 'wesley', pose: 'wipe' }, { t: 'L1', id: 'wesley', pose: 'idle', expr: 'shock' }, { t: 'L1', id: 'junior', pose: 'shrug', expr: 'sly' }],
    wiggle: [{ id: 'wesley', arm: 'R', t0: 0, t1: 'L0e', amp: [0.2, 0.3, 0], freq: 3 }],
    overlays: [{ t0: 'L0', t1: 'L0e', type: 'fx', text: '🥵', x: 0.72, y: 0.3, size: 1.0 }],
  },
  // ───────────────────────── THE QUIZ
  {
    id: 'gifted', set: 'parlour', pre: 0.2,
    actors: QUIZ_ACTORS({ aunty: { opts: { expr: 'smug' } } }),
    lines: [J('gi1', 'Wesley\'s in the *gifted programme.* Brilliant at *maths.*', 'aunty')],
    cam: [K(0, AUNTY_CAM), K('E', AUNTY_PUSH, 'move')],
    sfx: [[0, 'whoosh', 0.5]],
  },
  {
    id: 'genius', set: 'parlour',
    actors: QUIZ_ACTORS(),
    lines: [J('ge1', 'Junior na *genius!* E sabi maths pass *am!*', 'mama')],
    cam: [K(0, MAMA_CAM), K('E', aim(QM, 1.9, -0.1, 1.6, 1.7, 52), 'move')],
    acts: [{ t: 0, id: 'mama', pose: 'akimbo', expr: 'angry' }, { t: 'L0+1.0', id: 'mama', pose: 'present', expr: 'smug' }],
  },
  {
    id: 'count-money', set: 'parlour',
    actors: QUIZ_ACTORS({ junior: { opts: { expr: 'worried' } } }),
    lines: [J('cm1', 'Genius? Me? I no sabi maths o. I sabi *count money.*')],
    cam: [K(0, JUNIOR_CLOSE(0, 2.0)), K('E', JUNIOR_CLOSE(0, 1.6), 'move')],
    overlays: [{ t0: 0.2, t1: 'E', type: 'fx', text: '💦', x: 0.72, y: 0.3, size: 1.0 }],
  },
  {
    id: 'round-1', set: 'parlour', post: 0.5,
    actors: QUIZ_ACTORS({ wesley: { opts: { expr: 'chill' } }, junior: { opts: { expr: 'worried' } } }),
    lines: [
      J('r1a', 'Round one. Seven plus *eight.*'),
      J('r1b', '*Fifteen.*', 'wesley', { pause: 0.8 }),
      J('r1c', 'Seventy-*eight!*', 'junior', { pause: 0.2 }),
    ],
    cam: [K(0, AUNTY_CAM), K('L1-0.1', KIDS_CAM, 'cut'), K('E', KIDS_PUSH, 'move')],
    acts: [{ t: 'L0e', id: 'wesley', pose: 'think', expr: 'sleep' }, { t: 'L1', id: 'wesley', pose: 'idle', expr: 'smug' }, { t: 'L2e', id: 'junior', expr: 'shock' }, { t: 'L2e', id: 'aunty', expr: 'smug' }],
    sfx: [['L2e+0.1', 'buzzer', 0.6], ['L1e', 'ding', 0.5]],
    music: [[0, 'tense']],
    overlays: [{ t0: 0, t1: 'L0e', ...BIG('ROUND 1', '', { size: 1.1, y: 0.18 }) }, { t0: 0, t1: 'L2e+0.1', ...SCORE(0, 0) }, { t0: 'L2e+0.1', t1: 'E', ...SCORE(1, 0) }],
  },
  {
    id: 'round-2', set: 'parlour', post: 0.3,
    actors: QUIZ_ACTORS({ wesley: { opts: { expr: 'chill' } }, junior: { opts: { expr: 'worried' } } }),
    lines: [
      J('r2a', 'Twelve times *twelve.*'),
      J('r2b', 'One hundred and... forty-*four.*', 'wesley', { pause: 0.7 }),
      J('r2c', 'Abeg... wetin be *"times"?*', 'junior', { pause: 0.2 }),
    ],
    cam: [K(0, AUNTY_CAM), K('L1-0.1', WESLEY_CLOSE, 'cut'), K('L2', JUNIOR_CLOSE(), 'cut')],
    acts: [{ t: 'L0e', id: 'wesley', pose: 'think', expr: 'sleep' }, { t: 'L1', id: 'wesley', pose: 'idle', expr: 'chill' }, { t: 'L2', id: 'junior', pose: 'shrug', expr: 'worried' }],
    sfx: [['L1e', 'ding', 0.5], ['L2e+0.1', 'buzzer', 0.6]],
    overlays: [{ t0: 0, t1: 'L0e', ...BIG('ROUND 2', '', { size: 1.1, y: 0.18 }) }, { t0: 0, t1: 'L2e+0.1', ...SCORE(1, 0) }, { t0: 'L2e+0.1', t1: 'E', ...SCORE(2, 0) }],
  },
  {
    id: 'lagos-mode', set: 'parlour', post: 0.5,
    actors: QUIZ_ACTORS({ junior: { opts: { expr: 'sly' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.06, 0.06], rot: [0.2, 0, 0], scale: 0.75 }] } }),
    lines: [J('l1', '*Enough.* Time to show them who be *real Lagos boy.*', 'junior')],
    cam: [K(0, aim(QJ, 1.7, 0.35, 0.72, 1.0, 55)), K('E', aim(QJ, 1.4, 0.35, 0.78, 1.0, 50), 'move')],
    acts: [{ t: 'L0e', id: 'junior', pose: 'phoneFace', expr: 'smug' }],
    vis: [{ id: 'junior:phone', keys: [[0, false], ['L0e', true]] }],
    sfx: [['L0e', 'whoosh', 0.6], ['L0e+0.15', 'braam', 0.75]],
    music: [[0, 'off'], ['L0e+0.15', 'hype']],
    overlays: [{ t0: 'L0e', t1: 'E', ...BIG('LAGOS MODE: ON', 'green', { size: 1.0 }) }],
  },
  {
    id: 'round-3', set: 'parlour', post: 0.4,
    actors: QUIZ_ACTORS({ wesley: { opts: { expr: 'chill' } }, junior: { opts: { pose: 'phoneFace', expr: 'sly' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.06, 0.06], rot: [0.2, 0, 0], scale: 0.75 }] } }),
    lines: [
      J('r3a', 'Three hundred and forty-five times *twenty-seven.* Wesley still dey *count...*'),
      J('r3b', '*Nine thousand,* three hundred and *fifteen!*', 'junior', { pause: 0.15 }),
    ],
    cam: [K(0, AUNTY_CAM), K('L0e-1.4', WESLEY_CLOSE, 'cut'), K('L1', JUNIOR_CLOSE(), 'cut'), K('L1e+0.1', AUNTY_PUSH, 'cut')],
    acts: [{ t: 'L0e-1.4', id: 'wesley', pose: 'think', expr: 'worried' }, { t: 'L1', id: 'junior', pose: 'armsUp', expr: 'happy' }, { t: 'L1e+0.1', id: 'aunty', expr: 'shock', pose: 'armsUp' }],
    sfx: [['L1e', 'ding', 0.7]],
    overlays: [{ t0: 0, t1: 'L0+1.2', ...BIG('ROUND 3', '', { size: 1.1, y: 0.18 }) }, { t0: 0, t1: 'L1e', ...SCORE(2, 0) }, { t0: 'L1e', t1: 'E', ...SCORE(2, 1) },
      { t0: 'L1', t1: 'L1e', type: 'phone', app: 'Calculator', q: '345 × 27 =', a: '9,315', aAt: 0.35, x: 0.72, y: 0.77 }],
  },
  {
    id: 'final', set: 'parlour', post: 0.2,
    actors: QUIZ_ACTORS({ junior: { opts: { pose: 'phoneFace', expr: 'sly' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.06, 0.06], rot: [0.2, 0, 0], scale: 0.75 }] } }),
    lines: [
      J('f1', 'Last one. Spell *"necessary".*'),
      J('f2', 'I whisper to my *phone...*', null, { pause: 0.3 }),
      J('f3', '*N! E! C! E! S! S! A! R! Y!*', null, { pause: 0.15, fx: 'phonebot' }),
    ],
    cam: [K(0, AUNTY_CAM), K('L1', JUNIOR_CLOSE(-0.1, 1.45), 'cut'), K('L2', KIDS_CAM, 'cut')],
    acts: [{ t: 'L1', id: 'junior', expr: 'sly' }, { t: 'L2', id: 'junior', expr: 'shock', pose: 'armsUp' }],
    sfx: [['L2-1.5', 'riser', 0.55], ['L2e+0.05', 'scratch', 0.8]],
    music: [[0, 'tense'], ['L2e', 'off']],
    shake: [['L2', 'L2+0.3', 0.03]],
    overlays: [{ t0: 0, t1: 'L0e', ...BIG('FINAL ROUND', 'red', { size: 1.0, y: 0.18 }) }, { t0: 'L1', t1: 'L2', type: 'phone', app: 'Voice assistant', q: '"spell necessary"', a: '🔊 MAX VOLUME', aAt: 0.9, x: 0.72, y: 0.77 }, { t0: 'L2', t1: 'E', type: 'fx', text: '📢', x: 0.3, y: 0.42, size: 1.1 }],
  },
  {
    id: 'busted', set: 'parlour', post: 0.6,
    actors: QUIZ_ACTORS({ junior: { opts: { pose: 'armsUp', expr: 'shock' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.06, 0.06], rot: [0.2, 0, 0], scale: 0.75 }] }, wesley: { opts: { expr: 'shock' } }, aunty: { opts: { expr: 'angry' } }, mama: { opts: { expr: 'shock' } } }),
    lines: [
      J('b2', 'Mummy, his *nappy* is talking.', 'wesley', { pause: 0.3 }),
      J('b3', '*Cheating!* This is what happens in *these places!*', 'aunty'),
      J('b4', '*JUNIOR!!!*', 'mama'),
    ],
    cam: [K(0, WESLEY_CLOSE), K('L1', AUNTY_CAM, 'cut'), K('L2', MAMA_CAM, 'cut'), K('L2e+0.15', JUNIOR_CLOSE(0, 1.6), 'cut')],
    acts: [{ t: 'L1', id: 'aunty', pose: 'point' }, { t: 'L2', id: 'mama', pose: 'slipper', expr: 'scream' }, { t: 'L2e+0.15', id: 'junior', pose: 'idle', expr: 'worried' }],
    vis: [{ id: 'mama:slipper', keys: [[0, false], ['L2', true]] }],
    sfx: [['L2', 'hit', 0.7]],
    shake: [['L2', 'L2+0.6', 0.06]],
    overlays: [{ t0: 'L2', t1: 'L2e', type: 'fx', text: '🔥', x: 0.25, y: 0.2, size: 1.2 }, { t0: 'L2e+0.15', t1: 'E', type: 'fx', text: '😬', x: 0.7, y: 0.3, size: 1.0 }],
  },
  // ───────────────────────── THE TWIST
  {
    id: 'rental', set: 'parlour', post: 0.2,
    actors: QUIZ_ACTORS({ aunty: { opts: { pose: 'phoneFace', expr: 'smug' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.08, 0.06], rot: [0.2, 0, 0], scale: 0.9 }] }, junior: { opts: { expr: 'worried' } } }),
    lines: [
      J('rn1', 'Then Aunty phone ring. On *speaker.*', null, { pause: 0.6 }),
      J('rn2', 'Madam! Your *three hours* don finish o! Bring my *G-Wagon* back *NOW!*', null, { fx: 'phone' }),
    ],
    cam: [K(0, AUNTY_CAM), K('L0+0.9', AUNTY_PUSH, 'move'), K('L1e', KIDS_CAM, 'cut')],
    sfx: [[0, 'ring', 0.8], ['L1e+0.05', 'braam', 0.8]],
    music: [[0, 'off']],
    acts: [{ t: 0.8, id: 'aunty', expr: 'smug' }, { t: 'L1+0.7', id: 'aunty', expr: 'shock' }, { t: 'L1e', id: 'junior', expr: 'sly' }, { t: 'L1e', id: 'mama', expr: 'smug', pose: 'akimbo' }, { t: 'L1e', id: 'wesley', expr: 'worried' }],
    overlays: [{ t0: 0, t1: 0.8, type: 'fx', text: '📞', x: 0.55, y: 0.3, size: 1.2 }, { t0: 'L1', t1: 'L1e', type: 'notif', who: 'Emeka Car Hire 🚙', msg: 'On speaker', y: 0.06 }],
  },
  {
    id: 'accent-drop', set: 'parlour', post: 0.3,
    actors: QUIZ_ACTORS({ aunty: { opts: { pose: 'phoneFace', expr: 'worried' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.08, 0.06], rot: [0.2, 0, 0], scale: 0.9 }] }, wesley: { opts: { expr: 'worried' } } }),
    lines: [
      J('ad2', 'Emeka, *I dey come!* Abeg *no shout!*', 'aunty', { pause: 0.35 }),
      J('ad3', 'Mummy, you said the car was *ours.*', 'wesley'),
    ],
    cam: [K(0, AUNTY_PUSH), K('L1', WESLEY_CLOSE, 'cut')],
    sfx: [[0, 'scratch', 0.5]],
    overlays: [{ t0: 'L0', t1: 'L0e', type: 'pill', text: 'British accent: *GONE*', x: 0.5, y: 0.82 }],
  },
  {
    id: 'ending', set: 'parlour', post: 0.8,
    actors: QUIZ_ACTORS({ junior: { opts: { expr: 'smug' } }, papa: { opts: { jersey: true, sit: 0.68, pose: 'sofaArms', expr: 'chill' } } }),
    lines: [
      J('e1', '*Hired G-Wagon...* and na *ME* she dey call cheat?', 'junior'),
      J('e4', '*MAN U!!!*', 'papa', { pause: 0.7 }),
      J('e2', 'Lagos boy *one.* London *zero.*', 'junior'),
      J('e5', '*NA WA!*', 'junior', { pause: 0.4 }),  // the sign-off
    ],
    cam: [K(0, JUNIOR_CLOSE(0.1)), K('L1-0.6', PAPA_POV, 'cut'), K('L2', JUNIOR_CLOSE(0, 1.55), 'cut'), K('L3', JUNIOR_CLOSE(0, 1.55), 'move'), K('L3+0.35', JUNIOR_CLOSE(0, 1.3), 'move')],
    screen: [[0, 'MUN 0 - 4', "89'"], ['L1-0.5', 'MUN 0 - 5', "90'"]],
    acts: [{ t: 'L1', id: 'papa', pose: 'armsUp', expr: 'scream' }, { t: 'L2', id: 'junior', pose: 'akimbo', expr: 'smug' },
      { t: 'L3', id: 'junior', pose: 'shrug', expr: 'shock' }, { t: 'L3e+0.15', id: 'junior', pose: 'akimbo', expr: 'smug' }],
    sfx: [['L1-0.5', 'crowd', 0.6], ['L3', 'hit', 0.6]],
    music: [[0, 'groove']],
    shake: [['L1', 'L1+0.6', 0.05], ['L3', 'L3+0.4', 0.04]],
    overlays: [{ t0: 'L3e', t1: 'E+1', type: 'pill', text: 'FOLLOW FOR *PART 2*', x: 0.5, y: 0.86 }],
  },
];

const ep = { title: 'OGA PIKIN · Ep 1: London People Don Land', fps: 24, w: 1080, h: 1920, gap: 0.22, voices: VOICES, shots };
// one episode, several narrator takes: episodes/ep01_v2_A.cjs etc. pick the voice set
// extra: e.g. { raw: true } to use the clips exactly as generated (no voice effects at all)
ep.withVoiceSet = (dir, extra = {}) => ({ ...ep, voices: { junior: { ...VOICES.junior, clips: dir, ...extra } } });
module.exports = ep;
