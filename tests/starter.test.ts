import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrastRatio, hexToOklch, hexToRgb } from '../src/analyze/color.js';
import { sampleFromSvg } from '../src/analyze/mark.js';
import { compareMarks } from '../src/analyze/similarity.js';
import { scoreSvg } from '../src/construct/vary.js';
import { fontInfo } from '../src/design/fonts.js';
import { AVOID_HUES, MOTIFS, SUBJECTS, type Subject } from '../src/design/motifs.js';
import { coloursFor, drawIt, MOODS, type MoodId, startIdentity } from '../src/design/starter.js';
import { lintSvg } from '../src/svg/lint.js';
import { tmp } from './helpers.js';

const palette = { primary: '#1f6f5c', accent: '#e0a458' };
const fixed = (v: number) => () => v;

describe('the recipes', () => {
  it('have their own ids, and every subject names recipes that exist', () => {
    const ids = MOTIFS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const [subject, list] of Object.entries(SUBJECTS))
      for (const id of list) expect(ids, `${subject}: ${id}`).toContain(id);
  });

  it('say what they draw in both languages', () => {
    for (const m of MOTIFS) {
      expect(m.idea.en.length, m.id).toBeGreaterThan(8);
      expect(m.idea.tr.length, m.id).toBeGreaterThan(8);
    }
  });

  it('each have at least one drawing that passes every check', async () => {
    for (const m of MOTIFS) {
      let ok = false;
      for (const v of [0.02, 0.2, 0.4, 0.6, 0.8, 0.97]) {
        const spec = m.draw({ rand: fixed(v), letter: 'K', font: 'manrope', weight: 800 });
        const { svg } = await drawIt(spec, palette.primary, palette.accent, 'K');
        if ((await scoreSvg(m.id, svg)).quality.fail === 0) ok = true;
        if (ok) break;
      }
      expect(ok, m.id).toBe(true);
    }
  }, 60_000);
});

describe('the moods', () => {
  it('pair colours that stay apart in one colour print', async () => {
    const tiles = MOTIFS.find((m) => m.id === 'tiles')!;
    const spec = tiles.draw({ rand: fixed(0.3), letter: 'K', font: 'manrope', weight: 800 });
    for (const [id, mood] of Object.entries(MOODS))
      for (const [a, b] of mood.colors)
        expect(
          (await scoreSvg('tiles', (await drawIt(spec, a, b, 'K')).svg)).quality.failing,
          `${id} ${a} ${b}`,
        ).toEqual([]);
  }, 30_000);

  it('have three fitting colours for every subject', () => {
    for (const [id, mood] of Object.entries(MOODS))
      for (const subject of Object.keys(SUBJECTS) as Subject[]) {
        const avoid = AVOID_HUES[subject];
        const ok = mood.colors.filter(([c]) => {
          const h = hexToOklch(c).h;
          return !avoid || h < avoid[0] || h > avoid[1];
        });
        expect(ok.length, `${id} ${subject}`).toBeGreaterThanOrEqual(3);
      }
  });

  it('name bundled faces in weights the family has', () => {
    for (const mood of Object.values(MOODS))
      for (const f of mood.faces) expect(fontInfo(f.font).weights, f.font).toContain(f.weight);
  });
});

describe('startIdentity', () => {
  it('gives the same result for the same input, and another set for the next round', async () => {
    const input = { name: 'Limonya', subject: 'food', mood: 'lively', locale: 'tr' } as const;
    const a = await startIdentity(input);
    const b = await startIdentity(input);
    expect(b).toEqual(a);
    const next = await startIdentity({ ...input, round: 2 });
    expect(next.proposals.map((p) => p.symbol)).not.toEqual(a.proposals.map((p) => p.symbol));
  }, 60_000);

  it('gives three different proposals that pass the checks, for every subject and mood', async () => {
    const moods = Object.keys(MOODS) as MoodId[];
    for (const [i, subject] of (Object.keys(SUBJECTS) as Subject[]).entries()) {
      const r = await startIdentity({
        name: 'Mavi Rota',
        subject,
        mood: moods[i % moods.length]!,
        locale: 'tr',
      });
      expect(r.proposals, subject).toHaveLength(3);
      expect(new Set(r.proposals.map((p) => p.motif)).size, subject).toBe(3);
      expect(new Set(r.proposals.map((p) => p.colors.primary)).size, subject).toBe(3);
      const samples = [];
      for (const p of r.proposals) {
        expect((await scoreSvg(p.motif, p.symbol)).quality.fail, `${subject} ${p.motif}`).toBe(0);
        const avoid = AVOID_HUES[subject];
        const h = hexToOklch(p.colors.primary).h;
        if (avoid) expect(h > avoid[0] && h < avoid[1], `${subject} ${p.colors.primary}`).toBe(false);
        samples.push(await sampleFromSvg(p.symbol, { id: p.motif }));
      }
      for (let a = 0; a < samples.length; a++)
        for (let b = a + 1; b < samples.length; b++)
          expect((await compareMarks(samples[a]!, samples[b]!)).visual, subject).toBeLessThan(0.78);
    }
  }, 120_000);

  it('writes Turkish capitals and does not cut a letter with an accent', async () => {
    const r = await startIdentity({ name: 'işıl', mood: 'strong', locale: 'tr', count: 6 });
    for (const p of r.proposals) expect(['letter-dot', 'letter-slice']).not.toContain(p.motif);
    const glyph = r.proposals.find((p) => p.motif === 'letter-tile');
    if (glyph) expect(JSON.stringify(glyph.construction)).toContain('"text":"İ"');
  }, 30_000);

  it('keeps a colour the user chose', async () => {
    const r = await startIdentity({ name: 'Kodevi', primary: '#0B5FFF' });
    for (const p of r.proposals) expect(p.colors.primary).toBe('#0b5fff');
  }, 30_000);

  it('refuses an empty or endless name and an unknown mood', async () => {
    await expect(startIdentity({ name: '   ' })).rejects.toThrow(/between 1 and 40/);
    await expect(startIdentity({ name: 'x'.repeat(41) })).rejects.toThrow(/between 1 and 40/);
    await expect(startIdentity({ name: 'A', mood: 'toString' as MoodId })).rejects.toThrow(/mood is one of/);
  });
});

