import { contrastRatio, hexToRgb } from '../analyze/color.js';
import { type MarkSample, sampleFromSvg } from '../analyze/mark.js';
import { compareMarks } from '../analyze/similarity.js';
import type { Assist, AssistLog, BrandAnswer, DrawnProposal } from '../assist/client.js';
import type { ConstructionSpec } from '../construct/compile.js';
import { type Reference, type ScoredVariant, scoreSvg } from '../construct/vary.js';
import { MarkiloError } from '../core/errors.js';
import { renderPng } from '../render/resvg.js';
import { nestSvg, svgDocument } from '../svg/compose.js';
import { loadBundledFace } from './fonts.js';
import {
  coloursFor,
  type Drawing,
  drawIt,
  type Face,
  GREY_APART,
  grey,
  MAX_ALIKE,
  MIN_ON_PAPER,
  MOODS,
  PAPER,
  presentMark,
  type Starter,
} from './starter.js';
import { wordmarkSvg } from './wordmark.js';

/**
 * Three symbols drawn for one business: the helper (assist/client.ts) understands, finds the competitors and draws; the
 * rules do everything else and have the last word. What comes back is a construction spec, never SVG, so it is compiled,
 * measured and compared like any drawing of Markilo's own, and what fails is not shown.
 */
export interface CompetitorMark {
  name: string;
  url: string;
  why: string;
  /** Its collected logo, or null when none could be read for certain. */
  logo: { svg: string; sample: MarkSample } | null;
}

export interface CommissionInput {
  name: string;
  /** BCP 47 language of the answers and of the name's capitals. */
  locale: string;
  /** What the user says about the business. */
  about?: string;
  /** Text read from its site, and the site's address. */
  site?: { url: string; text: string };
  /** The colour the name already has. */
  primary?: string;
}

export interface CommissionSteps {
  assist: Assist;
  /** Reads the sites of the competitors and collects their logos. */
  collect: (found: { name: string; url: string; why: string }[]) => Promise<CompetitorMark[]>;
  onStep?: (step: 'read' | 'compare' | 'draw' | 'look') => void;
}

export interface CommissionedMark extends Starter {
  title: string;
  /** In the language of the input. */
  says: { idea: string; why: string; apart: string };
  /** What the helper saw in the picture before it read the idea. */
  seen: string | null;
  closest: { name: string; visual: number; risk: string } | null;
}

export interface CommissionResult {
  name: string;
  brief: BrandAnswer;
  competitors: CompetitorMark[];
  proposals: CommissionedMark[];
  assist: AssistLog;
}

/** The faces a proposal may name, with the weight and spacing Markilo sets them in. */
const FACES = new Map<string, Face>(
  Object.values(MOODS)
    .flatMap((m): Face[] => [...m.faces])
    .reverse()
    .map((f) => [f.font, f]),
);
export const FACE_IDS: readonly string[] = [...FACES.keys()];

const LIMITS = { nodes: 600, depth: 24, layers: 8, copies: 24, letters: 2 };

/**
 * A drawing that came from outside, as a spec: only the parts a symbol needs, within limits that keep it a symbol and
 * keep the compiler from being handed endless work. Throws with a sentence the helper can act on.
 */
export function readDrawing(text: string): ConstructionSpec {
  const no = (why: string): never => {
    throw new MarkiloError('INVALID_INPUT', why);
  };
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return no('The drawing is not valid JSON.');
  }
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.layers) || !raw.layers.length)
    return no('The drawing needs "layers".');
  if (raw.layers.length > LIMITS.layers) no(`At most ${LIMITS.layers} layers.`);
  let nodes = 0;
  const walk = (v: unknown, depth: number, copies: number): void => {
    if (++nodes > LIMITS.nodes || depth > LIMITS.depth) no('The drawing is too complicated for a symbol.');
    if (Array.isArray(v)) {
      for (const x of v) walk(x, depth + 1, copies);
      return;
    }
    if (!v || typeof v !== 'object') return;
    for (const [key, x] of Object.entries(v)) {
      let inside = copies;
      if (key === 'repeat') {
        const n = (x as { n?: unknown } | null)?.n;
        if (typeof n !== 'number' || n < 1 || n > LIMITS.copies)
          no(`"n" of a repeat is a plain number from 1 to ${LIMITS.copies}.`);
        inside *= n as number;
        if (inside > 4 * LIMITS.copies) no('Repeats inside repeats draw too many copies.');
      }
      if (key === 'glyph') {
        const g = x as { text?: unknown; font?: unknown } | null;
        if (typeof g?.text !== 'string' || [...g.text].length > LIMITS.letters)
          no(`A glyph has at most ${LIMITS.letters} characters.`);
        if (!FACES.has(String(g?.font))) no(`There is no font "${String(g?.font).slice(0, 40)}" here.`);
      }
      walk(x, depth + 1, inside);
    }
  };
  const layers = raw.layers.map((l: unknown) => {
    const { fill, shape } = (l ?? {}) as { fill?: unknown; shape?: unknown };
    if (fill !== 'primary' && fill !== 'accent') no('"fill" is "primary" or "accent".');
    if (!shape || typeof shape !== 'object') no('Every layer needs a "shape".');
    return { fill: fill as string, shape: shape as Record<string, unknown> };
  });
  const part = (key: 'params' | 'defs') =>
    raw[key] && typeof raw[key] === 'object' && !Array.isArray(raw[key]) ? { [key]: raw[key] } : {};
  const spec = {
    ...part('params'),
    ...part('defs'),
    layers,
    fit: typeof raw.fit === 'number' ? Math.min(0.2, Math.max(0.02, raw.fit)) : 0.06,
  } as ConstructionSpec;
  walk(spec, 0, 1);
  return spec;
}

