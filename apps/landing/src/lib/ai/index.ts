/**
 * Provider selection. The only file that knows which vendor is in use.
 *
 * To add Anthropic: write `anthropic.ts` implementing TestCaseProvider, then add
 * a branch here on ANTHROPIC_API_KEY. Routes and UI are untouched.
 *
 * SERVER ONLY. This barrel reaches the provider implementations, which pull in
 * the vendor SDK. Client components must import from `@/lib/ai/schema` and
 * `@/lib/ai/suite` directly — importing this file from a "use client" module
 * would ship the SDK to the browser.
 */
import "server-only";

import { createGeminiProvider } from "./gemini";
import { ProviderNotConfigured, type TestCaseProvider } from "./provider";

let cached: TestCaseProvider | null = null;

export function getProvider(): TestCaseProvider {
  if (cached) return cached;

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    cached = createGeminiProvider(geminiKey);
    return cached;
  }

  throw new ProviderNotConfigured(
    "No model provider configured. Set GEMINI_API_KEY in .env.local — see .env.example.",
  );
}

export * from "./provider";
export * from "./schema";
