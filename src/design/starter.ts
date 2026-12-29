import { contrastRatio, hexToOklch, hexToRgb, oklchToHex } from '../analyze/color.js';
import { type MarkSample, sampleFromSvg } from '../analyze/mark.js';
import { compareMarks } from '../analyze/similarity.js';
import { type ConstructionSpec, compileSpec } from '../construct/compile.js';
import { type ScoredVariant, scoreSvg } from '../construct/vary.js';
import { MarkiloError } from '../core/errors.js';
import { centerOptically } from '../geom/center.js';
import { type Box, booleanOp, boundsOf } from '../geom/pathkit.js';
import { renderPng } from '../render/resvg.js';
import { aspectOf, nestSvg, svgDocument } from '../svg/compose.js';
import { loadBundledFace } from './fonts.js';
import { composeLockup } from './lockup.js';
import { AVOID_HUES, MOTIFS, type Motif, type MotifKind, SUBJECTS, type Subject } from './motifs.js';
import { wordmarkSvg } from './wordmark.js';

/**
 * A first identity without a language model: a name, what the business is about and a mood go in, a few different
 * proposals come out. The drawings are recipes (motifs.ts); many are drawn and Markilo's own checks (16 px legibility,
 * balance, distance from stock shapes, distance from each other) choose. The same input always gives the same result.
 */
interface Mood {
  faces: readonly { font: string; weight: number; case: 'as-is' | 'lower' | 'upper'; tracking: number }[];
  /** Primary and accent, chosen as pairs. */
  colors: readonly (readonly [string, string])[];
}

export const MOODS = {
  calm: {
    faces: [
      { font: 'manrope', weight: 700, case: 'lower', tracking: -15 },
      { font: 'alegreya-sans', weight: 700, case: 'as-is', tracking: 0 },
      { font: 'inter', weight: 600, case: 'as-is', tracking: -20 },
      { font: 'newsreader', weight: 600, case: 'as-is', tracking: -10 },
    ],
    colors: [
      ['#1f6f5c', '#e0a458'],
      ['#2f5d8a', '#7fb7a3'],
      ['#4a5d4e', '#d98f6c'],
      ['#33658a', '#f0a868'],
      ['#3d5a6c', '#c9a227'],
      ['#8a5a3c', '#7fa88b'],
    ],
  },
  lively: {
    faces: [
      { font: 'outfit', weight: 700, case: 'lower', tracking: -10 },
      { font: 'unbounded', weight: 700, case: 'lower', tracking: -20 },
      { font: 'bricolage-grotesque', weight: 800, case: 'as-is', tracking: -20 },
      { font: 'syne', weight: 800, case: 'lower', tracking: -10 },
    ],
    colors: [
      ['#e4572e', '#17768a'],
      ['#6a3fd1', '#ff8552'],
      ['#0a8f6c', '#ff6b4a'],
      ['#c8501a', '#e9b320'],
      ['#3f8f2f', '#f2a516'],
      ['#d7263d', '#f2a516'],
      ['#1b6fe0', '#ff7a45'],
    ],
  },
  elegant: {
    faces: [
      { font: 'dm-serif-display', weight: 400, case: 'as-is', tracking: 0 },
      { font: 'fraunces', weight: 500, case: 'as-is', tracking: -10 },
      { font: 'instrument-serif', weight: 400, case: 'as-is', tracking: -5 },
      { font: 'manrope', weight: 500, case: 'upper', tracking: 160 },
    ],
    colors: [
      ['#5b2a4e', '#c08a5b'],
      ['#23395b', '#b68d40'],
      ['#2f3e36', '#b98b73'],
      ['#6b2737', '#c99a6b'],
      ['#2b2d42', '#a97c50'],
      ['#6a4a2c', '#8f9d6b'],
    ],
  },
  strong: {
    faces: [
      { font: 'archivo', weight: 900, case: 'upper', tracking: -10 },
      { font: 'sora', weight: 800, case: 'lower', tracking: -30 },
      { font: 'schibsted-grotesk', weight: 900, case: 'as-is', tracking: -30 },
      { font: 'familjen-grotesk', weight: 700, case: 'upper', tracking: 10 },
    ],
    colors: [
      ['#14213d', '#e07a1f'],
      ['#1d1f2b', '#e63946'],
      ['#0b4f6c', '#f26419'],
      ['#3a0ca3', '#f0592a'],
      ['#7a1f1f', '#d98e04'],
      ['#1f4d2b', '#e08a1e'],
      ['#8c3b0c', '#6fae98'],
    ],
  },
  warm: {
    faces: [
      { font: 'young-serif', weight: 400, case: 'as-is', tracking: -5 },
      { font: 'fraunces', weight: 700, case: 'as-is', tracking: -15 },
      { font: 'dm-sans', weight: 700, case: 'lower', tracking: -20 },
      { font: 'zilla-slab', weight: 700, case: 'as-is', tracking: -10 },
    ],
    colors: [
      ['#9c3d1f', '#dd9a2b'],
      ['#7b4b2a', '#d9713c'],
      ['#5c6b2f', '#d9822b'],
      ['#a63d40', '#d99a4e'],
      ['#3f5e4b', '#d9772b'],
    ],
  },
  technical: {
    faces: [
      { font: 'space-grotesk', weight: 700, case: 'lower', tracking: -20 },
      { font: 'sora', weight: 700, case: 'as-is', tracking: -25 },
      { font: 'dm-sans', weight: 700, case: 'as-is', tracking: -20 },
      { font: 'inter', weight: 700, case: 'lower', tracking: -30 },
    ],
    colors: [
      ['#2546d8', '#12a594'],
      ['#1e2a4a', '#4c8dff'],
      ['#0f766e', '#a99cf5'],
      ['#4338ca', '#0ea5a0'],
      ['#17324d', '#ef6c35'],
      ['#14532d', '#e07a2f'],
      ['#9a3412', '#4fb3b0'],
    ],
  },
} as const satisfies Record<string, Mood>;
export type MoodId = keyof typeof MOODS;

