/**
 * The seam between the app and whichever model provider is configured.
 *
 * Everything above this interface — routes, schema, prompts, UI — is provider
 * agnostic. Porting to Anthropic means adding one file that implements
 * `TestCaseProvider` and a branch in `index.ts`; nothing else moves.
 */

import type { GenerateResult, RevealResult, Runner, TestCase } from "./schema";

export type GenerateInput = {
  code: string;
  prediction?: string;
  runner: Runner;
};

export type RevealInput = {
  code: string;
  runner: Runner;
  /** One or many — "Reveal all" is a single request, not one per case. */
  cases: TestCase[];
};

export interface TestCaseProvider {
  /** Shown in error messages and logs; not user-facing copy. */
  readonly name: string;
  generate(input: GenerateInput): Promise<GenerateResult>;
  reveal(input: RevealInput): Promise<RevealResult[]>;
}

/**
 * Why a provider call failed, where we can tell. The distinction matters
 * because the fixes are completely different: wait, fix an env var, or retry.
 * Lumping them into one "provider failed" message turns a 30-second fix into an
 * hour of guessing — a lesson borrowed from the sibling better-md-preview
 * project, which added the same classification after hitting it in real use.
 */
export type ProviderErrorKind =
  | "rate_limit"
  | "model_not_found"
  | "auth"
  | "unknown";

/** Thrown when the provider is reachable but the request failed. */
export class ProviderError extends Error {
  constructor(
    message: string,
    readonly cause?: unknown,
    readonly kind: ProviderErrorKind = "unknown",
  ) {
    super(message);
  }
}

/** Thrown at startup when no provider is configured. */
export class ProviderNotConfigured extends Error {}
