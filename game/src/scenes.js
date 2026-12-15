// Scene definitions for Twin Panel Hunt.
// Every scene is a list of painted objects on a 640x480 stage. A difference
// is one object mutated on the right panel: recolored, removed, added, moved,
// resized or restriped. Scenes are hand-placed so differences hide inside a
// busy, coherent picture instead of floating on an empty background.

export const STAGE_W = 640;
export const STAGE_H = 480;

// Small deterministic RNG so a level always deals the same hunt.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const obj = (kind, x, y, s, color, extra = {}) => ({ kind, x, y, s, color, ...extra });

// Each level: backdrop palette, ground line, object cast, and how many
// differences to plant. Later levels plant more, subtler changes.
export const LEVELS = [
  {
    name: 'Harbor Dawn',
    tagline: 'Fishing boats, gulls and one very smug lighthouse.',
    sky: ['#ffd9a0', '#ff9e7d', '#7ec8e3'],
    ground: '#2e7fa8', groundY: 330, groundKind: 'sea',
    diffs: 5, time: 150,
    cast: [
      obj('sun', 540, 78, 34, '#ffdf6b'),
      obj('cloud', 110, 70, 30, '#fff4e0'),
      obj('cloud', 330, 52, 24, '#ffe8d6'),
      obj('cloud', 470, 120, 20, '#fff4e0'),
      obj('lighthouse', 70, 250, 46, '#e63946'),
      obj('house', 170, 292, 34, '#f4a261'),
      obj('house', 250, 300, 28, '#e9c46a'),
      obj('tree', 320, 296, 30, '#2a9d8f'),
      obj('boat', 180, 392, 40, '#e63946'),
      obj('boat', 420, 420, 48, '#457b9d'),
      obj('boat', 540, 378, 30, '#f4a261'),
      obj('bird', 220, 110, 14, '#264653'),
      obj('bird', 280, 140, 11, '#264653'),
      obj('bird', 400, 90, 13, '#264653'),
      obj('buoy', 320, 448, 16, '#e63946'),
      obj('buoy', 90, 430, 13, '#e9c46a'),
      obj('flag', 70, 176, 16, '#e9c46a'),
      obj('flower', 140, 330, 10, '#ef476f'),
      obj('lamp', 360, 300, 26, '#264653'),
      obj('star', 60, 60, 10, '#ffffff'),
    ],
  },
  {
    name: 'Market Day',
    tagline: 'Stalls, bunting and a suspicious number of oranges.',
    sky: ['#aee7ff', '#e8fbff', '#fff3d6'],
    ground: '#d9a05b', groundY: 360, groundKind: 'plaza',
    diffs: 6, time: 150,
    cast: [
      obj('sun', 76, 70, 30, '#ffd60a'),
      obj('cloud', 300, 60, 26, '#ffffff'),
      obj('cloud', 520, 84, 22, '#ffffff'),
      obj('house', 90, 250, 52, '#ef476f'),
      obj('house', 540, 244, 56, '#118ab2'),
      obj('house', 320, 230, 44, '#ffd166'),
      obj('stall', 170, 330, 44, '#e63946'),
      obj('stall', 330, 338, 48, '#2a9d8f'),
      obj('stall', 490, 330, 44, '#f4a261'),
      obj('tree', 250, 300, 34, '#40916c'),
      obj('tree', 430, 296, 30, '#2d6a4f'),
      obj('lamp', 120, 330, 30, '#343a40'),
      obj('lamp', 580, 330, 30, '#343a40'),
      obj('balloon', 230, 150, 20, '#ef476f'),
      obj('balloon', 410, 130, 17, '#118ab2'),
      obj('bird', 470, 170, 12, '#343a40'),
      obj('flower', 60, 430, 12, '#ef476f'),
      obj('flower', 600, 436, 12, '#ffd166'),
      obj('cat', 270, 428, 20, '#6c757d'),
      obj('flag', 320, 160, 18, '#e63946'),
    ],
  },
  {
    name: 'Forest Camp',
    tagline: 'Pines, tents and a campfire that never quite goes out.',
    sky: ['#cdeac0', '#eaf7dc', '#fff8e1'],
    ground: '#5a9367', groundY: 350, groundKind: 'meadow',
    diffs: 7, time: 160,
    cast: [
      obj('sun', 560, 66, 28, '#ffe66d'),
      obj('cloud', 160, 58, 24, '#ffffff'),
      obj('mountain', 120, 210, 90, '#7f9c96'),
      obj('mountain', 500, 200, 105, '#6b9080'),
      obj('pine', 60, 300, 52, '#1b4332'),
      obj('pine', 150, 320, 44, '#2d6a4f'),
      obj('pine', 560, 310, 50, '#1b4332'),
      obj('pine', 470, 330, 38, '#40916c'),
      obj('pine', 250, 300, 36, '#2d6a4f'),
      obj('tent', 210, 392, 46, '#e76f51'),
      obj('tent', 440, 398, 40, '#e9c46a'),
      obj('fire', 330, 420, 26, '#f4845f'),
      obj('log', 280, 448, 30, '#8d6e63'),
      obj('log', 400, 450, 26, '#795548'),
      obj('mushroom', 110, 440, 16, '#e63946'),
      obj('mushroom', 530, 448, 13, '#e63946'),
      obj('owl', 150, 258, 16, '#8d6e63'),
      obj('bird', 360, 110, 12, '#1b4332'),
      obj('flower', 70, 420, 11, '#ffd166'),
      obj('flower', 590, 420, 11, '#ef476f'),
      obj('star', 320, 60, 9, '#ffffff'),
    ],
  },
  {
    name: 'Night Fair',
    tagline: 'A ferris wheel, string lights and midnight snacks.',
    sky: ['#1d3557', '#2b2d5c', '#4a3a75'],
    ground: '#2f2a4a', groundY: 380, groundKind: 'plaza',
    diffs: 8, time: 170,
    cast: [
      obj('moon', 566, 70, 30, '#ffeeb0'),
      obj('star', 80, 60, 11, '#ffffff'),
      obj('star', 200, 96, 9, '#ffeeb0'),
      obj('star', 340, 52, 10, '#ffffff'),
      obj('star', 450, 110, 8, '#ffffff'),
      obj('ferris', 320, 230, 120, '#ef476f'),
      obj('stall', 110, 360, 42, '#ffd166'),
      obj('stall', 530, 360, 42, '#06d6a0'),
      obj('lamp', 200, 350, 30, '#ffeeb0'),
      obj('lamp', 440, 350, 30, '#ffeeb0'),
      obj('balloon', 150, 200, 18, '#ef476f'),
      obj('balloon', 500, 190, 16, '#ffd166'),
      obj('tree', 60, 330, 36, '#14532d'),
      obj('tree', 590, 330, 36, '#14532d'),
      obj('cat', 270, 442, 19, '#adb5bd'),
      obj('flag', 320, 92, 16, '#06d6a0'),
      obj('flower', 90, 446, 11, '#ef476f'),
      obj('flower', 560, 446, 11, '#ffd166'),
      obj('cloud', 140, 120, 22, '#3a3f6e'),
      obj('owl', 590, 282, 15, '#8d6e63'),
    ],
  },
  {
    name: 'Desert Oasis',
    tagline: 'Palms, dunes and a camel with strong opinions.',
    sky: ['#ffe5b4', '#ffd29d', '#aee7ff'],
    ground: '#edc07a', groundY: 340, groundKind: 'dunes',
    diffs: 9, time: 180,
    cast: [
      obj('sun', 90, 76, 36, '#ffb703'),
      obj('cloud', 420, 64, 24, '#ffffff'),
      obj('pyramid', 520, 250, 95, '#e0a458'),
      obj('pyramid', 150, 270, 70, '#d99a4e'),
      obj('palm', 260, 320, 54, '#2a9d8f'),
      obj('palm', 400, 330, 46, '#21867a'),
      obj('palm', 90, 340, 40, '#2a9d8f'),
      obj('pond', 330, 430, 70, '#48cae4'),
      obj('camel', 500, 400, 44, '#c68b4e'),
      obj('tent', 140, 410, 42, '#e63946'),
      obj('cactus', 580, 380, 36, '#40916c'),
      obj('cactus', 60, 430, 28, '#2d6a4f'),
      obj('bird', 300, 120, 12, '#6c5849'),
      obj('bird', 360, 150, 10, '#6c5849'),
      obj('flower', 240, 452, 11, '#ef476f'),
      obj('flower', 450, 458, 11, '#ffd166'),
      obj('lamp', 210, 380, 26, '#6c5849'),
      obj('flag', 140, 348, 15, '#ffd166'),
      obj('star', 580, 60, 9, '#ffffff'),
      obj('mushroom', 300, 380, 13, '#e76f51'),
    ],
  },
  {
    name: 'Snow Village',
    tagline: 'Cottages, pines and one extremely round snowman.',
    sky: ['#cfe8ff', '#eaf6ff', '#ffeef5'],
    ground: '#f4faff', groundY: 360, groundKind: 'snow',
    diffs: 10, time: 190,
    cast: [
      obj('sun', 560, 66, 27, '#fff3b0'),
      obj('cloud', 180, 62, 26, '#ffffff'),
      obj('cloud', 400, 88, 20, '#ffffff'),
      obj('mountain', 110, 220, 95, '#a8c5e0'),
      obj('mountain', 530, 210, 100, '#93b4d4'),
      obj('house', 150, 320, 46, '#e63946'),
      obj('house', 330, 330, 50, '#457b9d'),
      obj('house', 500, 322, 44, '#f4a261'),
      obj('pine', 60, 330, 48, '#1b4332'),
      obj('pine', 250, 340, 40, '#2d6a4f'),
      obj('pine', 590, 336, 46, '#1b4332'),
      obj('snowman', 420, 420, 38, '#ffffff'),
      obj('lamp', 220, 380, 28, '#343a40'),
      obj('lamp', 470, 384, 28, '#343a40'),
      obj('cat', 120, 446, 18, '#6c757d'),
      obj('bird', 300, 130, 11, '#264653'),
      obj('star', 70, 60, 10, '#ffffff'),
      obj('flower', 560, 452, 11, '#ef476f'),
      obj('flag', 330, 252, 16, '#e63946'),
      obj('balloon', 450, 170, 17, '#ef476f'),
    ],
  },
];

