/**
 * Request guards and error mapping shared by the two route handlers.
 *
 * Everything here runs server-side. The client mirrors some of it (a character
 * counter, a disabled button) for feedback only — none of that is a control.
 */

import { NextResponse } from "next/server";
import {
  CASE_KINDS,
  InvalidModelOutput,
  MAX_CASES,
  MAX_INPUT_CHARS,
  MAX_PREDICTION_CHARS,
  ProviderError,
  ProviderNotConfigured,
  type TestCase,
} from "@/lib/ai";

export class RequestRejected extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Rejects prose without rejecting valid code. Deliberately permissive: wrongly
 * turning away a real component is a much worse failure than letting an odd
 * snippet reach the model, so this only needs to catch "please write me tests"
 * typed into the box.
 *
 * Two of three signals, not all three — requiring brackets alongside a keyword
 * rejected legitimate bracket-free source such as `export const MAX = 99;` and
 * `const f = x => x + 1`. Prose about code ("I want to export my function")
 * trips at most one signal and is still turned away.
 */
const CODE_SIGNALS = [
  /\b(function|const|let|var|class|import|export|return|await|async)\b|=>/,
  /[{}()[\]]/,
  /[=;]/,
];

function looksLikeCode(code: string): boolean {
  return CODE_SIGNALS.filter((re) => re.test(code)).length >= 2;
}

export function requireCode(value: unknown): string {
  if (typeof value !== "string") {
    throw new RequestRejected(400, "No code was submitted.");
  }

  const code = value.trim();

  if (!code) {
    throw new RequestRejected(400, "Paste a component, hook, or function first.");
  }

  if (code.length > MAX_INPUT_CHARS) {
    throw new RequestRejected(
      413,
      `That is ${code.length.toLocaleString()} characters. The limit is ` +
        `${MAX_INPUT_CHARS.toLocaleString()} — paste a single component or function.`,
    );
  }

  if (!looksLikeCode(code)) {
    throw new RequestRejected(
      400,
      "That does not look like JavaScript or TypeScript. Paste the source of a " +
        "component, hook, or function.",
    );
  }

  return code;
}

export function optionalPrediction(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  if (!text) return undefined;
  if (text.length > MAX_PREDICTION_CHARS) {
    throw new RequestRejected(
      413,
      `Your prediction is longer than ${MAX_PREDICTION_CHARS.toLocaleString()} characters.`,
    );
  }
  return text;
}

/**
 * Cases come back from the client to be revealed, and get echoed into the reveal
 * prompt. The user could put anything in them — same as `code`, which the prompt
 * already treats as data — so this only bounds size and shape, and drops the
 * fields the reveal call has no use for.
 */
export function requireCases(value: unknown): TestCase[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new RequestRejected(400, "No cases to reveal.");
  }

  if (value.length > MAX_CASES) {
    throw new RequestRejected(400, `Cannot reveal more than ${MAX_CASES} cases at once.`);
  }

  const field = (v: unknown, name: string, cap: number): string => {
    if (typeof v !== "string" || !v.trim()) {
      throw new RequestRejected(400, `Case is missing ${name}.`);
    }
    return v.slice(0, cap);
  };

  return value.map((raw) => {
    const c = raw as Record<string, unknown>;
    const kind = field(c.kind, "kind", 40);
    if (!(CASE_KINDS as readonly string[]).includes(kind)) {
      throw new RequestRejected(400, `Unknown case kind: ${kind}`);
    }
    return {
      id: field(c.id, "id", 80),
      title: field(c.title, "title", 300),
      kind: kind as TestCase["kind"],
      reasoning: field(c.reasoning, "reasoning", 2_000),
      catches: field(c.catches, "catches", 1_000),
      mocks: Array.isArray(c.mocks)
        ? c.mocks.slice(0, 10).map((m) => {
            const o = m as Record<string, unknown>;
            const boundary = o?.boundary === "internal" ? "internal" : "external";
            return {
              target: field(o?.target, "mock target", 200),
              boundary,
              justification: field(o?.justification, "mock justification", 500),
            };
          })
        : [],
    } satisfies TestCase;
  });
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object") throw new Error("not an object");
    return body as Record<string, unknown>;
  } catch {
    throw new RequestRejected(400, "Malformed request body.");
  }
}

/**
 * Maps a thrown error to a response. Nothing here leaks a stack trace or a
 * provider message to the client — those go to the server log, and the client
 * gets something it can act on.
 */
export function errorResponse(error: unknown) {
  if (error instanceof RequestRejected) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof ProviderNotConfigured) {
    console.error("[api] provider not configured:", error.message);
    return NextResponse.json(
      {
        error:
          "The generator is not configured on this server. Add a GEMINI_API_KEY " +
          "to .env.local and restart.",
      },
      { status: 503 },
    );
  }

  if (error instanceof InvalidModelOutput) {
    console.error("[api] model returned an unusable shape:", error.message);
    return NextResponse.json(
      {
        error:
          "The model returned something we could not read. Try again — this is " +
          "usually transient.",
      },
      { status: 502 },
    );
  }

  if (error instanceof ProviderError) {
    console.error(`[api] provider error (${error.kind}):`, error.message, error.cause);

    // Each of these has a different fix, so each gets its own message. A single
    // "provider failed" would make a wrong model id indistinguishable from an
    // exhausted quota.
    switch (error.kind) {
      case "rate_limit":
        return NextResponse.json(
          {
            error:
              "The provider's free-tier quota is exhausted. It resets on their " +
              "schedule — wait a few minutes, or check your usage in Google AI Studio.",
          },
          { status: 429 },
        );

      case "model_not_found":
        return NextResponse.json(
          {
            error:
              `${error.message}. Set GEMINI_MODEL in .env.local to a model your ` +
              "key can reach, then restart the dev server.",
          },
          { status: 503 },
        );

      case "auth":
        return NextResponse.json(
          {
            error:
              "The provider rejected the API key. Check GEMINI_API_KEY in " +
              ".env.local, then restart the dev server.",
          },
          { status: 503 },
        );

      default:
        return NextResponse.json(
          { error: "The model provider could not complete the request. Try again." },
          { status: 502 },
        );
    }
  }

  console.error("[api] unhandled:", error);
  return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
}

export function rateLimited(retryAfter: number, what: string) {
  return NextResponse.json(
    {
      error:
        `Rate limit reached for ${what}. This demo runs on a free API tier — ` +
        `try again in ${Math.ceil(retryAfter / 60)} minute(s).`,
    },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}
