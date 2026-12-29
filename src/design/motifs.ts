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
  {
    id: 'nodes',
    kind: 'subject',
    idea: { en: 'three points connected, one of them lit', tr: 'birbirine bağlı üç nokta, biri parlak' },
    draw({ rand }) {
      const turn = pick(rand, [0, 60, -30]);
      const at = [0, 120, 240].map((a) => {
        const t = ((a + turn) * Math.PI) / 180;
        return [512 + 330 * Math.sin(t), 512 - 330 * Math.cos(t)] as const;
      });
      const lit = circle(at[0]![0], at[0]![1], 150);
      const web: Shape = {
        union: [
          {
            line: { points: [[...at[0]!], [...at[1]!], [...at[2]!], [...at[0]!]], width: 84, join: 'round' },
          },
          circle(at[1]![0], at[1]![1], 128),
          circle(at[2]![0], at[2]![1], 128),
        ],
      };
      return spec(primary({ gap: { shape: web, cut: lit, width: 78 } }), accent(lit));
    },
  },
  {
    id: 'chip',
    kind: 'subject',
    idea: { en: 'a chip with a lit core', tr: 'çekirdeği yanan bir çip' },
    draw({ rand }) {
      const r = pick(rand, [60, 130]);
      const pin = (x: number): Shape => rect(x, 60, 88, 904, 44);
      const pins: Shape = { union: [pin(318), pin(618)] };
      const body = rect(196, 196, 632, 632, r);
      return spec(
        primary({
          subtract: [
            { union: [pins, { ...pins, rotate: 90, origin: C }, body] },
            rect(300, 300, 424, 424, r * 0.6),
          ],
        }),
        accent(rect(384, 384, 256, 256, pick(rand, [36, 128]))),
      );
    },
  },
  {
    id: 'pixels',
    kind: 'subject',
    idea: { en: 'a corner of a code that can be scanned', tr: 'okutulabilen bir kodun köşesi' },
    draw({ rand }) {
      const r = pick(rand, [24, 90]);
      const eye = (x: number, y: number): Shape => ({
        union: [{ subtract: [rect(x, y, 420, 420, r * 1.4), rect(x + 92, y + 92, 236, 236, r * 0.7)] }],
      });
      const cell = (x: number, y: number): Shape => rect(x, y, 170, 170, r * 0.6);
      return spec(
        primary({ union: [eye(72, 72), cell(572, 72), cell(782, 282), cell(72, 572), cell(282, 782)] }),
        accent(rect(572, 572, 380, 380, r * 1.2)),
      );
    },
  },
  {
    id: 'cursor',
    kind: 'subject',
    idea: { en: 'a pointer that found its target', tr: 'hedefini bulmuş bir imleç' },
    draw({ rand }) {
      const r = pick(rand, [112, 132]);
      const arrow: Shape = {
        polygon: {
          points: [
            [180, 120],
            [800, 420],
            [540, 520],
            [430, 800],
          ],
        },
        round: 48,
      };
      return spec(primary(arrow), accent(circle(770, 760, r)));
    },
  },
  {
    id: 'signal',
    kind: 'subject',
    idea: { en: 'a signal that reaches everyone', tr: 'herkese ulaşan bir sinyal' },
    draw({ rand }) {
      const spread = pick(rand, [46, 58]);
      const c = [512, 800];
      const wave = (r: number): Shape => ({
        arc: { c, r, from: -spread, to: spread, width: 112, cap: 'round' },
      });
      return spec(primary({ union: [wave(620), wave(390)] }), accent(circle(512, 800, 124)));
    },
  },
  {
    id: 'cube',
    kind: 'subject',
    idea: { en: 'a block seen from above', tr: 'üstten bakılan bir blok' },
    draw({ rand }) {
      const g = pick(rand, [40, 46]);
      const h = 230;
      const face = (points: number[][]): Shape => ({ polygon: { points }, round: 18 });
      return spec(
        primary({
          union: [
            face([
              [124, 330 + g],
              [512 - g, 554 + g],
              [512 - g, 962],
              [124, 738],
            ]),
            face([
              [900, 330 + g],
              [512 + g, 554 + g],
              [512 + g, 962],
              [900, 738],
            ]),
          ],
        }),
        accent(
          face([
            [512, 62],
            [900, 62 + h - 6],
            [512, 62 + 2 * h - 12],
            [124, 62 + h - 6],
          ]),
        ),
      );
    },
  },
  {
    id: 'prompt',
    kind: 'subject',
    idea: { en: 'a line that waits for an answer', tr: 'yanıt bekleyen bir satır' },
    draw({ rand }) {
      const w = pick(rand, [116, 132]);
      return spec(
        primary({
          line: {
            points: [
              [170, 220],
              [500, 512],
              [170, 804],
            ],
            width: w,
            cap: 'round',
            join: 'round',
          },
        }),
        accent(rect(560, 804 - w / 2, 330, w, pick(rand, [0, w / 2]))),
      );
    },
  },
  {
    id: 'bolt',
    kind: 'subject',
    idea: { en: 'a spark in a circle', tr: 'çember içinde bir kıvılcım' },
    draw({ rand }) {
      const bolt: Shape = {
        polygon: {
          points: [
            [590, 170],
            [320, 570],
            [490, 570],
            [434, 854],
            [704, 454],
            [534, 454],
          ],
        },
        round: 16,
      };
      return rand() < 0.5
        ? spec(primary({ subtract: [circle(512, 512, 450), bolt] }))
        : spec(primary({ ring: { c: C, r: 450, width: 84 } }), accent(bolt));
    },
  },
  {
    id: 'bean',
    kind: 'subject',
    idea: { en: 'a coffee bean', tr: 'bir kahve çekirdeği' },
    draw({ rand }) {
      const turn = pick(rand, [32, -32, 48]);
      const o = { rotate: turn, origin: C };
      const body: Shape = { ellipse: { c: C, rx: 330, ry: 450 } };
      const seam = path('M560 -40C330 260 694 764 464 1064', { width: 88 });
      const left: Shape = path('M560 -40C330 260 694 764 464 1064L-300 1064L-300 -40Z');
      const halves: Shape = { subtract: [body, seam] };
      return spec(primary({ intersect: [halves, left], ...o }), accent({ subtract: [halves, left], ...o }));
    },
  },
  {
    id: 'bowl',
    kind: 'subject',
    idea: { en: 'a full bowl, still warm', tr: 'dolu ve hâlâ sıcak bir kâse' },
    draw({ rand }) {
      const r = pick(rand, [170, 200]);
      return spec(
        accent({ intersect: [circle(512, 440, r + 60), rect(0, 0, 1024, 440)] }),
        primary({
          union: [
            { intersect: [circle(512, 520, 420), rect(0, 520, 1024, 600)] },
            rect(352, 880, 320, 84, 42),
          ],
        }),
      );
    },
  },
  {
    id: 'wheat',
    kind: 'subject',
    idea: { en: 'an ear of wheat', tr: 'bir buğday başağı' },
    draw({ rand }) {
      const tilt = pick(rand, [46, 52]);
      const grain = (y: number, s: 1 | -1): Shape => ({
        ...leaf(512 + s * 150, y, 150, 74),
        rotate: s * tilt,
        origin: [512 + s * 150, y],
      });
      return spec(
        primary({ union: [420, 640, 860].flatMap((y) => [grain(y, -1), grain(y, 1)]) }),
        accent(leaf(512, 190, 160, 84)),
      );
    },
  },
  {
    id: 'flame',
    kind: 'subject',
    idea: { en: 'a flame with a warm heart', tr: 'içi sıcak bir alev' },
    draw({ rand }) {
      const flame = path(
        'M560 70C590 250 830 380 830 640A318 318 0 0 1 194 640C194 500 270 420 330 330C360 420 400 450 440 460C420 320 460 180 560 70Z',
      );
      const heart = path('M512 470C580 560 622 610 622 680A110 110 0 0 1 402 680C402 610 444 560 512 470Z');
      return rand() < 0.35
        ? spec(primary({ subtract: [flame, heart] }))
        : spec(primary({ gap: { shape: flame, cut: heart, width: 78 } }), accent(heart));
    },
  },
  {
    id: 'peaks',
    kind: 'subject',
    idea: { en: 'two peaks and the sun behind them', tr: 'iki zirve ve arkalarındaki güneş' },
    draw({ rand }) {
      const sunX = pick(rand, [250, 780]);
      const s = sunX < 512 ? 1 : -1;
      const x = (n: number) => 512 + s * (n - 512);
      return spec(
        accent(circle(sunX, 270, 142)),
        primary({
          polygon: {
            points: [
              [x(60), 880],
              [x(330), 520],
              [x(440), 650],
              [x(660), 250],
              [x(980), 880],
            ],
          },
          round: 30,
        }),
      );
    },
  },
  {
    id: 'moon',
    kind: 'subject',
    idea: { en: 'a crescent and its star', tr: 'bir hilal ve yıldızı' },
    draw({ rand }) {
      const n = pick(rand, [4, 4, 4]);
      const ray: Shape = leaf(716, 400 - 95, 100, n === 4 ? 46 : 30);
      return spec(
        primary({ subtract: [circle(480, 540, 420), circle(640, 430, 350)] }),
        accent({
          union: [{ repeat: { shape: ray, n, c: [716, 400] } }, circle(716, 400, 44)],
        }),
      );
    },
  },
  {
    id: 'key',
    kind: 'subject',
    idea: { en: 'the key to a place of your own', tr: 'sana ait bir yerin anahtarı' },
    draw({ rand }) {
      const turn = pick(rand, [45, -45]);
      const o = { rotate: turn, origin: C };
      return spec(
        accent({ ring: { c: [512, 270], r: 220, width: 110 }, ...o }),
        primary({
          union: [
            rect(457, 560, 110, 440, [0, 0, 40, 40]),
            rect(520, 690, 210, 96, 24),
            rect(520, 868, 160, 96, 24),
          ],
          ...o,
        }),
      );
    },
  },
  {
    id: 'roof',
    kind: 'subject',
    idea: { en: 'a roof over something of value', tr: 'değerli bir şeyin üstünde bir çatı' },
    draw({ rand }) {
      const w = pick(rand, [112, 130]);
      const inside = pick(rand, [rect(392, 600, 240, 300, [120, 120, 0, 0]), circle(512, 740, 150)]);
      return spec(
        primary({
          line: {
            points: [
              [110, 560],
              [512, 200],
              [914, 560],
            ],
            width: w,
            cap: 'round',
            join: 'round',
          },
        }),
        accent(inside),
      );
    },
  },
  {
    id: 'tag',
    kind: 'subject',
    idea: { en: 'a price tag on its string', tr: 'ipine asılı bir fiyat etiketi' },
    draw({ rand }) {
      const o = { rotate: pick(rand, [45, -45, 20]), origin: C };
      const eye = circle(512, 350, 62);
      return spec(
        primary({
          gap: {
            shape: {
              polygon: {
                points: [
                  [512, 60],
                  [810, 320],
                  [810, 960],
                  [214, 960],
                  [214, 320],
                ],
              },
              round: 60,
            },
            cut: eye,
            width: 80,
          },
          ...o,
        }),
        accent({ ...eye, ...o }),
      );
    },
  },
  {
    id: 'gift',
    kind: 'subject',
    idea: { en: 'something wrapped for you', tr: 'senin için paketlenmiş bir şey' },
    draw({ rand }) {
      const r = pick(rand, [40, 90]);
      return spec(
        primary({
          union: [rect(120, 420, 350, 510, [0, 0, 0, r]), rect(554, 420, 350, 510, [0, 0, r, 0])],
        }),
        accent({
          union: [
            { ...leaf(350, 220, 200, 92), rotate: -52, origin: [350, 220] },
            { ...leaf(674, 220, 200, 92), rotate: 52, origin: [674, 220] },
          ],
        }),
      );
    },
  },
  {
    id: 'plus',
    kind: 'subject',
    idea: { en: 'care from four sides', tr: 'dört yandan gelen özen' },
    draw({ rand }) {
      const r = pick(rand, [60, 145]);
      const o = { rotate: Math.floor(rand() * 4) * 90, origin: C };
      return spec(
        primary({ union: [rect(367, 367, 290, 597, [0, 0, r, r]), rect(60, 367, 904, 290, r)], ...o }),
        accent({ ...rect(367, 60, 290, 229, [r, r, 0, 0]), ...o }),
      );
    },
  },
  {
    id: 'shield',
    kind: 'subject',
    idea: { en: 'a shield in two halves', tr: 'iki yarıdan bir kalkan' },
    draw({ rand }) {
      const whole = path('M512 60L900 190L900 500C900 730 740 890 512 970C284 890 124 730 124 500L124 190Z');
      const cut = rand() < 0.5;
      return cut
        ? spec(
            primary({ intersect: [whole, rect(0, 0, 472, 1024)] }),
            accent({ intersect: [whole, rect(552, 0, 472, 1024)] }),
          )
        : spec(
            primary({
              subtract: [
                whole,
                {
                  line: {
                    points: [
                      [320, 520],
                      [460, 660],
                      [710, 390],
                    ],
                    width: 104,
                    cap: 'round',
                    join: 'round',
                  },
                },
              ],
            }),
          );
    },
  },
  {
    id: 'bulb',
    kind: 'subject',
    idea: { en: 'an idea, just lit', tr: 'yeni yanmış bir fikir' },
    draw({ rand }) {
      const r = pick(rand, [300, 320]);
      return spec(
        accent({
          union: [
            circle(512, 390, r),
            {
              polygon: {
                points: [
                  [330, 560],
                  [694, 560],
                  [640, 730],
                  [384, 730],
                ],
              },
            },
          ],
        }),
        primary(rect(384, 820, 256, 130, pick(rand, [24, 65]))),
      );
    },
  },
  {
    id: 'cap',
    kind: 'subject',
    idea: { en: 'the hat of the last day of school', tr: 'mezuniyet gününün kepi' },
    draw({ rand }) {
      const deep = pick(rand, [170, 200]);
      return spec(
        accent({
          polygon: {
            points: [
              [512, 170],
              [980, 400],
              [512, 630],
              [44, 400],
            ],
          },
          round: 26,
        }),
        primary(
          path(
            `M232 590L512 726L792 590L792 ${590 + deep}C700 ${700 + deep} 324 ${700 + deep} 232 ${590 + deep}Z`,
          ),
        ),
      );
    },
  },
  {
    id: 'pencil',
    kind: 'subject',
    idea: { en: 'a pencil that starts', tr: 'yazmaya başlayan bir kalem' },
    draw({ rand }) {
      const turn = pick(rand, [45, 38, -45]);
      const o = { rotate: turn, origin: C };
      return spec(
        primary({ ...rect(382, 40, 260, 590, [90, 90, 0, 0]), ...o }),
        accent({
          polygon: {
            points: [
              [382, 712],
              [642, 712],
              [512, 990],
            ],
          },
          round: 20,
          ...o,
        }),
      );
    },
  },
  {
    id: 'coins',
    kind: 'subject',
    idea: { en: 'savings that grow', tr: 'büyüyen bir birikim' },
    draw({ rand }) {
      const r = pick(rand, [60, 24]);
      const coin = (x: number, y: number): Shape => rect(x, y, 430, 130, r);
      return spec(
        primary({ union: [coin(60, 800), coin(60, 590), coin(534, 800)] }),
        accent(circle(749, 480, 215)),
      );
    },
  },
  {
    id: 'pie',
    kind: 'subject',
    idea: { en: 'your share of the whole', tr: 'bütünden senin payın' },
    draw({ rand }) {
      const from = pick(rand, [0, 20]);
      const inner = pick(rand, [0, 170]);
      const t = ((from + 45) * Math.PI) / 180;
      const push = 84;
      return spec(
        primary({ sector: { c: [490, 534], r: 410, from: from + 90, to: from + 360, inner } }),
        accent({
          sector: {
            c: [490 + push * Math.sin(t), 534 - push * Math.cos(t)],
            r: 410,
            from,
            to: from + 90,
            inner,
          },
        }),
      );
    },
  },
  {
    id: 'plane',
    kind: 'subject',
    idea: { en: 'a paper plane on its way', tr: 'yola çıkmış bir kâğıt uçak' },
    draw({ rand }) {
      const lift = pick(rand, [0, -14, 10]);
      const o = { rotate: lift, origin: C };
      return spec(
        primary({
          polygon: {
            points: [
              [950, 110],
              [70, 470],
              [370, 600],
            ],
          },
          round: 20,
          ...o,
        }),
        accent({
          polygon: {
            points: [
              [950, 230],
              [450, 660],
              [700, 900],
            ],
          },
          round: 20,
          ...o,
        }),
      );
    },
  },
  {
    id: 'pin',
    kind: 'subject',
    idea: { en: 'the place on the map', tr: 'haritadaki yer' },
    draw({ rand }) {
      const r = pick(rand, [120, 136]);
      const place = path('M512 980C330 740 172 590 172 400A340 340 0 0 1 852 400C852 590 694 740 512 980Z');
      const mid = circle(512, 400, r);
      return spec(primary({ gap: { shape: place, cut: mid, width: 80 } }), accent(mid));
    },
  },
  {
    id: 'cat',
    kind: 'subject',
    idea: { en: 'a cat that is all ears', tr: 'kulak kesilmiş bir kedi' },
    draw({ rand }) {
      const eye = pick(rand, [64, 74]);
      const face = path(
        'M150 110L380 270C460 240 564 240 644 270L874 110C900 250 910 420 890 560C860 780 700 910 512 910C324 910 164 780 134 560C114 420 124 250 150 110Z',
        { round: 26 },
      );
      return spec(
        primary({ subtract: [face, circle(350, 540, eye + 34), circle(674, 540, eye + 34)] }),
        accent({ union: [circle(350, 540, eye - 18), circle(674, 540, eye - 18)] }),
      );
    },
  },
  {
    id: 'fish',
    kind: 'subject',
    idea: { en: 'a fish in one stroke', tr: 'tek çizgiden bir balık' },
    draw({ rand }) {
      const fat = pick(rand, [230, 260]);
      const body: Shape = { ...leaf(395, 512, 360, fat), rotate: 90, origin: [395, 512] };
      return spec(
        primary({ subtract: [body, circle(230, 490, 52)] }),
        accent({
          polygon: {
            points: [
              [1000, 260],
              [1000, 764],
              [840, 512],
            ],
          },
          round: 24,
        }),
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
  {
    id: 'eclipse',
    kind: 'abstract',
    idea: { en: 'one circle giving way to another', tr: 'birbirine yer açan iki daire' },
    draw({ rand }) {
      const at = pick(rand, [
        [690, 334],
        [334, 334],
        [690, 690],
      ] as const);
      const small = circle(at[0], at[1], pick(rand, [200, 230]));
      return spec(primary({ gap: { shape: circle(512, 512, 430), cut: small, width: 84 } }), accent(small));
    },
  },
  {
    id: 'quarters',
    kind: 'abstract',
    idea: { en: 'quarter turns with room for the next', tr: 'sonrakine yer bırakan çeyrek dönüşler' },
    draw({ rand }) {
      const g = 42;
      const q = (from: number, dx: number, dy: number): Shape => ({
        sector: { c: [512 + dx * g, 512 + dy * g], r: 420, from, to: from + 90 },
      });
      const all: Shape[] = [q(0, 1, -1), q(90, 1, 1), q(180, -1, 1), q(270, -1, -1)];
      const lit = Math.floor(rand() * 4);
      const away = (lit + 2) % 4;
      return spec(primary({ union: all.filter((_, i) => i !== lit && i !== away) }), accent(all[lit]!));
    },
  },
  {
    id: 'pinwheel',
    kind: 'abstract',
    idea: { en: 'parts that set each other in motion', tr: 'birbirini döndüren parçalar' },
    draw({ rand }) {
      const r = pick(rand, [380, 250]);
      const blade = rect(
        552,
        92,
        380,
        380,
        [r, 0, r, 0].map((v, i) => (i === 2 ? 0 : v)),
      );
      return spec(
        primary({ repeat: { shape: blade, n: 3, c: C, angle: 90 }, rotate: 90, origin: C }),
        accent(blade),
      );
    },
  },
  {
    id: 'stripes',
    kind: 'abstract',
    idea: { en: 'one direction, three speeds', tr: 'tek yön, üç hız' },
    draw({ rand }) {
      const turn = pick(rand, [0, -45, -30]);
      const o = { rotate: turn, origin: C };
      const h = 176;
      const row = (y: number, x: number, w: number): Shape => rect(x, y, w, h, h / 2);
      return spec(
        primary({ union: [row(160, 330, 600), row(688, 94, 600)], ...o }),
        accent({ ...row(424, 94, 836), ...o }),
      );
    },
  },
  {
    id: 'hexagon',
    kind: 'abstract',
    idea: { en: 'a strong frame with an open side', tr: 'bir kenarı açık sağlam bir çerçeve' },
    draw({ rand }) {
      const at = pick(rand, [0, 1, 4, 5]);
      const pt = (i: number, r = 392): number[] => {
        const t = (i * Math.PI) / 3;
        return [512 + r * Math.sin(t), 512 - r * Math.cos(t)];
      };
      const w = 128;
      const run = [1, 2, 3, 4, 5, 6].map((k) => pt(at + k));
      const inner = circle(512, 512, pick(rand, [120, 140]));
      return spec(primary({ line: { points: run, width: w, cap: 'round', join: 'round' } }), accent(inner));
    },
  },
  {
    id: 'peak',
    kind: 'abstract',
    idea: { en: 'the point where three sides meet', tr: 'üç kenarın buluştuğu nokta' },
    draw({ rand }) {
      const cut = pick(rand, [430, 520]);
      const tri: Shape = {
        polygon: {
          points: [
            [512, 80],
            [964, 890],
            [60, 890],
          ],
        },
        round: 40,
      };
      return spec(
        accent({ intersect: [tri, rect(0, 0, 1024, cut - 40)] }),
        primary({ intersect: [tri, rect(0, cut + 40, 1024, 1024)] }),
      );
    },
  },
  {
    id: 'grid',
    kind: 'abstract',
    idea: { en: 'nine points, one line through them', tr: 'dokuz nokta ve içlerinden geçen bir çizgi' },
    draw({ rand }) {
      const down = rand() < 0.5;
      const r = 104;
      const at = [172, 512, 852];
      const lit = (i: number, j: number) => (down ? i === j : i + j === 2);
      const dots = at.flatMap((x, i) => at.map((y, j) => ({ x, y, on: lit(i, j) })));
      return spec(
        primary({ union: dots.filter((d) => !d.on).map((d) => circle(d.x, d.y, r)) }),
        accent({ union: dots.filter((d) => d.on).map((d) => circle(d.x, d.y, r)) }),
      );
    },
  },
  {
    id: 'fold',
    kind: 'abstract',
    idea: { en: 'a sheet with one corner turned', tr: 'bir köşesi kıvrılmış bir yaprak' },
    draw({ rand }) {
      const r = pick(rand, [150, 230]);
      const turn = pick(rand, [0, 90]);
      const o = { rotate: turn, origin: C };
      return spec(
        primary({
          subtract: [
            rect(100, 100, 824, 824, r),
            {
              polygon: {
                points: [
                  [470, 40],
                  [1000, 40],
                  [1000, 554],
                ],
              },
            },
          ],
          ...o,
        }),
        accent({
          polygon: {
            points: [
              [640, 100],
              [924, 100],
              [924, 384],
            ],
          },
          round: 30,
          ...o,
        }),
      );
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
  {
    id: 'letter-ring',
    kind: 'letter',
    idea: { en: 'the first letter in an open ring', tr: 'açık bir halkanın içinde ilk harf' },
    draw({ rand, letter, font, weight }) {
      const at = pick(rand, [45, 135, 225]);
      return spec(
        accent({ arc: { c: C, r: 420, from: at + 34, to: at + 326, width: 92, cap: 'round' } }),
        primary({ glyph: { text: letter, font, weight, height: 400, c: C } }),
      );
    },
  },
  {
    id: 'letter-line',
    kind: 'letter',
    plainOnly: true,
    idea: { en: 'the first letter on firm ground', tr: 'sağlam zeminde duran ilk harf' },
    draw({ rand, letter, font, weight }) {
      const w = pick(rand, [640, 420]);
      const h = pick(rand, [96, 110]);
      return spec(
        primary({ glyph: { text: letter, font, weight, height: 640, c: [512, 400] } }),
        accent(rect(512 - w / 2, 836, w, h, pick(rand, [0, h / 2]))),
      );
    },
  },
  {
    id: 'letter-corner',
    kind: 'letter',
    idea: { en: 'the first letter with a lit corner', tr: 'bir köşesi parlayan ilk harf' },
    draw({ rand, letter, font, weight }) {
      const r = pick(rand, [120, 230]);
      const dot = circle(826, 198, 138);
      return spec(
        primary({
          subtract: [
            { gap: { shape: rect(72, 132, 820, 820, r), cut: dot, width: 80 } },
            { glyph: { text: letter, font, weight, height: 430, c: [470, 560] } },
          ],
        }),
        accent(dot),
      );
    },
  },
  {
    id: 'letter-split',
    kind: 'letter',
    idea: { en: 'the first letter across two fields', tr: 'iki alana yayılan ilk harf' },
    draw({ rand, letter, font, weight }) {
      const flat = rand() < 0.5;
      const r = pick(rand, [90, 400]);
      const whole = rect(72, 72, 880, 880, r);
      const g: Shape = { glyph: { text: letter, font, weight, height: 500, c: C } };
      const first = flat ? rect(0, 0, 1024, 474) : rect(0, 0, 474, 1024);
      const second = flat ? rect(0, 550, 1024, 474) : rect(550, 0, 474, 1024);
      return spec(
        primary({ subtract: [{ intersect: [whole, first] }, g] }),
        accent({ subtract: [{ intersect: [whole, second] }, g] }),
      );
    },
  },
  {
    id: 'letter-frame',
    kind: 'letter',
    idea: { en: 'the first letter in the viewfinder', tr: 'vizördeki ilk harf' },
    draw({ rand, letter, font, weight }) {
      const both = rand() < 0.5;
      const len = 250;
      const corner: Shape = {
        line: {
          points: [
            [110, 110 + len],
            [110, 110],
            [110 + len, 110],
          ],
          width: 92,
          cap: 'round',
          join: 'round',
        },
      };
      const turns = both ? [0, 90, 180, 270] : [90, 270];
      return spec(
        accent({ union: turns.map((a) => ({ ...corner, rotate: a, origin: C })) }),
        primary({ glyph: { text: letter, font, weight, height: 430, c: C } }),
      );
    },
  },
  {
    id: 'letter-leaf',
    kind: 'letter',
    plainOnly: true,
    idea: { en: 'the first letter with a new leaf', tr: 'yeni bir yaprak veren ilk harf' },
    draw({ rand, letter, font, weight }) {
      const turn = pick(rand, [42, 56]);
      return spec(
        primary({ glyph: { text: letter, font, weight, height: 560, c: [430, 700] } }),
        accent({ ...leaf(730, 190, 190, 96), rotate: turn, origin: [730, 190] }),
      );
    },
  },
];

/** What a business may be about, and the drawings that say it, the most telling one first. */
export const SUBJECTS = {
  food: ['bowl', 'citrus', 'wheat', 'flame', 'leaf', 'fish'],
  cafe: ['cup', 'bean', 'drop', 'moon', 'flame'],
  nature: ['leaf', 'sprout', 'peaks', 'bloom', 'wheat'],
  beauty: ['bloom', 'moon', 'drop', 'petals', 'leaf', 'eclipse'],
  home: ['house', 'roof', 'key', 'arches', 'cube'],
  shop: ['bag', 'tag', 'gift', 'heart', 'tiles', 'cube'],
  health: ['plus', 'heart', 'shield', 'drop', 'sprout'],
  education: ['book', 'pencil', 'cap', 'bulb', 'steps', 'compass'],
  technology: [
    'nodes',
    'chip',
    'pixels',
    'cursor',
    'signal',
    'cube',
    'prompt',
    'bolt',
    'brackets',
    'bars',
    'hexagon',
  ],
  finance: ['coins', 'pie', 'bars', 'shield', 'compass', 'peak'],
  travel: ['plane', 'pin', 'peaks', 'compass', 'waves', 'orbit'],
  pets: ['paw', 'cat', 'heart', 'fish'],
  other: [],
} as const satisfies Record<string, readonly string[]>;
export type Subject = keyof typeof SUBJECTS;

/** Hues (OKLCH degrees) that say something else than the business: nobody expects a blue lemon. */
export const AVOID_HUES: Partial<Record<Subject, readonly [number, number]>> = {
  food: [200, 340],
  cafe: [200, 340],
  nature: [250, 360],
};
