// Final artwork: character cards, cast lineup, expression sheet, family shots, environments, 3D models.
// Run:  node render.cjs jobs/art.cjs        (or filter: node render.cjs jobs/art.cjs cards)
const OUT = '../art';

const WARM = { bg: '#efe5d6', floor: '#e3d3bd' };
const GOLDBG = { bg: '#f3e3bb', floor: '#e8d29e' };
const SPIRIT = { bg: '#2a1418', floor: '#3a1a1c', dark: true, exposure: 1.2 };

const CARDS = [
  ['chidi', 'CHIDI "OGA PIKIN"', 'The baby. Talks to camera in pidgin. Thinks he owns the house.', 'POOR FAMILY', 'poor', WARM, { camAz: 0.25, fill: 0.62 }, 'Meat na my *weakness*.'],
  ['papa', 'PAPA CHIDI', 'Bald. Singlet with holes. Chewing stick never leaves his mouth.', 'POOR FAMILY', 'poor', WARM, { camAz: 0.45 }, 'Who off the *gen*?'],
  ['mama', 'MAMA CHIDI', 'Counts the meat in the pot every morning. Her slipper never misses.', 'POOR FAMILY', 'poor', WARM, { camAz: -0.35 }, '*CHIDIEBERE!*'],
  ['tobi', 'BABY TOBI', 'Banana Island baby. Diaper na gold. Bottle na gold.', 'RICH FAMILY', 'rich', GOLDBG, { camAz: -0.25, fill: 0.62 }, 'My nanny get *nanny*.'],
  ['chief', 'CHIEF (DR.) ADEWALE', 'Owns three filling stations and one giant portrait of himself.', 'RICH FAMILY', 'rich', GOLDBG, { camAz: 0.3 }, 'Do you know *who I am*?'],
  ['madam', 'MADAM TINUKE', 'Her gele is taller than her husband\'s blood pressure.', 'RICH FAMILY', 'rich', GOLDBG, { camAz: -0.3 }, 'Driver! Bring the *other* car.'],
  ['babaJuju', 'BABA JUJU', 'Native doctor of the red shrine. Accepts cash, white fowl... and sweet.', 'SPIRIT WORLD', 'spirit', SPIRIT, { camAz: 0.15, expr: 'evil' }, 'Wetin you *carry come*?'],
  ['witch', 'MAMA JAZZ', 'Village witch. Red eyes. Her owl dey report everything.', 'SPIRIT WORLD', 'spirit', SPIRIT, { camAz: -0.2 }, 'I dey *watch* you.'],
];

const cards = CARDS.map(([who, name, bio, fam, kind, bg, extra, line], i) => ({
  shot: 'portrait', w: 1080, h: 1350, out: `${OUT}/characters/${String(i + 1).padStart(2, '0')}_${who}.png`,
  params: { who, ...bg, fill: 0.64, lookY: 0.47, ...extra, overlay: [
    { type: 'title', text: name, sub: bio, size: 0.55, light: kind === 'spirit' },
    { type: 'badge', text: fam, kind, x: 0.5, y: 0.845, size: 0.26 },
    { type: 'cap', text: line, y: 0.93, size: 0.52 },
  ] },
}));

const lineup = {
  shot: 'lineup', w: 2400, h: 1200, out: `${OUT}/characters/00_cast_lineup.png`,
  params: {
    order: ['witch', 'papa', 'mama', 'chidi', 'tobi', 'madam', 'chief', 'babaJuju'], spacing: 1.3, turn: true,
    camPos: [0, 1.55, 11], look: [0, 0.95, 0], fov: 30, tagSize: 0.125,
    title: 'OGA PIKIN — THE CAST', subtitle: 'Low-poly Naija sitcom • poor family • rich family • spirit world', titleSize: 0.34,
    labels: {
      witch: ['MAMA JAZZ', 'village witch', 'SPIRIT', 'spirit'], papa: ['PAPA CHIDI', 'bald, belly, singlet', 'POOR', 'poor'],
      mama: ['MAMA CHIDI', 'wrapper + slipper', 'POOR', 'poor'], chidi: ['CHIDI', '"Oga Pikin"', 'POOR', 'poor'],
      tobi: ['BABY TOBI', 'gold nappy', 'RICH', 'rich'], madam: ['MADAM TINUKE', 'gele + coral', 'RICH', 'rich'],
      chief: ['CHIEF ADEWALE', 'agbada + fila', 'RICH', 'rich'], babaJuju: ['BABA JUJU', 'native doctor', 'SPIRIT', 'spirit'],
    },
  },
};

