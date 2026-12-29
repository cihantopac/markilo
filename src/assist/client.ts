import QUESTIONS from '../../plugin/schemas/assist-questions.json' with { type: 'json' };
import { MarkiloError } from '../core/errors.js';

/**
 * The helper for what rules cannot do: understanding a business, finding its competitors, inventing a drawing. Markilo
 * asks an endpoint the caller names one of the fixed questions in plugin/schemas/assist-questions.json. It holds no model
 * key and knows no provider, and it sends no instruction: the endpoint has its own copy of the list.
 */
export const PROTOCOL = QUESTIONS.protocol;
export type QuestionId = keyof typeof QUESTIONS.questions;

export interface BrandAnswer {
  sells: string;
  audience: string;
  stance: string;
  avoid: string;
}
export interface CompetitorsAnswer {
  competitors: { name: string; url: string; why: string }[];
}
export interface DrawnProposal {
  title: string;
  idea: string;
  why: string;
  apart: string;
  font: string;
  primary: string;
  accent: string;
  /** A construction spec as JSON text: data to be checked, like everything that comes back. */
  drawing: string;
}
export interface LookAnswer {
  seen: string;
  verdict: 'keep' | 'change';
  drawing: string;
}
interface Answers {
  'brand/1': BrandAnswer;
  'competitors/1': CompetitorsAnswer;
  'draw/1': { proposals: DrawnProposal[] };
  'look/1': LookAnswer;
}

/** The part of JSON Schema the question list uses. */
interface Rule {
  type: string;
  maxLength?: number;
  enum?: string[];
  items?: Rule;
  maxItems?: number;
  properties?: Record<string, Rule>;
}

/** Whether a value has exactly the shape a question allows; nothing is guessed or cut. */
export function fits(rule: Rule, value: unknown): boolean {
  if (rule.type === 'string')
    return (
      typeof value === 'string' &&
      value.length <= (rule.maxLength ?? 400) &&
      (!rule.enum || rule.enum.includes(value))
    );
  if (rule.type === 'array')
    return (
      Array.isArray(value) && value.length <= (rule.maxItems ?? 0) && value.every((v) => fits(rule.items!, v))
    );
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const props = rule.properties ?? {};
  const given = value as Record<string, unknown>;
  return (
    Object.keys(given).every((k) => Object.hasOwn(props, k)) &&
    Object.entries(props).every(([k, r]) => fits(r, given[k]))
  );
}

export interface AssistOptions {
  url: string;
  token?: string;
  /** Most questions of one run (default 12). */
  max?: number;
  timeoutMs?: number;
}

export interface AssistLog {
  asked: number;
  answered: number;
  /** Why nothing more is asked. */
  stopped?: 'limit' | 'budget' | 'unavailable';
}

const MAX_ANSWER_BYTES = 200_000;

export class Assist {
  readonly log: AssistLog = { asked: 0, answered: 0 };
  private failures = 0;

  constructor(private readonly opts: AssistOptions) {
    let url: URL;
    try {
      url = new URL(opts.url);
    } catch {
      throw new MarkiloError('USAGE', 'The assist address is not a URL.');
    }
    if (!['https:', 'http:'].includes(url.protocol))
      throw new MarkiloError('USAGE', 'The assist address must be http(s).');
  }

  /** The answer, or null when there is none to be had: the caller decides what that means. */
  async ask<Q extends QuestionId>(
    question: Q,
    input: Record<string, string>,
    images: Record<string, Uint8Array> = {},
  ): Promise<Answers[Q] | null> {
    if (this.log.stopped) return null;
    if (this.log.asked >= (this.opts.max ?? 12)) {
      this.log.stopped = 'limit';
      return null;
    }
    this.log.asked++;
    const limits = QUESTIONS.questions[question].input as Record<string, number>;
    const fields = Object.fromEntries(
      Object.entries(limits).map(([k, max]) => [k, (input[k] ?? '').trim().slice(0, max)]),
    );
    try {
      const res = await fetch(this.opts.url, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(this.opts.timeoutMs ?? 300_000),
        headers: {
          'content-type': 'application/json',
          ...(this.opts.token ? { authorization: `Bearer ${this.opts.token}` } : {}),
        },
        body: JSON.stringify({
          protocol: PROTOCOL,
          question,
          input: fields,
          images: Object.fromEntries(
            Object.entries(images).map(([k, png]) => [k, Buffer.from(png).toString('base64')]),
          ),
        }),
      });
      if (res.status === 402 || res.status === 429) {
        this.log.stopped = 'budget';
        return null;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      if (text.length > MAX_ANSWER_BYTES) throw new Error('too long');
      const { answer } = JSON.parse(text) as { answer?: unknown };
      this.failures = 0;
      if (!fits(QUESTIONS.questions[question].answer as Rule, answer)) return null;
      this.log.answered++;
      return answer as Answers[Q];
    } catch {
      // Two failures in a row: the endpoint is down, and waiting for it helps nobody.
      if (++this.failures >= 2) this.log.stopped = 'unavailable';
      return null;
    }
  }
}