// Palette swaps that stay fair: a changed object keeps its silhouette and
// swaps to a clearly different hue from the same cheerful family.
const RECOLORS = ['#e63946', '#118ab2', '#ffd166', '#06d6a0', '#ef476f', '#f4845f', '#7b2cbf', '#2a9d8f'];

// Plant `count` differences into a copy of the cast. Returns the right-panel
// cast plus the list of difference spots (x, y, radius, kind) to hit-test.
export function plantDifferences(level, seed) {
  const rand = mulberry32(seed);
  const right = level.cast.map((o) => ({ ...o }));
  const order = level.cast.map((_, i) => i).sort(() => rand() - 0.5);
  const kinds = ['recolor', 'remove', 'move', 'resize', 'recolor', 'add', 'move', 'remove', 'resize', 'recolor'];
  const spots = [];
  let planted = 0;
  for (const idx of order) {
    if (planted >= level.diffs) break;
    const base = level.cast[idx];
    // Never mutate the backdrop giants; differences belong to readable objects.
    if (base.kind === 'mountain' || base.kind === 'pyramid' || base.kind === 'ferris' || base.kind === 'pond') continue;
    const kind = kinds[planted % kinds.length];
    const target = right[idx];
    if (kind === 'remove') {
      target.hidden = true;
    } else if (kind === 'recolor') {
      let next = RECOLORS[Math.floor(rand() * RECOLORS.length)];
      if (next === base.color) next = RECOLORS[(RECOLORS.indexOf(next) + 3) % RECOLORS.length];
      target.color = next;
    } else if (kind === 'move') {
      target.x += (rand() > 0.5 ? 1 : -1) * (26 + rand() * 18);
      target.y += (rand() - 0.5) * 22;
    } else if (kind === 'resize') {
      target.s = Math.round(base.s * (rand() > 0.5 ? 1.45 : 0.62));
    } else if (kind === 'add') {
      const extra = { ...base, x: base.x + 64, y: base.y + 30, color: RECOLORS[Math.floor(rand() * RECOLORS.length)] };
      right.push(extra);
      spots.push({ x: extra.x, y: extra.y, r: Math.max(30, extra.s), kind, index: right.length - 1 });
      planted++;
      continue;
    }
    spots.push({ x: base.x, y: base.y, r: Math.max(32, base.s + 8), kind, index: idx });
    planted++;
  }
  return { right, spots };
}
