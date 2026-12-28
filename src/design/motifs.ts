import type { ConstructionSpec, Layer, Shape } from '../construct/compile.js';

/**
 * Hand-written drawing recipes for `markilo start`, which proposes a first identity without a language model. A recipe
 * is an ordinary construction spec whose measurements are drawn from a seed, so the same name always gives the same
 * marks. Every gap and stroke stays at or above 76 units on the 1024 artboard: that is what still reads at 16 px.
 */
export type Rand = () => number;
export type MotifKind = 'subject' | 'abstract' | 'letter';

export interface MotifInput {
  rand: Rand;
  /** The first letter, upper case in the brand's language. */
  letter: string;
  font: string;
  weight: number;
}

export interface Motif {
  id: string;
  kind: MotifKind;
  /** For letters: only those without an accent or a cedilla, which a cut or a point would tangle. */
  plainOnly?: boolean;
  /** What the drawing says, in one sentence. */
  idea: { en: string; tr: string };
  draw(input: MotifInput): ConstructionSpec;
}

const pick = <T>(rand: Rand, from: readonly T[]): T => from[Math.floor(rand() * from.length)]!;
const C = [512, 512];
const spec = (...layers: Layer[]): ConstructionSpec => ({ layers, fit: 0.06 });
const primary = (shape: Shape): Layer => ({ fill: 'primary', shape });
const accent = (shape: Shape): Layer => ({ fill: 'accent', shape });
const circle = (x: number, y: number, r: number): Shape => ({ circle: { c: [x, y], r } });
const rect = (x: number, y: number, w: number, h: number, r: number | number[] = 0): Shape => ({
  rect: { x, y, w, h, r },
});
const path = (d: string, extra: Shape = {}): Shape => ({ path: { d, ...extra } });
/** A leaf standing upright: two equal circles crossed. `slim` moves them apart. */
const leaf = (x: number, y: number, half: number, slim: number): Shape => {
  // The circles meet `half` above and below the centre and are `slim` wide on each side of it.
  const r = (half * half + slim * slim) / (2 * slim);
  return { intersect: [circle(x - (r - slim), y, r), circle(x + (r - slim), y, r)] };
};
const DROP = 'M512 96C628 284 796 420 796 620A284 284 0 1 1 228 620C228 420 396 284 512 96Z';
const HEART =
  'M512 880C300 730 128 590 128 398C128 262 232 168 352 168C424 168 482 206 512 262C542 206 600 168 672 168C792 168 896 262 896 398C896 590 724 730 512 880Z';

/** The tile a letter sits on. */
const tile = (rand: Rand): Shape =>
  pick(rand, [
    circle(512, 512, 448),
    { squircle: { c: C, w: 880, h: 880, n: 4.6 } },
    rect(72, 72, 880, 880, [440, 440, 120, 120]),
    rect(72, 72, 880, 880, [440, 96, 440, 96]),
    rect(72, 72, 880, 880, [96, 440, 440, 440]),
  ]);