const expressions = {
  shot: 'expressions', w: 1800, h: 1200, out: `${OUT}/characters/10_chidi_expressions.png`,
  params: { who: 'chidi', title: 'CHIDI — EXPRESSION SHEET', subtitle: 'Swap faces per caption line. Eyes are flat black slabs, brows do the acting.',
    exprs: ['chill', 'shock', 'angry', 'cry', 'happy', 'sly', 'worried', 'scream'],
    notes: { chill: 'default / talking', shock: '"Wahala!"', angry: 'plan mode', cry: 'busted', happy: 'eating', sly: 'scheming', worried: 'timer low', scream: 'mama dey come' },
    cam: [0, 1.3, 7.4], look: [0, 1.05, 0] },
};

const family = [
  { shot: 'set', w: 1920, h: 1080, out: `${OUT}/characters/11_poor_family.png`, params: {
    set: 'poorHouse', cam: [0.3, 1.6, 3.5], look: [0.0, 1.15, -0.6], fov: 54,
    actors: [
      { who: 'papa', at: [-1.0, 0, -0.2], rot: 0.35, expr: 'chill' },
      { who: 'chidi', at: [0.15, 0, 1.0], rot: 0.05, expr: 'sly', pose: 'fists' },
      { who: 'mama', at: [1.25, 0, -0.3], rot: -0.4 },
    ],
    overlay: [{ type: 'big', text: 'THE POOR FAMILY', y: 0.08, size: 0.42 }],
  } },
  { shot: 'set', w: 1920, h: 1080, out: `${OUT}/characters/12_rich_family.png`, params: {
    set: 'mansion', cam: [0, 1.6, 2.6], look: [0, 1.25, -2.2], fov: 55,
    actors: [
      { who: 'chief', at: 'sofaL', off: [-0.3, 0, 0.6], rot: 0.25 },
      { who: 'tobi', at: [0, 0, -1.2], rot: 0 },
      { who: 'madam', at: 'sofaR', off: [0.3, 0, 0.6], rot: -0.25 },
    ],
    overlay: [{ type: 'big', text: 'THE RICH FAMILY', y: 0.08, size: 0.42 }],
  } },
  { shot: 'set', w: 1920, h: 1080, out: `${OUT}/characters/13_spirit_world.png`, params: {
    set: 'cave', cam: [0.2, 1.5, 3.6], look: [0, 1.25, -2.2], fov: 52,
    actors: [
      { who: 'babaJuju', at: 'shrine', off: [0.5, 0, 0.3], rot: -0.2, expr: 'evil' },
      { who: 'witch', at: 'left', off: [-0.3, 0, 0.2], rot: 0.45 },
    ],
    overlay: [{ type: 'big', text: 'THE SPIRIT WORLD', y: 0.08, size: 0.42, color: 'red' }],
  } },
];

const envs = [
  { shot: 'set', w: 1920, h: 1080, out: `${OUT}/environments/01_poor_parlour.png`, params: { set: 'poorHouse', cam: [1.6, 1.7, 2.4], look: [-0.4, 1.0, -1.2], fov: 62 } },
  { shot: 'set', w: 1920, h: 1080, out: `${OUT}/environments/02_poor_kitchen_corner.png`, params: { set: 'poorHouse', cam: [0.9, 1.35, 0.9], look: [2.3, 0.45, -1.5], fov: 50 } },
  { shot: 'set', w: 1920, h: 1080, out: `${OUT}/environments/03_mansion_parlour.png`, params: { set: 'mansion', cam: [-2.2, 1.9, 3.6], look: [0.6, 1.5, -2.2], fov: 62 } },
  { shot: 'set', w: 1920, h: 1080, out: `${OUT}/environments/04_juju_cave.png`, params: { set: 'cave', cam: [0.8, 1.5, 3.6], look: [0, 1.0, -2.4], fov: 60 } },
  { shot: 'set', w: 1920, h: 1080, out: `${OUT}/environments/05_lagos_street.png`, params: { set: 'street', cam: [-3.5, 2.2, 7], look: [0.5, 1.2, -6], fov: 55 } },
];

const glb = ['chidi', 'papa', 'mama', 'tobi', 'chief', 'madam', 'babaJuju', 'witch'].map(w => ({ glb: w, out: `${OUT}/models/${w}.glb` }));

module.exports = [lineup, ...cards, expressions, ...family, ...envs, ...glb];