/** The two colours of a proposal: the given one leads or accompanies; a pair that cannot be told apart is put right. */
function pairOf(p: Pick<DrawnProposal, 'primary' | 'accent'>, given: string | null): [string, string] {
  if (given) return coloursFor(given);
  const hex = /^#[0-9a-f]{6}$/;
  const [a, b] = [p.primary.toLowerCase(), p.accent.toLowerCase()];
  if (!hex.test(a)) return coloursFor(hex.test(b) ? b : '#1f6f5c');
  if (contrastRatio(a, PAPER) < MIN_ON_PAPER || !hex.test(b)) return coloursFor(a);
  return Math.abs(grey(a) - grey(b)) >= GREY_APART ? [a, b] : coloursFor(a);
}

interface Try {
  text: string;
  spec: ConstructionSpec | null;
  drawing: Drawing | null;
  scored: Omit<ScoredVariant, 'params' | 'warnings'> | null;
  sample: MarkSample | null;
  /** Measured, each a sentence the helper can act on. Empty: it may be shown. */
  problems: string[];
}

/** Draws and measures one drawing. Whatever is wrong with it is a problem to report, not an error. */
async function attempt(
  text: string,
  name: string,
  colours: [string, string],
  references: Reference[],
): Promise<Try> {
  const out: Try = { text, spec: null, drawing: null, scored: null, sample: null, problems: [] };
  try {
    out.spec = readDrawing(text);
    out.drawing = await drawIt(out.spec, colours[0], colours[1], name);
    out.scored = await scoreSvg('proposal', out.drawing.svg, { paper: PAPER, references });
    out.sample = await sampleFromSvg(out.drawing.svg, { id: 'proposal' });
  } catch (err) {
    out.problems.push(`It cannot be drawn: ${(err as Error).message.slice(0, 200)}`);
    return out;
  }
  out.problems.push(...out.scored.quality.failing);
  const { genericity: g, closestReference: near } = out.scored;
  if (g.level === 'generic') out.problems.push(`It is almost a plain ${g.closest}.`);
  if (near?.risk === 'high')
    out.problems.push(
      `It is too close to the logo of ${near.name} (${Math.round(near.visual * 100)} % alike).`,
    );
  return out;
}