export interface StarterInput {
  name: string;
  subject?: Subject;
  mood?: MoodId;
  /** BCP 47 language of the name; decides the capital of its first letter (tr: i → İ). */
  locale?: string;
  /** 1 is the first set, 2 the next one, and so on: other drawings for the same name. */
  round?: number;
  /** The colour the set is built on: the main one, or the accent when it is too light to be read on paper. */
  primary?: string;
  count?: number;
}

export interface Starter {
  id: string;
  /** `custom`: drawn for this name by `markilo commission`. */
  kind: MotifKind | 'custom';
  motif: string;
  idea: { en: string; tr: string };
  colors: { primary: string; accent: string; onDark: string; accentOnDark: string; paper: string };
  type: { font: string; weight: number; case: string; tracking: number };
  symbol: string;
  symbolOnDark: string;
  wordmark: string;
  wordmarkOnDark: string;
  horizontal: string;
  stacked: string;
  construction: ConstructionSpec;
  checks: { score: number; legibility16: number; genericity: string; warnings: number };
}

export interface StarterResult {
  name: string;
  subject: Subject;
  mood: MoodId;
  round: number;
  /** The colour that was asked for; null when the mood's own were used. */
  primary: string | null;
  proposals: Starter[];
  /** How many drawings were made and how many passed every check. */
  drawn: number;
  passed: number;
}

