import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { loadMark } from '../analyze/mark.js';
import { Workspace } from '../core/workspace.js';
import type { CompetitorMark } from '../design/commission.js';
import { rasterSvg } from '../render/refresh.js';
import { readReferences } from '../report/originality.js';
import { registrableDomain, researchCompetitor } from './competitors.js';
import type { CrawlOptions, SiteScan } from './site.js';

/**
 * The logos of the named businesses, read from their own start pages. Nobody checks the picks here, so only a logo the
 * page itself marks as its own counts; a doubtful one is left out rather than shown under a wrong name.
 */
export async function collectCompetitors(
  found: readonly { name: string; url: string; why: string }[],
  own: string | undefined,
  net: CrawlOptions,
): Promise<CompetitorMark[]> {
  const seen = new Set<string>(own ? [registrableDomain(own) ?? own] : []);
  const wanted = found
    .filter(({ url }) => {
      if (!/^https?:\/\//i.test(url)) return false;
      const host = registrableDomain(url) ?? url;
      if (seen.has(host)) return false;
      seen.add(host);
      return true;
    })
    .slice(0, 5);
  const root = mkdtempSync(join(tmpdir(), 'markilo-'));
  try {
    return await Promise.all(
      wanted.map(async (c, i): Promise<CompetitorMark> => {
        const none = { ...c, logo: null };
        try {
          // One workspace each: they are read at the same time, and an index is written as a whole.
          const ws = Workspace.init(join(root, String(i)), 'commission');
          const { slug } = ws.addBrand({ name: 'brand' });
          const r = await researchCompetitor(ws, slug, c, { ...net, maxPages: 1 });
          const best = [r.logo, r.icon].find((x) => x?.confidence === 'high');
          const entry = best && readReferences(ws, slug).references.find((x) => x.id === best.id);
          if (!entry) return none;
          const file = join(ws.referencesDir(slug), entry.file);
          const bytes = readFileSync(file);
          return {
            ...c,
            logo: {
              svg: extname(file) === '.svg' ? bytes.toString('utf8') : rasterSvg(bytes),
              sample: await loadMark(file, { id: entry.id, label: c.name }),
            },
          };
        } catch {
          return none; // A site that cannot be read is named, without a logo.
        }
      }),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/** What a site says about its business, for the brief: words only, each once. */
export function siteWords(scan: SiteScan): string {
  const lines = [
    scan.siteName,
    scan.title,
    scan.description,
    scan.organization?.name,
    ...scan.headings,
    ...scan.pages.flatMap((p) => [p.title, p.description, ...p.headings, p.textSample]),
  ];
  return [...new Set(lines.flatMap((l) => (l?.trim() ? [l.trim()] : [])))].join('\n').slice(0, 8000);
}
