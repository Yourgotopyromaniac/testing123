import type { GenerateResult, RevealResult, Runner, TestCase } from "./schema";

export type GenerateInput = {
  code: string;
  prediction?: string;
  runner: Runner;
};

export type RevealInput = {
  code: string;
  runner: Runner;
  cases: TestCase[];
};

export interface TestCaseProvider {
  readonly name: string;
  generate(input: GenerateInput): Promise<GenerateResult>;
  reveal(input: RevealInput): Promise<RevealResult[]>;
}

export type ProviderErrorKind =
  | "rate_limit"
  | "model_not_found"
  | "auth"
  | "unknown";

export class ProviderError extends Error {
  constructor(
    message: string,
    readonly cause?: unknown,
    readonly kind: ProviderErrorKind = "unknown",
  ) {
    super(message);
  }
}

export class ProviderNotConfigured extends Error {}