/** FNV-1a and mulberry32: small, seedable and the same on every machine. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (const ch of new TextEncoder().encode(s)) h = Math.imul(h ^ ch, 0x01000193) >>> 0;
  return h;
}
function randomFrom(seed: string): () => number {
  let s = hash(seed);
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PAPER = '#ffffff';
const DARK = '#15171c';
/** The same hue, light enough to stand on a dark ground. */
function forDark(hex: string): string {
  let c = hexToOklch(hex);
  for (let i = 0; i < 20 && contrastRatio(oklchToHex(c), DARK) < 4.5; i++)
    c = { ...c, l: Math.min(0.97, c.l + 0.03) };
  return oklchToHex(c);
}
/** How light a colour looks in grey, 0 to 255: the measure of the check for lightness contrast inside a mark. */
export const grey = (hex: string): number => {
  const { r, g, b } = hexToRgb(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b;
};
/** The accent of a colour is told apart from it in grey too: a little more than the check asks for. */
export const GREY_APART = 64;
/** Main colours that stand on paper; a lighter one (a yellow, a mint) is not legible as a name. */
export const MIN_ON_PAPER = 3;

/**
 * The two colours of a set for the one the user gave. A colour that stands on paper leads, with a companion from the
 * other side of the wheel; a lighter one becomes the accent beside a dark ink of its own hue.
 */
export function coloursFor(hex: string): [primary: string, accent: string] {
  const given = hex.toLowerCase();
  const { h } = hexToOklch(given);
  if (contrastRatio(given, PAPER) < MIN_ON_PAPER) return [oklchToHex({ l: 0.26, c: 0.03, h }), given];
  const side = (l: number) => oklchToHex({ l, c: 0.15, h: (h + 165) % 360 });
  const apart = [0.68, 0.74, 0.8, 0.86, 0.45, 0.38, 0.3, 0.24]
    .map(side)
    .find((c) => Math.abs(grey(c) - grey(given)) >= GREY_APART);
  return [given, apart ?? side(0.86)];
}

export interface Drawing {
  svg: string;
  /** Where the drawing is on its artboard, so a lockup measures from the ink. */
  ink: Box;
}
interface Candidate extends Drawing {
  motif: Motif;
  spec: ConstructionSpec;
  scored: Omit<ScoredVariant, 'params' | 'warnings'>;
  sample: MarkSample;
}

/** Draws a recipe in its colours and centres it by eye; one that leans gets a little more margin to move in. */
export async function drawIt(
  spec: ConstructionSpec,
  primary: string,
  accent: string,
  title: string,
): Promise<Drawing> {
  let last: Drawing | undefined;
  for (const margin of [0, 0.05, 0.1]) {
    const c = await compileSpec(
      { ...spec, fit: (spec.fit ?? 0) + margin },
      { palette: { primary, accent }, title },
    );
    const ink = boundsOf(
      booleanOp(
        'union',
        c.layers.map((l) => l.d),
      ),
    );
    last = { svg: c.svg, ink };
    try {
      const m = await centerOptically(c.svg);
      return { svg: m.svg, ink: { ...ink, x: ink.x + m.dx, y: ink.y + m.dy } };
    } catch {
      // It would leave the artboard: once more, smaller. After the last try the balance check decides.
    }
  }
  return last!;
}

export type Face = Mood['faces'][number];

/** Everything a chosen symbol becomes: on dark, beside its name, and the numbers its checks gave. */
export async function presentMark(m: {
  id: string;
  kind: Starter['kind'];
  motif: string;
  idea: Starter['idea'];
  name: string;
  locale: string;
  spec: ConstructionSpec;
  drawing: Drawing;
  scored: Omit<ScoredVariant, 'params' | 'warnings'>;
  colors: readonly [string, string];
  /** The colour the user gave, or null. */
  given: string | null;
  face: Face;
}): Promise<Starter> {
  const [c1, c2] = m.colors;
  const { face, name, locale } = m;
  // The ink beside a light brand colour turns into a near white, not into a grey.
  const onDark = c2 === m.given ? oklchToHex({ l: 0.96, c: 0.012, h: hexToOklch(c1).h }) : forDark(c1);
  const accentOnDark = forDark(c2);
  const loaded = loadBundledFace(face.font, face.weight);
  const word = (color: string) =>
    wordmarkSvg(loaded, name, { case: face.case, tracking: face.tracking, color, locale });
  const wordmark = word(c1);
  const lockup = (layout: 'horizontal' | 'stacked') =>
    composeLockup(m.drawing.svg, wordmark, { layout, title: name, symbolInk: m.drawing.ink }).svg;
  return {
    id: m.id,
    kind: m.kind,
    motif: m.motif,
    idea: m.idea,
    colors: { primary: c1, accent: c2, onDark, accentOnDark, paper: PAPER },
    type: { font: face.font, weight: face.weight, case: face.case, tracking: face.tracking },
    symbol: m.drawing.svg,
    symbolOnDark: (await drawIt(m.spec, onDark, accentOnDark, name)).svg,
    wordmark,
    wordmarkOnDark: word(onDark),
    horizontal: lockup('horizontal'),
    stacked: lockup('stacked'),
    construction: m.spec,
    checks: {
      score: m.scored.score,
      legibility16: m.scored.quality.legibility16,
      genericity: m.scored.genericity.level,
      warnings: m.scored.quality.warn,
    },
  };
}

/** The list in an order of its own for each seed. */
function shuffled<T>(from: readonly T[], rand: () => number): T[] {
  const out = [...from];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Drawings of one recipe before the next one gets its turn. */
const TRIES = 6;
/** Two marks of one set may not look alike. */
export const MAX_ALIKE = 0.62;

export async function startIdentity(input: StarterInput): Promise<StarterResult> {
  const name = input.name.normalize('NFC').trim();
  if (!name || [...name].length > 40)
    throw new MarkiloError('INVALID_INPUT', 'A name needs between 1 and 40 characters.');
  const subject = input.subject ?? 'other';
  const moodId = input.mood ?? 'calm';
  if (!Object.hasOwn(SUBJECTS, subject))
    throw new MarkiloError('INVALID_INPUT', `subject is one of ${Object.keys(SUBJECTS).join(', ')}.`);
  if (!Object.hasOwn(MOODS, moodId))
    throw new MarkiloError('INVALID_INPUT', `mood is one of ${Object.keys(MOODS).join(', ')}.`);
  const mood: Mood = MOODS[moodId];
  const locale = input.locale ?? 'en';
  const round = Math.max(1, Math.trunc(input.round ?? 1));
  const count = Math.min(6, Math.max(1, Math.trunc(input.count ?? 3)));
  const letter = [...name].find((ch) => /[\p{L}\p{N}]/u.test(ch))?.toLocaleUpperCase(locale) ?? '';

  const plain = letter.normalize('NFD').length === 1;
  const avoid = AVOID_HUES[subject];
  const fitting = mood.colors.filter(([c]) => {
    const h = hexToOklch(c).h;
    return !avoid || h < avoid[0] || h > avoid[1];
  });

  const given = input.primary?.toLowerCase() ?? null;
  const base = hash(`${name.toLocaleLowerCase(locale)}|${subject}|${moodId}`);
  const kinds: MotifKind[] = SUBJECTS[subject].length
    ? ['subject', 'abstract', 'letter']
    : ['abstract', 'letter', 'abstract'];
  let drawn = 0;
  let passed = 0;
  const chosen: Candidate[] = [];
  const proposals: Starter[] = [];

  for (let i = 0; i < count; i++) {
    const kind = kinds[i % kinds.length]!;
    // Each proposal has its own colours and its own face; a new round moves on to the next ones.
    const turn = base + i + (round - 1) * count;
    const [c1, c2] = input.primary ? coloursFor(input.primary) : fitting[turn % fitting.length]!;
    const face = mood.faces[turn % mood.faces.length]!;
    const order = randomFrom(`${base}|order|${kind}`);
    const free = (m: Motif) => !chosen.some((c) => c.motif.id === m.id);
    const allowed: readonly string[] = SUBJECTS[subject];
    const letters = MOTIFS.filter((m) => m.kind === 'letter' && letter && (plain || !m.plainOnly));
    const wanted = {
      subject: MOTIFS.filter((m) => allowed.includes(m.id)),
      abstract: MOTIFS.filter((m) => m.kind === 'abstract' && !allowed.includes(m.id)),
      letter: letters,
    }[kind];
    // Which recipe comes first is the name's own, not the score's, which would favour the same few shapes for
    // everybody. A later round starts further down.
    const mine = shuffled(wanted, order);
    const start = mine.length ? (round - 1) % mine.length : 0;
    const queue = [
      ...mine.slice(start),
      ...mine.slice(0, start),
      ...shuffled(
        MOTIFS.filter((m) => m.kind === 'abstract'),
        order,
      ),
    ].filter(free);
    let best: Candidate | undefined;
    // When every recipe left looks a little like one already chosen, the one that does so least.
    let spare: { c: Candidate; alike: number } | undefined;
    for (const motif of queue) {
      let top: Candidate | undefined;
      for (let k = 0; k < TRIES; k++) {
        const rand = randomFrom(`${base}|${motif.id}|${round}|${k}`);
        const spec = motif.draw({ rand, letter, font: face.font, weight: Math.max(face.weight, 600) });
        drawn++;
        let d: Drawing;
        try {
          d = await drawIt(spec, c1, c2, name);
        } catch {
          continue; // The face has no such letter, or a cut left nothing: another drawing takes its place.
        }
        const scored = await scoreSvg(motif.id, d.svg, { paper: PAPER });
        if (scored.quality.fail > 0 || scored.genericity.level === 'generic') continue;
        passed++;
        // The first that passes, not the highest score: the scores of one recipe differ little, and taking the best
        // would give every name the same variant.
        top = { ...d, motif, spec, scored, sample: await sampleFromSvg(d.svg, { id: motif.id }) };
        break;
      }
      if (!top) continue;
      let alike = 0;
      for (const o of chosen) alike = Math.max(alike, (await compareMarks(top.sample, o.sample)).visual);
      if (alike > MAX_ALIKE) {
        if (!spare || alike < spare.alike) spare = { c: top, alike };
        continue;
      }
      best = top;
      break;
    }
    best ??= spare?.c;
    if (!best) continue;
    chosen.push(best);

    proposals.push(
      await presentMark({
        id: `r${round}p${i + 1}`,
        kind: best.motif.kind,
        motif: best.motif.id,
        idea: best.motif.idea,
        name,
        locale,
        spec: best.spec,
        drawing: best,
        scored: best.scored,
        colors: [c1, c2],
        given,
        face,
      }),
    );
  }
  if (!proposals.length)
    throw new MarkiloError(
      'INVALID_INPUT',
      `No drawing for "${name}" passed the checks; try another mood or subject.`,
    );
  return {
    name,
    subject,
    mood: moodId,
    round,
    primary: given,
    proposals,
    drawn,
    passed,
  };
}

/** The set on one picture: each proposal on paper and on dark, with its symbol at 32 and 16 px. */
export async function starterBoard(result: Pick<StarterResult, 'proposals'>): Promise<Buffer> {
  const W = 1000;
  const H = 220;
  const place = (svg: string, x: number, y: number, w: number, h: number) => {
    const a = aspectOf(svg);
    const width = Math.min(w, h * a);
    return nestSvg(svg, { x: x + (w - width) / 2, y: y + (h - width / a) / 2, width, height: width / a });
  };
  const body = result.proposals
    .map((p, i) => {
      const y = i * H;
      return (
        `<rect x="10" y="${y + 10}" width="640" height="${H - 20}" rx="10" fill="${PAPER}"/>` +
        `<rect x="660" y="${y + 10}" width="330" height="${H - 20}" rx="10" fill="${DARK}"/>` +
        place(p.horizontal, 50, y + 45, 440, 130) +
        nestSvg(p.symbol, { x: 550, y: y + 70, width: 32, height: 32 }) +
        nestSvg(p.symbol, { x: 558, y: y + 130, width: 16, height: 16 }) +
        place(p.symbolOnDark, 765, y + 35, 120, 100) +
        place(p.wordmarkOnDark, 705, y + 155, 240, 32)
      );
    })
    .join('');
  return renderPng(svgDocument(W, H * result.proposals.length, body, { background: '#d5d9e2' }), {
    width: W,
  });
}
