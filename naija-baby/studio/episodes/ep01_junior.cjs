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

// voices: free neural voices by default; set FISH_API_KEY and fish model ids to use Fish Audio instead
// Kids: Chatterbox cloning an energetic kid prompt (audio/prompts), best of N takes, scored for
// clarity / pitch swing / pace (audio/kidvoice.py); very short shouts use the performer instead.
// Grown-ups: Microsoft neural voices re-voiced by the performer (audio/perform.py) for more life.
const VOICES = {
  junior: { voice: 'en-NG-AbeoNeural', rate: '+15%', pitch: '+0Hz', volume: '+40%', fx: 'kid', speed: 1.07,
    kid: { prompt: 'junior.wav', ex: 0.75, cfg: 0.4, temp: 0.8, takes: 3, target_hz: 280, squeeze_ms: 120, tempo: 1.1, minWords: 4, fallback: 'kid' } },
  papa: { voice: 'en-NG-AbeoNeural', rate: '+8%', pitch: '-18Hz', volume: '+20%', fx: 'deep', perform: 'lively' },
  mama: { voice: 'en-NG-EzinneNeural', rate: '+27%', pitch: '+0Hz', volume: '+20%', perform: 'lively' },
  aunty: { voice: 'en-GB-HollieNeural', rate: '+20%', pitch: '+2Hz', perform: 'lively' },
  auntyNaija: { voice: 'en-NG-EzinneNeural', rate: '+26%', pitch: '-6Hz', volume: '+20%', perform: 'lively' },
  wesley: { voice: 'en-GB-OliverNeural', rate: '+4%', pitch: '+0Hz', fx: 'posh',
    kid: { prompt: 'wesley.wav', ex: 0.55, cfg: 0.5, temp: 0.8, takes: 2, target_hz: 265, squeeze_ms: 0, tempo: 1.0, pace_ref: 1.0, minWords: 3, fallback: 'poshkid' } },
  tv: { voice: 'en-IE-ConnorNeural', rate: '+30%', pitch: '+4Hz', fx: 'tv' },
  emeka: { voice: 'en-NG-AbeoNeural', rate: '+30%', pitch: '+12Hz', volume: '+30%', fx: 'phone' },
  phoneBot: { voice: 'en-US-AriaNeural', rate: '+20%', pitch: '-2Hz', fx: 'robot' },
};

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
      { who: 'junior', text: '*NAWA O!*', kid: { say: 'Ehn! Nawa o!', pick: 0, from_word: 1 } },
      { who: 'junior', text: 'Una see this *life?* I be *Junior,* Lagos boy, no *dulling!*', kid: { say: 'Oona see this life? I be Junior, Lagos boy, no dulling!', takes: 4 } },
      { who: 'junior', text: 'Make I tell una how my *London cousin* visit *take end.*' },
    ],
    cam: [K(0, aim(J0, 2.6, 0.12, 1.05, 0.95, 56)), K('L0e', aim(J0, 2.15, 0.1, 1.0, 0.95, 54), 'move'), K('E', aim(J0, 1.8, 0.08, 0.98, 0.98, 52), 'move')],
    shake: [['L0', 'L0+0.5', 0.04]],
    music: [[0, 'groove']],
    sfx: [['L0', 'boom', 0.45]],
    acts: [
      { t: 0, id: 'junior', pose: 'armsUp' }, { t: 'L0e', id: 'junior', pose: 'akimbo', expr: 'chill' },
      { t: 'L1+1.2', id: 'junior', pose: 'point' }, { t: 'L2', id: 'junior', pose: 'idle', expr: 'smug' },
    ],
    overlays: [{ t0: 'L0', t1: 'L0e', ...BIG('NAWA O!', 'green', { y: 0.15 }) }],
  },
  // ───────────────────────── PAPA & THE FOOTBALL
  {
    id: 'match', set: 'parlour',
    actors: [PAPA_SOFA, MAMA_COOK],
    lines: [{ who: 'tv', text: 'Manchester United concede *again!* *Four-nil!*' }],
    cam: [[0, [-1.3, 1.75, 0.1], [-1.36, 0.95, -1.73], 60], ['L0+0.55', [-1.33, 1.7, -0.1], [-1.36, 0.92, -1.73], 54, 'move'], ['L0+0.6', [-1.3, 1.5, -1.6], [-1.3, 1.45, 0.45], 58, 'cut']],
    sfx: [[0, 'crowd', 0.7]],
    screen: [[0, 'MUN 0 - 3', "86'"], ['L0+0.6', 'MUN 0 - 4', "87'"]],
    acts: [{ t: 'L0+0.6', id: 'papa', pose: 'armsUp', expr: 'shock' }],
  },
  {
    id: 'papa-rage', set: 'parlour',
    actors: [{ ...PAPA_SOFA, opts: { ...PAPA_SOFA.opts, expr: 'scream' } }],
    lines: [
      { who: 'papa', text: '*MAN U!* Una wan give me *hypertension?!*' },
      { who: 'junior', vo: true, text: 'Twenty years of *Man U.* Pain!' },
      { who: 'papa', text: 'Even me with this *belle,* I fit score *that goal!*' },
    ],
    cam: [K(0, PAPA_POV), ['L1', [-1.3, 1.5, -1.45], [-1.3, 1.45, 0.45], 56, 'move'], ['E', [-1.3, 1.55, -1.25], [-1.3, 1.5, 0.45], 52, 'move']],
    shake: [['L0', 'L0+0.6', 0.05]],
    acts: [
      { t: 0, id: 'papa', pose: 'armsUp' }, { t: 'L1', id: 'papa', pose: 'sofaArms', expr: 'cry' },
      { t: 'L2', id: 'papa', pose: 'belly', expr: 'angry' },
    ],
    screen: [[0, 'MUN 0 - 4', "87'"]],
    overlays: [{ t0: 'L1', t1: 'L1e', type: 'fx', text: '😩', x: 0.75, y: 0.3, size: 1.1 }],
  },
  // ───────────────────────── THE PHONE CALL
  {
    id: 'call', set: 'parlour',
    actors: [{ ...MAMA_COOK, opts: { pose: 'phoneEar', expr: 'happy' }, rot: -0.55, hold: [{ prop: 'phone', side: 'R', pos: [0.02, -0.08, 0.06], rot: [0.2, 1.4, 1.2], scale: 0.9 }] }, PAPA_SOFA],
    lines: [
      { who: 'mama', text: 'Hello? Sister *Bisi!* How *body?*', pause: 0.6 },
      { who: 'mama', text: '*Today?* With *Wesley?* No wahala o!' },
      { who: 'mama', text: 'God *why?!*', pause: 0.25 },
    ],
    cam: [K(0, aim([1.55, 0, -0.75], 2.5, -0.55, 1.5, 1.45, 56)), K('L1e', aim([1.55, 0, -0.75], 2.1, -0.55, 1.55, 1.55, 54), 'move'), K('L2', aim([1.55, 0, -0.75], 1.5, -0.3, 1.65, 1.72, 48), 'cut')],
    sfx: [[0, 'ring', 0.8], ['L2-0.12', 'scratch', 0.5]],
    music: [['L2-0.1', 'off']],
    acts: [
      { t: 0, id: 'mama', pose: 'stir', expr: 'chill', rot: 2.21 }, { t: 0.55, id: 'mama', pose: 'phoneEar', expr: 'happy', rot: -0.55 },
      { t: 'L1e+0.1', id: 'mama', pose: 'idle', expr: 'angry' },
    ],
    vis: [{ id: 'mama:phone', keys: [[0, false], [0.55, true], ['L1e+0.1', false]] }],
    shake: [['L2', 'L2+0.4', 0.05]],
    overlays: [{ t0: 0, t1: 0.9, type: 'fx', text: '📞', x: 0.5, y: 0.25, size: 1.3 }, { t0: 'L2', t1: 'E', type: 'fx', text: '💢', x: 0.7, y: 0.22, size: 1.1 }],
  },
  {
    id: 'clean-up', set: 'parlour',
    actors: [{ id: 'mama', who: 'mama', opts: { pose: 'point', expr: 'angry' }, at: [0.9, 0, 0.0], rot: -1.2 }, PAPA_SOFA],
    lines: [
      { who: 'mama', text: 'Two years for *London,* now she dey form *British!*' },
      { who: 'mama', text: 'Clean this house, *NOW!*' },
    ],
    cam: [K(0, aim([0.9, 0, 0], 2.4, -0.65, 1.5, 1.5, 56)), K('E', aim([0.9, 0, 0], 1.9, -0.65, 1.55, 1.6, 52), 'move')],
    acts: [{ t: 'L0', id: 'mama', pose: 'akimbo', expr: 'smug' }, { t: 'L1', id: 'mama', pose: 'point', expr: 'scream' }],
    music: [[0, 'tense', 0.8]],
    shake: [['L1', 'L1+0.5', 0.05]],
  },
  {
    id: 'match-not-finish', set: 'parlour',
    actors: [PAPA_SOFA, { id: 'mama', who: 'mama', opts: { pose: 'akimbo', expr: 'angry' }, at: [0.3, 0, -0.3], rot: -1.13 }],
    lines: [
      { who: 'papa', text: 'Woman, the match *never finish!*' },
      { who: 'mama', text: 'Your Man U don *finish* since. *Stand up!*' },
    ],
    cam: [K(0, PAPA_POV), K('L1', aim([0.3, 0, -0.3], 2.3, -0.43, 1.5, 1.5, 56), 'cut')],
    acts: [{ t: 0, id: 'papa', pose: 'present', expr: 'worried' }, { t: 'L1', id: 'mama', pose: 'slipper' }, { t: 'L1', id: 'papa', expr: 'shock', pose: 'sofaArms' }],
    vis: [{ id: 'mama:slipper', keys: [[0, false], ['L1', true]] }],
  },
  // ───────────────────────── CLEAN-UP MONTAGE
  {
    id: 'montage-1', set: 'parlour', post: 0.1,
    actors: [{ id: 'junior', who: 'junior', opts: { pose: 'push', expr: 'angry' }, at: [2.0, 0, -1.75], rot: -1.75 }],
    props: [{ id: 'jc', type: 'jerrycan', at: [1.5, 0, -1.85], rot: 0.3 }],
    hideSet: ['jerrycan'],
    lines: [{ who: 'junior', vo: true, text: 'Operation *Five-Star Hotel!*' }],
    music: [[0, 'hype']],
    sfx: [[0, 'whoosh', 0.5]],
    cam: [[0, [-0.6, 1.0, -0.2], [1.3, 0.62, -1.65], 56], ['E', [-0.8, 1.0, -0.35], [0.6, 0.62, -1.5], 56, 'move']],
    tracks: { junior: { pos: [[0, [2.0, 0, -1.75]], ['E', [0.75, 0, -1.4]]] }, jc: { pos: [[0, [1.5, 0, -1.85]], ['E', [0.25, 0, -1.5]]] } },
    overlays: [{ t0: 0, t1: 'E', ...TIMER('4:59') }],
  },
  {
    id: 'montage-2', set: 'parlour', post: 0.15,
    actors: [{ id: 'papa', who: 'papa', opts: { jersey: true, pose: 'present', expr: 'chill' }, at: [-1.7, 0, -0.9], rot: -2.35 }],
    lines: [{ who: 'papa', text: 'Generator? Na *side table* now.', pause: 0.5 }],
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
    lines: [{ who: 'junior', vo: true, text: 'Then we hear am...' }, { who: 'junior', vo: true, text: '*G-WAGON!*', say: 'G Wagon!', pause: 0.5, kid: { say: 'Ehn! G Wagon!', pick: 0, from_word: 1 } }],
    cam: [[0, [-3.2, 0.7, 7.4], [8, 1.0, 5.0], 42], ['L1', [-3.4, 0.85, 7.6], [2.6, 1.1, 5.0], 48, 'move']],
    tracks: { gw: { pos: [[0, [16, 0, 5.0]], ['L1', [2.6, 0, 5.0]]] } },
    sfx: [[0, 'horn', 0.9], [0.3, 'engine', 0.6], ['L1', 'boom', 0.7]],
    music: [[0, 'off'], ['L1', 'flex']],
    shake: [['L1', 'L1+0.5', 0.05]],
    overlays: [{ t0: 'L1', t1: 'E', ...BIG('G-WAGON', '', { y: 0.22 }) }],
  },
  {
    id: 'corolla', set: 'compound',
    actors: [{ id: 'papa', who: 'papa', opts: { jersey: true, pose: 'wipe', expr: 'chill' }, at: [-4.6, 0, 2.7], rot: PI, hold: [{ prop: 'rag', side: 'R', pos: [0, -0.05, 0.08] }] }],
    lines: [
      { who: 'junior', vo: true, text: 'Our own na grey *Corolla,* two thousand and *four.*', kid: { accept: true } },
      { who: 'junior', vo: true, text: 'E dey start when e *feel like.*', kid: { pick: 1 } },
      { who: 'papa', text: '*Ah-ah!*', pause: 0.55 },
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
      { who: 'aunty', text: 'Hello *darlings!* Oh my goodness, it\'s so... *cosy.*', pause: 0.4 },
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
    lines: [{ who: 'junior', text: '*Cosy.* Na so rich people dey talk *"small".*', kid: { accept: true } }],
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
      { who: 'wesley', text: 'Mummy, it\'s so *hot!* No *air con?*' },
      { who: 'junior', text: 'Air con dey. Na *the window.*', kid: { pick: 1 } },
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
    lines: [{ who: 'aunty', text: 'Wesley\'s in the *gifted programme.* Brilliant at *maths.*' }],
    cam: [K(0, AUNTY_CAM), K('E', AUNTY_PUSH, 'move')],
    sfx: [[0, 'whoosh', 0.5]],
  },
  {
    id: 'genius', set: 'parlour',
    actors: QUIZ_ACTORS(),
    lines: [{ who: 'mama', text: 'Junior na *genius!* E sabi maths pass *am!*' }],
    cam: [K(0, MAMA_CAM), K('E', aim(QM, 1.9, -0.1, 1.6, 1.7, 52), 'move')],
    acts: [{ t: 0, id: 'mama', pose: 'akimbo', expr: 'angry' }, { t: 'L0+1.0', id: 'mama', pose: 'present', expr: 'smug' }],
  },
  {
    id: 'count-money', set: 'parlour',
    actors: QUIZ_ACTORS({ junior: { opts: { expr: 'worried' } } }),
    lines: [{ who: 'junior', vo: true, text: 'I no sabi maths. I sabi *count money.*' }],
    cam: [K(0, JUNIOR_CLOSE(0, 2.0)), K('E', JUNIOR_CLOSE(0, 1.6), 'move')],
    overlays: [{ t0: 0.2, t1: 'E', type: 'fx', text: '💦', x: 0.72, y: 0.3, size: 1.0 }],
  },
  {
    id: 'round-1', set: 'parlour', post: 0.5,
    actors: QUIZ_ACTORS({ wesley: { opts: { expr: 'chill' } }, junior: { opts: { expr: 'worried' } } }),
    lines: [
      { who: 'aunty', text: '*Prove it.* Seven plus *eight?*' },
      { who: 'wesley', text: '*Fifteen.*', pause: 0.8 },
      { who: 'junior', text: 'Seventy-*eight!*', pause: 0.2 },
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
      { who: 'aunty', text: 'Twelve times *twelve?*' },
      { who: 'wesley', text: 'One hundred and... forty-*four.*', pause: 0.7 },
      { who: 'junior', text: 'Abeg, wetin be *"times"?*', pause: 0.2, kid: { accept: true } },
    ],
    cam: [K(0, AUNTY_CAM), K('L1-0.1', WESLEY_CLOSE, 'cut'), K('L2', JUNIOR_CLOSE(), 'cut')],
    acts: [{ t: 'L0e', id: 'wesley', pose: 'think', expr: 'sleep' }, { t: 'L1', id: 'wesley', pose: 'idle', expr: 'chill' }, { t: 'L2', id: 'junior', pose: 'shrug', expr: 'worried' }],
    sfx: [['L1e', 'ding', 0.5], ['L2e+0.1', 'buzzer', 0.6]],
    overlays: [{ t0: 0, t1: 'L0e', ...BIG('ROUND 2', '', { size: 1.1, y: 0.18 }) }, { t0: 0, t1: 'L2e+0.1', ...SCORE(1, 0) }, { t0: 'L2e+0.1', t1: 'E', ...SCORE(2, 0) }],
  },
  {
    id: 'lagos-mode', set: 'parlour', post: 0.5,
    actors: QUIZ_ACTORS({ junior: { opts: { expr: 'sly' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.06, 0.06], rot: [0.2, 0, 0], scale: 0.75 }] } }),
    lines: [{ who: 'junior', text: '*Enough!* Time to show them who be *real Lagos boy.*' }],
    cam: [K(0, aim(QJ, 1.7, 0.35, 0.72, 1.0, 55)), K('E', aim(QJ, 1.4, 0.35, 0.78, 1.0, 50), 'move')],
    acts: [{ t: 'L0e', id: 'junior', pose: 'phoneFace', expr: 'smug' }],
    vis: [{ id: 'junior:phone', keys: [[0, false], ['L0e', true]] }],
    sfx: [['L0e', 'whoosh', 0.6], ['L0e+0.15', 'boom', 0.6]],
    music: [[0, 'off'], ['L0e+0.15', 'hype']],
    overlays: [{ t0: 'L0e', t1: 'E', ...BIG('LAGOS MODE: ON', 'green', { size: 1.0 }) }],
  },
  {
    id: 'round-3', set: 'parlour', post: 0.4,
    actors: QUIZ_ACTORS({ wesley: { opts: { expr: 'chill' } }, junior: { opts: { pose: 'phoneFace', expr: 'sly' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.06, 0.06], rot: [0.2, 0, 0], scale: 0.75 }] } }),
    lines: [
      { who: 'aunty', text: 'Three hundred and forty-five times *twenty-seven?*' },
      { who: 'wesley', text: 'Three hundred and... *ummm...*', pause: 0.2 },
      { who: 'junior', text: '*Nine thousand* three hundred and *fifteen!*' },
    ],
    cam: [K(0, AUNTY_CAM), K('L1-0.1', WESLEY_CLOSE, 'cut'), K('L2', JUNIOR_CLOSE(), 'cut'), K('L2e+0.1', AUNTY_PUSH, 'cut')],
    acts: [{ t: 'L1', id: 'wesley', pose: 'think', expr: 'worried' }, { t: 'L2', id: 'junior', pose: 'armsUp', expr: 'happy' }, { t: 'L2e+0.1', id: 'aunty', expr: 'shock', pose: 'armsUp' }],
    sfx: [['L2e', 'ding', 0.7]],
    overlays: [{ t0: 0, t1: 'L0e', ...BIG('ROUND 3', '', { size: 1.1, y: 0.18 }) }, { t0: 0, t1: 'L2e', ...SCORE(2, 0) }, { t0: 'L2e', t1: 'E', ...SCORE(2, 1) },
      { t0: 'L2', t1: 'L2e', type: 'phone', app: 'Calculator', q: '345 × 27 =', a: '9,315', aAt: 0.35, x: 0.72, y: 0.77 }],
  },
  {
    id: 'round-4', set: 'parlour', post: 0.4,
    actors: QUIZ_ACTORS({ wesley: { opts: { expr: 'worried' } }, junior: { opts: { pose: 'phoneFace', expr: 'sly' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.06, 0.06], rot: [0.2, 0, 0], scale: 0.75 }] }, mama: { opts: { pose: 'idle', expr: 'happy' } } }),
    lines: [
      { who: 'aunty', text: 'Capital of *Australia?*' },
      { who: 'wesley', text: '*Sydney?*', pause: 0.3 },
      { who: 'junior', text: '*Canberra!* You no dey *read?*', kid: { accept: true } },
    ],
    cam: [K(0, AUNTY_CAM), K('L1-0.1', KIDS_CAM, 'cut'), K('L2', JUNIOR_CLOSE(0.1), 'cut'), K('L2e', MAMA_CAM, 'cut')],
    acts: [{ t: 'L2', id: 'junior', pose: 'point', expr: 'smug' }, { t: 'L2e', id: 'mama', pose: 'armsUp', expr: 'happy' }],
    wiggle: [{ id: 'mama', arm: 'both', t0: 'L2e', t1: 'E', amp: [0, 0, 0.4], freq: 3 }],
    bounce: [{ id: 'mama', t0: 'L2e', t1: 'E', amp: 0.08, freq: 3 }],
    sfx: [['L1e', 'buzzer', 0.5], ['L2e-0.4', 'ding', 0.7]],
    overlays: [{ t0: 0, t1: 'L0e', ...BIG('ROUND 4', '', { size: 1.1, y: 0.18 }) }, { t0: 0, t1: 'L2e-0.4', ...SCORE(2, 1) }, { t0: 'L2e-0.4', t1: 'E', ...SCORE(2, 2) },
      { t0: 'L2', t1: 'L2e', type: 'phone', app: 'Google', q: 'capital of australia', a: 'Canberra', aAt: 0.25, x: 0.72, y: 0.77 }],
  },
  {
    id: 'final', set: 'parlour', post: 0.2,
    actors: QUIZ_ACTORS({ junior: { opts: { pose: 'phoneFace', expr: 'sly' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.06, 0.06], rot: [0.2, 0, 0], scale: 0.75 }] } }),
    lines: [
      { who: 'aunty', text: 'Last one: spell *"necessary".*' },
      { who: 'junior', text: '(Spell *necessary...*)', whisper: true, pause: 0.3 },
      { who: 'phoneBot', text: '*N, E, C, E, S, S, A, R, Y.*', pause: 0.15 },
    ],
    cam: [K(0, AUNTY_CAM), K('L1', JUNIOR_CLOSE(-0.1, 1.45), 'cut'), K('L2', KIDS_CAM, 'cut')],
    acts: [{ t: 'L1', id: 'junior', expr: 'sly' }, { t: 'L2', id: 'junior', expr: 'shock', pose: 'armsUp' }],
    sfx: [['L2e+0.05', 'scratch', 0.8]],
    music: [[0, 'tense'], ['L2e', 'off']],
    shake: [['L2', 'L2+0.3', 0.03]],
    overlays: [{ t0: 0, t1: 'L0e', ...BIG('FINAL ROUND', 'red', { size: 1.0, y: 0.18 }) }, { t0: 'L1', t1: 'L2', type: 'phone', app: 'Voice assistant', q: '"spell necessary"', a: '🔊 MAX VOLUME', aAt: 0.9, x: 0.72, y: 0.77 }, { t0: 'L2', t1: 'E', type: 'fx', text: '📢', x: 0.3, y: 0.42, size: 1.1 }],
  },
  {
    id: 'busted', set: 'parlour', post: 0.6,
    actors: QUIZ_ACTORS({ junior: { opts: { pose: 'armsUp', expr: 'shock' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.06, 0.06], rot: [0.2, 0, 0], scale: 0.75 }] }, wesley: { opts: { expr: 'shock' } }, aunty: { opts: { expr: 'angry' } }, mama: { opts: { expr: 'shock' } } }),
    lines: [
      { who: 'wesley', text: 'Mummy, his *nappy* is talking.', pause: 0.3 },
      { who: 'aunty', text: '*Cheating!* This is what happens in *these places!*' },
      { who: 'mama', text: '*JUNIOR!!!*' },
    ],
    cam: [K(0, WESLEY_CLOSE), K('L1', AUNTY_CAM, 'cut'), K('L2', MAMA_CAM, 'cut'), K('L2e+0.15', JUNIOR_CLOSE(0, 1.6), 'cut')],
    acts: [{ t: 'L1', id: 'aunty', pose: 'point' }, { t: 'L2', id: 'mama', pose: 'slipper', expr: 'scream' }, { t: 'L2e+0.15', id: 'junior', pose: 'idle', expr: 'worried' }],
    vis: [{ id: 'mama:slipper', keys: [[0, false], ['L2', true]] }],
    shake: [['L2', 'L2+0.6', 0.06]],
    overlays: [{ t0: 'L2', t1: 'L2e', type: 'fx', text: '🔥', x: 0.25, y: 0.2, size: 1.2 }, { t0: 'L2e+0.15', t1: 'E', type: 'fx', text: '😬', x: 0.7, y: 0.3, size: 1.0 }],
  },
  // ───────────────────────── THE TWIST
  {
    id: 'rental', set: 'parlour', post: 0.2,
    actors: QUIZ_ACTORS({ aunty: { opts: { pose: 'phoneFace', expr: 'smug' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.08, 0.06], rot: [0.2, 0, 0], scale: 0.9 }] }, junior: { opts: { expr: 'worried' } } }),
    lines: [
      { who: 'emeka', text: 'Madam! Your *three hours* don finish o!', pause: 0.6 },
      { who: 'emeka', text: 'Bring my *G-Wagon* back *NOW!*' },
    ],
    cam: [K(0, AUNTY_CAM), K('L0+0.9', AUNTY_PUSH, 'move'), K('L1e', KIDS_CAM, 'cut')],
    sfx: [[0, 'ring', 0.8]],
    music: [[0, 'off']],
    acts: [{ t: 0.8, id: 'aunty', expr: 'smug' }, { t: 'L0+0.7', id: 'aunty', expr: 'shock' }, { t: 'L1e', id: 'junior', expr: 'sly' }, { t: 'L1e', id: 'mama', expr: 'smug', pose: 'akimbo' }, { t: 'L1e', id: 'wesley', expr: 'worried' }],
    overlays: [{ t0: 0, t1: 0.8, type: 'fx', text: '📞', x: 0.55, y: 0.3, size: 1.2 }, { t0: 'L0', t1: 'L1e', type: 'notif', who: 'Emeka Car Hire 🚙', msg: 'On speaker', y: 0.06 }],
  },
  {
    id: 'accent-drop', set: 'parlour', post: 0.3,
    actors: QUIZ_ACTORS({ aunty: { opts: { pose: 'phoneFace', expr: 'worried' }, hold: [{ prop: 'phone', side: 'R', pos: [0, -0.08, 0.06], rot: [0.2, 0, 0], scale: 0.9 }] }, wesley: { opts: { expr: 'worried' } } }),
    lines: [
      { who: 'auntyNaija', actor: 'aunty', text: 'Emeka, *I dey come!* Abeg *no shout!*', pause: 0.35 },
      { who: 'wesley', text: 'Mummy, you said the car was *ours.*' },
    ],
    cam: [K(0, AUNTY_PUSH), K('L1', WESLEY_CLOSE, 'cut')],
    sfx: [[0, 'scratch', 0.5]],
    overlays: [{ t0: 'L0', t1: 'L0e', type: 'pill', text: 'British accent: *GONE*', x: 0.5, y: 0.82 }],
  },
  {
    id: 'ending', set: 'parlour', post: 0.8,
    actors: QUIZ_ACTORS({ junior: { opts: { expr: 'smug' } }, papa: { opts: { jersey: true, sit: 0.68, pose: 'sofaArms', expr: 'chill' } } }),
    lines: [
      { who: 'junior', text: '*Hired G-Wagon,* and na *ME* she dey call cheat?', kid: { pick: 2 } },
      { who: 'tv', text: '*FIVE-nil!*' },
      { who: 'papa', text: '*MAN U!!!*' },
      { who: 'junior', text: 'Lagos boy *one,* London *zero.*' },
    ],
    cam: [K(0, JUNIOR_CLOSE(0.1)), K('L1', PAPA_POV, 'cut'), K('L3', JUNIOR_CLOSE(0, 1.55), 'cut')],
    screen: [[0, 'MUN 0 - 4', "89'"], ['L1', 'MUN 0 - 5', "90'"]],
    acts: [{ t: 'L1', id: 'papa', pose: 'armsUp', expr: 'scream' }, { t: 'L3', id: 'junior', pose: 'akimbo', expr: 'smug' }],
    sfx: [['L1', 'crowd', 0.6]],
    music: [[0, 'groove']],
    shake: [['L2', 'L2+0.6', 0.05]],
    overlays: [{ t0: 'L3e', t1: 'E+1', type: 'pill', text: 'FOLLOW FOR *PART 2*', x: 0.5, y: 0.86 }],
  },
];

module.exports = { title: 'OGA PIKIN · Ep 1: London People Don Land', fps: 24, w: 1080, h: 1920, voices: VOICES, shots };
