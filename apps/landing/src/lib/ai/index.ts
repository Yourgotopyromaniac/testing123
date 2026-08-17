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
