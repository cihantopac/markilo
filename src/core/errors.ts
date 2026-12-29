/** Stable error codes. Skills branch on these, so never rename an existing code. */
export type ErrorCode =
  | 'USAGE'
  | 'NOT_FOUND'
  | 'EXISTS'
  | 'UNSAFE_PATH'
  | 'INVALID_INPUT'
  | 'INVALID_SVG'
  | 'NETWORK_DISABLED'
  | 'NETWORK'
  | 'BLOCKED_ADDRESS'
  | 'ROBOTS_DISALLOWED'
  | 'LOCKED'
  | 'NO_WORKSPACE'
  | 'STALE_PLAN'
  /** The helper named with --assist gave nothing usable. */
  | 'ASSIST'
  | 'IO'
  | 'INTERNAL';

export class MarkiloError extends Error {
  readonly code: ErrorCode;
  readonly hint: string | undefined;
  /** Extra fields printed with the error (for example the groups an ambiguous glyph split found). */
  readonly details: Record<string, unknown> | undefined;

  constructor(code: ErrorCode, message: string, hint?: string, details?: Record<string, unknown>) {
    super(message);
    this.name = 'MarkiloError';
    this.code = code;
    this.hint = hint;
    this.details = details;
  }
}

export const exitCodeFor = (code: ErrorCode): number =>
  code === 'USAGE' ? 64 : code === 'INTERNAL' ? 70 : 1;