export const MOTIFS: readonly Motif[] = [
  // ---- subject ---------------------------------------------------------------------------------------------------
  {
    id: 'citrus',
    kind: 'subject',
    idea: { en: 'a slice of citrus', tr: 'bir narenciye dilimi' },
    draw({ rand }) {
      const half = rand() < 0.5;
      if (!half) {
        const n = pick(rand, [5, 6]);
        const a = 180 / n - (n === 5 ? 11 : 12);
        return spec(
          primary({ ring: { c: C, r: 440, width: 96 } }),
          accent({ repeat: { shape: { sector: { c: C, r: 262, from: -a, to: a, inner: 78 } }, n, c: C } }),
        );
      }
      // Half a slice: three segments between the rind and the cut.
      const seg = (from: number): Shape => ({
        sector: { c: [512, 640], r: 300, from, to: from + 44, inner: 96 },
      });
      return spec(
        primary({ arc: { c: [512, 640], r: 432, from: -90, to: 90, width: 100, cap: 'butt' } }),
        accent({ union: [seg(-86), seg(-22), seg(42)] }),
      );
    },
  },
  {
    id: 'cup',
    kind: 'subject',
    idea: { en: 'a cup with one curl of steam', tr: 'üstünde tek bir buhar kıvrımı olan fincan' },
    draw({ rand }) {
      const deep = pick(rand, [360, 420]);
      const steam = pick(rand, [430, 330]);
      return spec(
        primary({
          union: [
            rect(130, 440, 560, deep, [40, 40, 250, 250]),
            { ring: { c: [730, 600], r: 206, width: 104 } },
          ],
        }),
        accent(
          path(`M${steam} 300C${steam - 100} 230 ${steam + 100} 160 ${steam} 90`, {
            width: 104,
            cap: 'round',
          }),
        ),
      );
    },
  },
  {
    id: 'leaf',
    kind: 'subject',
    idea: { en: 'one leaf in two halves', tr: 'iki yarısı ayrı renkte bir yaprak' },
    draw({ rand }) {
      const slim = pick(rand, [210, 250, 290]);
      const turn = pick(rand, [32, 45, -38]);
      const whole = leaf(512, 512, 440, slim);
      const o = { rotate: turn, origin: C };
      return spec(
        primary({ intersect: [whole, rect(0, 0, 472, 1024)], ...o }),
        accent({ intersect: [whole, rect(552, 0, 472, 1024)], ...o }),
      );
    },
  },
  {
    id: 'sprout',
    kind: 'subject',
    idea: { en: 'two leaves from one stem', tr: 'tek saptan çıkan iki yaprak' },
    draw({ rand }) {
      const big = pick(rand, [250, 280]);
      const slim = pick(rand, [140, 160]);
      return spec(
        primary({
          union: [
            path('M512 930L512 470', { width: 104, cap: 'round' }),
            { ...leaf(512, 500 - big, big, slim), rotate: 50, origin: [500, 500] },
          ],
        }),
        accent({ ...leaf(452, 540 - big, big - 40, slim - 10), rotate: -54, origin: [420, 560] }),
      );
    },
  },
  {
    id: 'drop',
    kind: 'subject',
    idea: { en: 'a drop with light inside', tr: 'içine ışık vurmuş bir damla' },
    draw({ rand }) {
      const r = pick(rand, [104, 118]);
      const light = circle(512, 640, r);
      return spec(primary({ gap: { shape: path(DROP), cut: light, width: 78 } }), accent(light));
    },
  },
  {
    id: 'waves',
    kind: 'subject',
    idea: { en: 'a sun over calm water', tr: 'durgun suyun üstünde güneş' },
    draw({ rand }) {
      const r = pick(rand, [190, 220]);
      const amp = pick(rand, [44, 60]);
      const band = (y: number): Shape =>
        path(
          `M40 ${y}C200 ${y - amp * 2} 350 ${y + amp * 2} 512 ${y}C674 ${y - amp * 2} 824 ${y + amp * 2} 984 ${y}`,
          {
            width: 96,
            cap: 'round',
          },
        );
      return spec(accent(circle(512, 300, r)), primary({ union: [band(640), band(830)] }));
    },
  },
  {
    id: 'house',
    kind: 'subject',
    idea: { en: 'a house with an open door', tr: 'kapısı açık bir ev' },
    draw({ rand }) {
      const door = pick(rand, [105, 130]);
      const roof: Shape = {
        polygon: {
          points: [
            [512, 110],
            [920, 460],
            [920, 900],
            [104, 900],
            [104, 460],
          ],
        },
        round: 56,
      };
      const arch = rect(512 - door, 560, door * 2, 400, [door, door, 0, 0]);
      const inner = rect(512 - door + 0, 640, door * 2, 260, [door, door, 0, 0]);
      return rand() < 0.5
        ? spec(primary({ subtract: [roof, arch] }))
        : spec(primary({ gap: { shape: roof, cut: inner, width: 78 } }), accent(inner));
    },
  },
  {
    id: 'bag',
    kind: 'subject',
    idea: { en: 'a shopping bag that smiles', tr: 'gülümseyen bir alışveriş çantası' },
    draw({ rand }) {
      const smile = pick(rand, [150, 180]);
      return spec(
        primary({
          subtract: [
            rect(130, 340, 764, 580, [70, 70, 150, 150]),
            { arc: { c: [512, 540], r: smile, from: 100, to: 260, width: 84, cap: 'round' } },
          ],
        }),
        accent({ arc: { c: [512, 246], r: 172, from: -90, to: 90, width: 84, cap: 'butt' } }),
      );
    },
  },
  {
    id: 'heart',
    kind: 'subject',
    idea: { en: 'a heart made of two parts that fit', tr: 'birbirine oturan iki parçadan bir kalp' },
    draw({ rand }) {
      const lean = pick(rand, [0, 24, -24]);
      const at = { rotate: lean, origin: C };
      return spec(
        primary({ intersect: [path(HEART), { ...rect(-200, -200, 672, 1500), ...at }] }),
        accent({ intersect: [path(HEART), { ...rect(552, -200, 672, 1500), ...at }] }),
      );
    },
  },
  {
    id: 'book',
    kind: 'subject',
    idea: { en: 'an open book, one page turning', tr: 'bir sayfası dönen açık kitap' },
    draw({ rand }) {
      const lift = pick(rand, [90, 130]);
      const page = (s: 1 | -1): Shape =>
        path(
          `M${512 + s * 42} ${280 + lift}C${512 + s * 150} ${200 + lift * 0.4} ${512 + s * 300} 190 ${512 + s * 440} 210L${512 + s * 440} 760C${512 + s * 300} 740 ${512 + s * 150} 760 ${512 + s * 42} 850Z`,
        );
      return spec(primary({ ...page(-1), round: 26 }), accent({ ...page(1), round: 26 }));
    },
  },
  {
    id: 'bars',
    kind: 'subject',
    idea: { en: 'steps that rise, the last one lit', tr: 'yükselen basamaklar, sonuncusu parlak' },
    draw({ rand }) {
      const r = pick(rand, [30, 95]);
      const h = pick(rand, [
        [300, 540, 840],
        [420, 600, 840],
      ] as const);
      const bar = (i: number): Shape => rect(92 + i * 290, 920 - h[i]!, 200, h[i]!, r);
      return spec(primary({ union: [bar(0), bar(1)] }), accent(bar(2)));
    },
  },
  {
    id: 'compass',
    kind: 'subject',
    idea: { en: 'a compass that found its way', tr: 'yönünü bulmuş bir pusula' },
    draw({ rand }) {
      const turn = pick(rand, [30, 45, 58]);
      const o = { rotate: turn, origin: C };
      return spec(
        primary({
          union: [
            { ring: { c: C, r: 448, width: 88 } },
            {
              polygon: {
                points: [
                  [512, 760],
                  [410, 512],
                  [614, 512],
                ],
              },
              ...o,
            },
          ],
        }),
        accent({
          polygon: {
            points: [
              [512, 264],
              [410, 490],
              [614, 490],
            ],
          },
          ...o,
        }),
      );
    },
  },
  {
    id: 'paw',
    kind: 'subject',
    idea: { en: 'a paw print', tr: 'bir pati izi' },
    draw({ rand }) {
      const lift = pick(rand, [0, 30]);
      const toe = (x: number, y: number, turn: number): Shape => ({
        ellipse: { c: [x, y], rx: 92, ry: 124 },
        rotate: turn,
      });
      return spec(
        primary(
          path(
            'M512 500C640 500 780 650 780 770C780 870 690 910 610 880C540 855 484 855 414 880C334 910 244 870 244 770C244 650 384 500 512 500Z',
          ),
        ),
        accent({
          union: [toe(160, 480 - lift, -24), toe(384, 250, -8), toe(640, 250, 8), toe(864, 480 - lift, 24)],
        }),
      );
    },
  },
  {
    id: 'brackets',
    kind: 'subject',
    idea: { en: 'two arrows around one point', tr: 'bir noktanın iki yanındaki oklar' },
    draw({ rand }) {
      const depth = pick(rand, [190, 230]);
      const r = pick(rand, [84, 104]);
      const arrow = (s: 1 | -1): Shape => ({
        line: {
          points: [
            [512 + s * 210, 210],
            [512 + s * (210 + depth), 512],
            [512 + s * 210, 814],
          ],
          width: 108,
          cap: 'round',
          join: 'round',
        },
      });
      return spec(primary({ union: [arrow(-1), arrow(1)] }), accent(circle(512, 512, r)));
    },
  },
  {
    id: 'bloom',
    kind: 'subject',
    idea: { en: 'a flower seen from above', tr: 'yukarıdan bakılan bir çiçek' },
    draw({ rand }) {
      const n = pick(rand, [5, 6]);
      const rx = n === 5 ? 138 : 116;
      const petal: Shape = { ellipse: { c: [512, 250], rx, ry: 190 } };
      const mid = circle(512, 512, 96);
      return spec(
        primary({ gap: { shape: { repeat: { shape: petal, n, c: C } }, cut: mid, width: 76 } }),
        accent(mid),
      );
    },
  },
  // ---- abstract --------------------------------------------------------------------------------------------------
  {
    id: 'tiles',
    kind: 'abstract',
    idea: { en: 'four parts of one whole', tr: 'bir bütünün dört parçası' },
    draw({ rand }) {
      const S = 410;
      const cell = (x: number, y: number): Shape => {
        const f = pick(rand, [
          [S, 0, 0, 0],
          [0, S, 0, 0],
          [0, 0, S, 0],
          [0, 0, 0, S],
          [S / 2, S / 2, S / 2, S / 2],
          [S / 1.3, 0, S / 1.3, 0],
          [0, S / 1.3, 0, S / 1.3],
        ]);
        return rect(x, y, S, S, f);
      };
      const at: [number, number][] = [
        [62, 62],
        [552, 62],
        [62, 552],
        [552, 552],
      ];
      const lit = Math.floor(rand() * 4);
      const cells = at.map(([x, y]) => cell(x, y));
      return spec(primary({ union: cells.filter((_, i) => i !== lit) }), accent(cells[lit]!));
    },
  },
  {
    id: 'petals',
    kind: 'abstract',
    idea: { en: 'the same form turned around one centre', tr: 'tek merkez çevresinde dönen aynı biçim' },
    draw({ rand }) {
      const n = pick(rand, [4, 5, 6]);
      const twist = pick(rand, [0, 0, 20]);
      const slim = n === 4 ? 140 : n === 5 ? 104 : 82;
      // The petals stop before the middle, so the gaps between them stay open at 16 px.
      const one: Shape = { ...leaf(512, 250, 190, slim), rotate: twist, origin: [512, 250] };
      return spec(
        primary({ repeat: { shape: one, n: n - 1, c: C, angle: 360 / n }, rotate: 360 / n, origin: C }),
        accent(one),
      );
    },
  },
  {
    id: 'orbit',
    kind: 'abstract',
    idea: {
      en: 'an open circle and the point that closes it',
      tr: 'açık bir çember ve onu tamamlayan nokta',
    },
    draw({ rand }) {
      const w = pick(rand, [128, 160]);
      // Never sideways: an opening at 3 o'clock reads as the letter C, one below as a Q.
      const at = pick(rand, [38, 52, -45]);
      const r = 340;
      const rad = (at * Math.PI) / 180;
      return spec(
        primary({ arc: { c: C, r, from: at + 46, to: at + 314, width: w, cap: 'round' } }),
        accent(circle(512 + r * Math.sin(rad), 512 - r * Math.cos(rad), w * 0.72)),
      );
    },
  },
  {
    id: 'links',
    kind: 'abstract',
    idea: { en: 'two rings that hold each other', tr: 'birbirini tutan iki halka' },
    draw({ rand }) {
      const r = pick(rand, [286, 300]);
      const o = pick(rand, [150, 176]);
      const turn = pick(rand, [0, -32]);
      const a: Shape = { ring: { c: [512 - o, 512], r, width: 104 } };
      const b: Shape = { ring: { c: [512 + o, 512], r, width: 104 } };
      const up = rect(0, 0, 1024, 512);
      const down = rect(0, 512, 1024, 512);
      const at = { rotate: turn, origin: C };
      return spec(
        primary({ subtract: [a, { intersect: [b, up], grow: 44 }], ...at }),
        accent({ subtract: [b, { intersect: [a, down], grow: 44 }], ...at }),
      );
    },
  },
  {
    id: 'arches',
    kind: 'abstract',
    idea: { en: 'one arch inside another', tr: 'iç içe iki kemer' },
    draw({ rand }) {
      const w = pick(rand, [120, 140]);
      const foot = pick(rand, [860, 760]);
      const arch = (r: number): Shape =>
        path(`M${512 - r} ${foot}L${512 - r} 520A${r} ${r} 0 0 1 ${512 + r} 520L${512 + r} ${foot}`, {
          width: w,
        });
      const inner = 380 - w - 84;
      return spec(primary(arch(380)), accent(arch(inner)));
    },
  },
  {
    id: 'overlap',
    kind: 'abstract',
    idea: { en: 'what two things have in common', tr: 'iki şeyin ortak yanı' },
    draw({ rand }) {
      const o = pick(rand, [150, 176]);
      const turn = pick(rand, [0, -35, 90]);
      const a = circle(512 - o, 512, 300);
      const b = circle(512 + o, 512, 300);
      const both: Shape = { intersect: [a, b] };
      const at = { rotate: turn, origin: C };
      return spec(
        primary({ subtract: [{ union: [a, b] }, { ...both, grow: 40 }], ...at }),
        accent({ ...both, grow: -38, ...at }),
      );
    },
  },
  {
    id: 'steps',
    kind: 'abstract',
    idea: { en: 'three pieces climbing together', tr: 'birlikte yükselen üç parça' },
    draw({ rand }) {
      const r = pick(rand, [36, 120, [120, 0, 120, 0], [0, 120, 0, 120]] as const);
      const at = (i: number): Shape =>
        rect(92 + i * 300, 692 - i * 300, 240, 240, typeof r === 'number' ? r : [...r]);
      return spec(primary({ union: [at(0), at(1)] }), accent(at(2)));
    },
  },
  // ---- letter ----------------------------------------------------------------------------------------------------
  {
    id: 'letter-tile',
    kind: 'letter',
    idea: { en: 'the first letter cut from a solid form', tr: 'dolu bir biçimden kesilmiş ilk harf' },
    draw({ rand, letter, font, weight }) {
      const height = pick(rand, [470, 520]);
      return spec(
        primary({
          subtract: [tile(rand), { glyph: { text: letter, font, weight, height, c: C } }],
        }),
      );
    },
  },
  {
    id: 'letter-dot',
    kind: 'letter',
    plainOnly: true,
    idea: { en: 'the first letter with a point of its own', tr: 'kendi noktası olan ilk harf' },
    draw({ rand, letter, font, weight }) {
      const r = pick(rand, [92, 108]);
      const x = pick(rand, [900, 930]);
      const dot = circle(x, 820, r);
      return spec(
        primary({
          gap: {
            shape: { glyph: { text: letter, font, weight, height: 780, c: [420, 512] } },
            cut: dot,
            width: 96,
          },
        }),
        accent(dot),
      );
    },
  },
  {
    id: 'letter-slice',
    kind: 'letter',
    plainOnly: true,
    idea: { en: 'the first letter in two colours, cut once', tr: 'tek kesikle iki renge ayrılmış ilk harf' },
    draw({ rand, letter, font, weight }) {
      const turn = pick(rand, [-24, -36, 28]);
      const at = pick(rand, [470, 560]);
      const g: Shape = { glyph: { text: letter, font, weight, height: 800, c: C } };
      const o = { rotate: turn, origin: C };
      return spec(
        primary({ intersect: [g, { ...rect(-600, -600, 2224, at + 560), ...o }] }),
        accent({ intersect: [g, { ...rect(-600, at + 40, 2224, 1400), ...o }] }),
      );
    },
  },
];

/** What a business may be about, and the drawings that say it, the most telling one first. */
export const SUBJECTS = {
  food: ['citrus', 'leaf', 'sprout'],
  cafe: ['cup', 'drop'],
  nature: ['leaf', 'sprout', 'bloom'],
  beauty: ['bloom', 'drop', 'petals'],
  home: ['house', 'arches', 'sprout'],
  shop: ['bag', 'heart', 'tiles'],
  health: ['heart', 'drop', 'sprout'],
  education: ['book', 'steps', 'compass'],
  technology: ['brackets', 'bars', 'compass'],
  finance: ['bars', 'compass', 'sprout'],
  travel: ['compass', 'waves', 'orbit'],
  pets: ['paw', 'heart'],
  other: [],
} as const satisfies Record<string, readonly string[]>;
export type Subject = keyof typeof SUBJECTS;

/** Hues (OKLCH degrees) that say something else than the business: nobody expects a blue lemon. */
export const AVOID_HUES: Partial<Record<Subject, readonly [number, number]>> = {
  food: [200, 340],
  cafe: [200, 340],
  nature: [250, 360],
};