/** What the helper looks at: large, 32 and 16 px (enlarged, as they really render) and one colour. */
export async function lookSheet(svg: string): Promise<Buffer> {
  const mono = svg.replace(/#[0-9a-f]{6}\b/gi, '#111111');
  const small = async (px: number) => {
    const png = await renderPng(svg, { width: px, background: PAPER });
    return `data:image/png;base64,${png.toString('base64')}`;
  };
  const [a, b] = [await small(32), await small(16)];
  const body =
    nestSvg(svg, { x: 40, y: 40, width: 520, height: 520 }) +
    nestSvg(mono, { x: 620, y: 40, width: 240, height: 240 }) +
    `<image href="${a}" x="620" y="320" width="128" height="128" image-rendering="pixelated"/>` +
    `<image href="${b}" x="772" y="320" width="128" height="128" image-rendering="pixelated"/>` +
    nestSvg(svg, { x: 620, y: 500, width: 32, height: 32 }) +
    nestSvg(svg, { x: 680, y: 508, width: 16, height: 16 });
  return renderPng(svgDocument(940, 600, body, { background: PAPER }), { width: 940 });
}

/** The logos of the competitors side by side, each with its name. */
export async function competitorBoard(marks: readonly CompetitorMark[]): Promise<Buffer | null> {
  const shown = marks.filter((m) => m.logo !== null).slice(0, 5);
  if (!shown.length) return null;
  const W = 260;
  const label = (name: string, x: number): string => {
    try {
      const face = loadBundledFace('inter', 600);
      return nestSvg(wordmarkSvg(face, name.slice(0, 24), { color: '#333333' }), {
        x,
        y: 196,
        width: 180,
        height: 24,
      });
    } catch {
      return ''; // A name in a script the face does not have: the logo still counts.
    }
  };
  const body = shown
    .map(
      (m, i) =>
        nestSvg(m.logo!.svg, { x: i * W + 30, y: 30, width: W - 60, height: 140 }) +
        label(m.name, i * W + 40),
    )
    .join('');
  // Grey, so that a white logo is seen too.
  return renderPng(svgDocument(shown.length * W, 240, body, { background: '#c9ced6' }), {
    width: shown.length * W,
  });
}

const COUNT = 3;
/** Times a drawing is looked at and may be drawn again. */
const LOOKS = 2;

export async function commissionIdentity(
  input: CommissionInput,
  steps: CommissionSteps,
): Promise<CommissionResult> {
  const { assist } = steps;
  const name = input.name.normalize('NFC').trim();
  if (!name || [...name].length > 40)
    throw new MarkiloError('INVALID_INPUT', 'A name needs between 1 and 40 characters.');
  const given = input.primary?.toLowerCase() ?? null;
  if (given) hexToRgb(given);
  const base = { name, language: input.locale };
  const enough = () =>
    new MarkiloError(
      'ASSIST',
      'The helper gave no three drawings that pass the checks.',
      'Run it again, or use "markilo start", which needs no helper.',
      { assist: assist.log },
    );

  steps.onStep?.('read');
  const about = input.about ?? '';
  const site = input.site?.text ?? '';
  const brief = (about || site ? await assist.ask('brand/1', { ...base, about, site }) : null) ?? {
    sells: about.slice(0, 300),
    audience: '',
    stance: '',
    avoid: '',
  };

  // Without knowing what is sold, any list of competitors would be made up.
  steps.onStep?.('compare');
  const found = brief.sells
    ? await assist.ask('competitors/1', { ...base, site: input.site?.url ?? '', ...brief })
    : null;
  const competitors = found?.competitors.length ? await steps.collect(found.competitors) : [];
  const references: Reference[] = competitors.flatMap((c) =>
    c.logo ? [{ name: c.name, sample: c.logo.sample }] : [],
  );

  steps.onStep?.('draw');
  const board = await competitorBoard(competitors);
  const answer = await assist.ask(
    'draw/1',
    {
      ...base,
      ...brief,
      colour: given ?? '',
      competitors: competitors.map((c) => `${c.name}: ${c.why}`).join('\n'),
    },
    board ? { competitors: board } : {},
  );
  if (!answer || answer.proposals.length < COUNT) throw enough();

  steps.onStep?.('look');
  const made = await Promise.all(
    answer.proposals.slice(0, COUNT).map(async (p) => {
      const colours = pairOf(p, given);
      return {
        p,
        colours,
        now: await attempt(p.drawing, name, colours, references),
        seen: null as string | null,
      };
    }),
  );
  for (let look = 0; look < LOOKS; look++) {
    // Two of one set may not look alike: the later one is drawn again.
    for (const [i, m] of made.entries())
      for (const o of made.slice(0, i)) {
        if (m.now.problems.length || !m.now.sample || !o.now.sample) continue;
        if ((await compareMarks(m.now.sample, o.now.sample)).visual > MAX_ALIKE)
          m.now.problems.push(`It looks too much like another proposal of this set, "${o.p.title}".`);
      }
    // Everything is looked at once; after that only what still has a problem.
    const asked = made.filter((m) => look === 0 || m.now.problems.length);
    await Promise.all(
      asked.map(async (m) => {
        const review = await assist.ask(
          'look/1',
          { ...base, idea: m.p.idea, drawing: m.now.text, problems: m.now.problems.join('\n') },
          m.now.drawing ? { render: await lookSheet(m.now.drawing.svg) } : {},
        );
        if (!review) return;
        m.seen = review.seen || m.seen;
        if (review.verdict === 'keep' || !review.drawing) return;
        const next = await attempt(review.drawing, name, m.colours, references);
        // A new drawing replaces the old one unless it is worse in what can be measured.
        if (next.problems.length <= m.now.problems.length && next.drawing) m.now = next;
      }),
    );
  }

  const proposals: CommissionedMark[] = [];
  const samples: MarkSample[] = [];
  for (const { p, colours, now, seen } of made) {
    if (!now.spec || !now.drawing || !now.scored || !now.sample) continue;
    if (now.problems.some((x) => !x.startsWith('It looks too much like another'))) continue;
    let alike = 0;
    for (const s of samples) alike = Math.max(alike, (await compareMarks(now.sample, s)).visual);
    if (alike > MAX_ALIKE) continue;
    samples.push(now.sample);
    proposals.push({
      ...(await presentMark({
        id: `c${proposals.length + 1}`,
        kind: 'custom',
        motif: 'custom',
        idea: { en: p.idea, tr: p.idea },
        name,
        locale: input.locale,
        spec: now.spec,
        drawing: now.drawing,
        scored: now.scored,
        colors: colours,
        given,
        face: FACES.get(p.font)!,
      })),
      title: p.title,
      says: { idea: p.idea, why: p.why, apart: references.length ? p.apart : '' },
      seen,
      closest: now.scored.closestReference ?? null,
    });
  }
  if (proposals.length < COUNT) throw enough();
  return { name, brief, competitors, proposals, assist: assist.log };
}
