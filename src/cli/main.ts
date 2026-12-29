import { join } from 'node:path';
import { exitCodeFor, MarkiloError } from '../core/errors.js';
import { Workspace } from '../core/workspace.js';
import { registerFontDir } from '../design/fonts.js';
import { commandHelp, parseCommand } from './args.js';
import { COMMANDS, findCommand, VERSION } from './commands.js';

const GROUPS: [string, string[]][] = [
  ['Workspace', ['status', 'init', 'brand add', 'brand list', 'brief show', 'brief update']],
  [
    'Research',
    [
      'research repo',
      'research monorepo',
      'research site',
      'research competitors',
      'research app',
      'profile show',
      'profile add-source',
      'profile add-finding',
      'profile add-gap',
      'answers',
      'reference add',
      'reference list',
    ],
  ],
  [
    'Design',
    [
      'concept new',
      'concept list',
      'concept show',
      'concept update',
      'refresh',
      'proposals',
      'start',
      'commission',
      'wordmark',
      'wordmarks',
      'family glyphs',
      'family word',
      'center',
      'lockup',
      'palette',
      'fonts',
      'fonts search',
      'fonts add',
    ],
  ],
  [
    'Verify',
    [
      'verify',
      'originality',
      'diversity',
      'score',
      'trace',
      'rebuild',
      'audit in-situ',
      'analyze',
      'compare',
      'svg lint',
      'name check',
      'name trademark',
    ],
  ],
  ['Deliver', ['finalize', 'lock', 'export', 'gallery', 'install-assets', 'render', 'svg optimize']],
  ['System', ['cost', 'shortcut', 'doctor']],
];

function usage(): string {
  const lines = [
    `Markilo ${VERSION} — brand identity studio toolchain`,
    '',
    'Usage: markilo <command> [options]   (markilo <command> --help for details)',
    '',
  ];
  for (const [title, names] of GROUPS) {
    lines.push(`${title}:`);
    for (const n of names) {
      const c = COMMANDS.find((x) => x.name === n);
      if (c) lines.push(`  ${n.padEnd(20)} ${c.summary.split('. ')[0]!.replace(/\.$/, '')}`);
    }
    lines.push('');
  }
  lines.push(
    'Output is JSON on stdout (compact when piped; MARKILO_PRETTY=1 to indent); errors are JSON on stderr with a stable "code".',
  );
  return lines.join('\n');
}

async function main(argv: string[]): Promise<number> {
  if (!argv.length || argv[0] === 'help' || argv[0] === '--help' || argv[0] === '-h') {
    process.stdout.write(`${usage()}\n`);
    return 0;
  }
  if (argv[0] === '--version' || argv[0] === '-v' || argv[0] === 'version') {
    process.stdout.write(`${VERSION}\n`);
    return 0;
  }
  const found = findCommand(argv);
  if (!found) {
    throw new MarkiloError(
      'USAGE',
      `Unknown command "${argv.slice(0, 2).join(' ')}".`,
      'Run "markilo help" for the command list.',
    );
  }
  if (found.rest.includes('--help') || found.rest.includes('-h')) {
    process.stdout.write(`${commandHelp(found.spec)}\n`);
    return 0;
  }
  const ctx = parseCommand(found.spec, found.rest, process.cwd());
  // Fonts added to the workspace (markilo fonts add) are available to every command.
  try {
    registerFontDir(join(Workspace.locate(process.cwd(), ctx.str('workspace')).root, 'fonts'));
  } catch {
    // No workspace: bundled fonts only.
  }
  const result = await found.spec.run(ctx);
  // Compact JSON when another program (such as Claude) reads the output: indentation costs tokens.
  const pretty = process.stdout.isTTY || process.env.MARKILO_PRETTY === '1';
  // A result may carry `exitCode` (svg lint: 1 when a file is not ok). It steers the process only and is not printed.
  let exitCode = 0;
  let printed: unknown = result;
  if (result && typeof result === 'object' && !Array.isArray(result) && 'exitCode' in result) {
    const { exitCode: code, ...rest } = result as Record<string, unknown>;
    if (typeof code === 'number') exitCode = code;
    printed = rest;
  }
  process.stdout.write(`${JSON.stringify(printed, null, pretty ? 2 : undefined)}\n`);
  return exitCode;
}

main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (err: unknown) => {
    if (err instanceof MarkiloError) {
      process.stderr.write(
        `${JSON.stringify({ error: { ...(err.details ?? {}), code: err.code, message: err.message, ...(err.hint ? { hint: err.hint } : {}) } }, null, 2)}\n`,
      );
      process.exitCode = exitCodeFor(err.code);
    } else {
      const e = err as Error;
      process.stderr.write(
        `${JSON.stringify({ error: { code: 'INTERNAL', message: e?.message ?? String(err) } }, null, 2)}\n`,
      );
      if (process.env.MARKILO_DEBUG) process.stderr.write(`${e?.stack ?? ''}\n`);
      process.exitCode = 70;
    }
  },
);
