/**
 * Gemini implementation of TestCaseProvider.
 *
 * Chosen for v1 because the free tier needs no card and no billing account.
 * Note that free-tier inputs may be used to improve Google's models, and this
 * app's input is user-pasted source code — the UI says so, and it is the reason
 * this sits behind an interface rather than being called directly.
 *
 * SDK shape verified against @google/genai 2.17.1: `interactions.create` with a
 * top-level `system_instruction` and `response_format`, result text on
 * `output_text`. This is the current API and differs from the older
 * `models.generateContent` / `generationConfig.responseSchema` form.
 */

import { GoogleGenAI } from "@google/genai";
import {
  GENERATE_SCHEMA,
  REVEAL_SCHEMA,
  parseGenerateResult,
  parseRevealResult,
  type GenerateResult,
  type RevealResult,
} from "./schema";
import {
  GENERATE_SYSTEM,
  REVEAL_SYSTEM,
  generateInput,
  revealInput,
} from "./prompts";
import {
  ProviderError,
  type GenerateInput,
  type ProviderErrorKind,
  type RevealInput,
  type TestCaseProvider,
} from "./provider";

/**
 * Gemini surfaces failures as prose in the error message rather than as typed
 * codes, so string matching is the available option. Patterns follow the wire
 * vocabulary (RESOURCE_EXHAUSTED, NOT_FOUND, PERMISSION_DENIED) plus the plain
 * language the SDK sometimes wraps them in.
 */
function classify(cause: unknown): ProviderErrorKind {
  const text = cause instanceof Error ? cause.message : String(cause ?? "");

  if (/rate.?limit|quota|resource_?exhausted|\b429\b/i.test(text)) {
    return "rate_limit";
  }
  if (/not.?found|does not exist|unsupported model|\b404\b/i.test(text)) {
    return "model_not_found";
  }
  if (/api.?key|unauthenticated|permission_?denied|\b40[13]\b/i.test(text)) {
    return "auth";
  }
  return "unknown";
}

/**
 * Free-tier Flash. Override with GEMINI_MODEL if the id moves or you want to
 * try a different tier without touching code.
 */
const DEFAULT_MODEL = "gemini-3.6-flash";

export function createGeminiProvider(apiKey: string): TestCaseProvider {
  const client = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  async function callJson(
    system: string,
    input: string,
    schema: Record<string, unknown>,
    label: string,
  ): Promise<unknown> {
    let text: string | undefined;

    try {
      const res = await client.interactions.create({
        model,
        system_instruction: system,
        input,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema,
        },
      });
      text = res.output_text;
    } catch (cause) {
      const kind = classify(cause);
      throw new ProviderError(
        kind === "model_not_found"
          ? `Gemini rejected the model id "${model}"`
          : `Gemini ${label} request failed`,
        cause,
        kind,
      );
    }

    if (!text) {
      throw new ProviderError(`Gemini returned no output for ${label}`);
    }

    try {
      return JSON.parse(text);
    } catch (cause) {
      // response_format should make this impossible; if it happens the response
      // was truncated or the model ignored the schema. Either way it is a 502,
      // not something to paper over.
      throw new ProviderError(`Gemini returned malformed JSON for ${label}`, cause);
    }
  }

  return {
    name: `gemini:${model}`,

    async generate(input: GenerateInput): Promise<GenerateResult> {
      const raw = await callJson(
        GENERATE_SYSTEM,
        generateInput(input),
        GENERATE_SCHEMA as unknown as Record<string, unknown>,
        "generate",
      );
      return parseGenerateResult(raw, Boolean(input.prediction?.trim()));
    },

    async reveal(input: RevealInput): Promise<RevealResult[]> {
      const raw = await callJson(
        REVEAL_SYSTEM,
        revealInput(input),
        REVEAL_SCHEMA as unknown as Record<string, unknown>,
        "reveal",
      );
      return parseRevealResult(
        raw,
        input.cases.map((c) => c.id),
      );
    },
  };
}