describe('markilo start (bundled)', () => {
  const bin = join(__dirname, '..', 'plugin', 'dist', 'markilo.mjs');
  const run = (args: string[], cwd: string) =>
    spawnSync(process.execPath, [bin, 'start', ...args], { cwd, encoding: 'utf8' });

  it('writes clean SVG files and says what it did not do', () => {
    const cwd = tmp();
    const r = run(
      ['--name', 'Çınar', '--subject', 'home', '--mood', 'strong', '--locale', 'tr', '-o', 'out'],
      cwd,
    );
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    const summary = JSON.parse(readFileSync(join(cwd, 'out', 'starter.json'), 'utf8'));
    expect(summary.notDone).toEqual([
      'competitor-research',
      'originality-check',
      'name-check',
      'custom-drawing',
    ]);
    expect(summary.proposals).toHaveLength(3);
    for (const p of summary.proposals)
      for (const f of Object.values(p.files) as string[]) {
        const svg = readFileSync(join(cwd, 'out', f), 'utf8');
        expect(
          lintSvg(svg).issues.filter((x) => x.severity === 'error'),
          f,
        ).toEqual([]);
        expect(svg, f).not.toContain('<text');
      }
    expect(existsSync(join(cwd, 'out', 'proposals.png'))).toBe(true);
    for (const p of summary.proposals) expect(existsSync(join(cwd, 'out', p.preview)), p.id).toBe(true);
    expect(run(['--name', 'Çınar', '-o', 'out'], cwd).status).not.toBe(0);
  }, 60_000);

  it('names the choices when a subject is unknown', () => {
    const r = run(['--name', 'A', '--subject', 'cars', '-o', 'out'], tmp());
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('subject is one of food');
  });
});

describe('a colour the name already has', () => {
  it('gives two colours that differ in grey, and an ink when it is too light for paper', () => {
    for (let r = 0; r < 256; r += 51)
      for (let g = 0; g < 256; g += 51)
        for (let b = 0; b < 256; b += 51) {
          const hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
          const [primary, accent] = coloursFor(hex);
          expect([primary, accent]).toContain(hex);
          expect(contrastRatio(primary, '#ffffff'), hex).toBeGreaterThanOrEqual(3);
          const grey = (c: string) => {
            const p = hexToRgb(c);
            return 0.299 * p.r + 0.587 * p.g + 0.114 * p.b;
          };
          expect(Math.abs(grey(primary) - grey(accent)), hex).toBeGreaterThanOrEqual(60);
        }
    expect(coloursFor('#FFD700')[1]).toBe('#ffd700');
    expect(coloursFor('#1F6FEB')[0]).toBe('#1f6feb');
  });

  it('still gives three proposals, whatever the colour', async () => {
    for (const primary of [
      '#ffd700',
      '#9e8500',
      '#4a741f',
      '#c4421a',
      '#005e5b',
      '#e91e63',
      '#7f7f7f',
      '#000000',
    ]) {
      const set = await startIdentity({
        name: 'Kişisel QR',
        subject: 'technology',
        mood: 'technical',
        primary,
        locale: 'tr',
      });
      expect(set.proposals, primary).toHaveLength(3);
      expect(set.primary).toBe(primary);
      for (const p of set.proposals) expect(contrastRatio(p.colors.onDark, '#15171c')).toBeGreaterThan(4.4);
    }
  });
});

describe('different names of one trade', () => {
  it('rarely get the same drawings', async () => {
    const names = ['Kişisel QR', 'Atanmatik', 'Ovodock', 'Frameva', 'Vaybak', 'Kodevi', 'Bulutix', 'Notlab'];
    const sets = await Promise.all(
      names.map((name) => startIdentity({ name, subject: 'technology', mood: 'technical' })),
    );
    for (const at of [0, 1, 2]) {
      const drawn = sets.map((s) => s.proposals[at]?.motif);
      expect(new Set(drawn).size, `proposal ${at + 1}: ${drawn.join(', ')}`).toBeGreaterThanOrEqual(5);
    }
    // No two names share more than one of their three.
    for (const [i, a] of sets.entries())
      for (const b of sets.slice(i + 1)) {
        const mine = new Set(a.proposals.map((p) => p.motif));
        expect(b.proposals.filter((p) => mine.has(p.motif)).length).toBeLessThanOrEqual(1);
      }
  });
});
