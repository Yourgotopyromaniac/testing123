/**
 * The shape of a generated run, and the JSON Schema the model is constrained to.
 *
 * Two fields exist purely to make lazy test generation expensive:
 *
 * - `catches` forces the model to name the edit to the source that breaks the
 *   test. A test that guards nothing has nothing honest to write here, and it
 *   has to be written while generating rather than defended afterwards.
 * - `mocks` forces every mock to be classified as an external boundary or an
 *   internal collaborator. Mocking a child component is the single most common
 *   way to produce a test that passes without proving anything, and it is much
 *   harder to fudge a classification than a paragraph of prose.
 *
 * Keep the TypeScript types and the JSON Schema below in sync by hand — the
 * schema is what the model sees, the types are what the app sees, and nothing
 * generates one from the other.
 */

export type Runner = "vitest" | "jest";

export const RUNNERS: Runner[] = ["vitest", "jest"];

export function isRunner(v: unknown): v is Runner {
  return v === "vitest" || v === "jest";
}

export const CASE_KINDS = [
  "Behaviour",
  "Boundary",
  "Edge case",
  "Accessibility",
  "Integration",
] as const;

export type CaseKind = (typeof CASE_KINDS)[number];

export type MockDecl = {
  /** What is mocked: "./api", "./UserCard", "Date.now". */
  target: string;
  /** external = outside the code under test. internal = a collaborator. */
  boundary: "external" | "internal";
  justification: string;
};

export type TestCase = {
  id: string;
  title: string;
  kind: CaseKind;
  /** Shown with the case. The reasoning IS the teaching. */
  reasoning: string;
  /** The concrete change to the source that makes this test fail. */
  catches: string;
  /** Empty when the case mocks nothing, which should be the common result. */
  mocks: MockDecl[];
};

export type PredictionReview = {
  /** Case ids the user's prediction covered. */
  anticipated: string[];
  /** Case ids it missed. */
  missed: string[];
  /** Things the user raised that aren't among the cases, each with a note. */
  uncovered: string[];
};

export type GenerateResult = {
  cases: TestCase[];
  /** null when the user submitted no prediction. */
  review: PredictionReview | null;
};

export type RevealResult = { caseId: string; code: string };

/**
 * Matches the "Cases per component: 3 – 20" claim on the strategy panel.
 *
 * The floor was 6. A three-line passthrough component does not have six things
 * worth testing, and the model filled the gap by inventing failure modes the
 * component had no reason to contain — a length-limit throw, a switch to
 * dangerouslySetInnerHTML. That is coverage theatre, the exact failure the rest
 * of this file exists to prevent, so the floor came down rather than the
 * standard. Real components are unaffected; they clear 8–10 unprompted.
 */
export const MIN_CASES = 3;
export const MAX_CASES = 20;

/** Matches the "Paste limit: 15k characters" claim on the strategy panel. */
export const MAX_INPUT_CHARS = 15_000;

/** The prediction is a paragraph, not a document. Bounds the prompt either way. */
export const MAX_PREDICTION_CHARS = 4_000;

// ---------------------------------------------------------------------------
// JSON Schema — what the model is constrained to emit.
// ---------------------------------------------------------------------------

const MOCK_SCHEMA = {
  type: "object",
  properties: {
    target: {
      type: "string",
      description: "The module or global being mocked, e.g. './api'.",
    },
    boundary: {
      type: "string",
      enum: ["external", "internal"],
      description:
        "external: outside the code under test and uncontrollable. " +
        "internal: a collaborator that is part of what you are verifying.",
    },
    justification: {
      type: "string",
      description:
        "Why this must be mocked. For internal, name why the real dependency " +
        "cannot run in a test environment.",
    },
  },
  required: ["target", "boundary", "justification"],
} as const;

const CASE_SCHEMA = {
  type: "object",
  properties: {
    id: {
      type: "string",
      description: "Short kebab-case slug, unique within the run.",
    },
    title: {
      type: "string",
      description: "Reads as the it(...) description of the test.",
    },
    kind: { type: "string", enum: [...CASE_KINDS] },
    reasoning: {
      type: "string",
      description:
        "Why this case is worth writing, and what a careless version of it " +
        "would miss. This is the teaching material.",
    },
    catches: {
      type: "string",
      description:
        "The concrete change to the pasted source that makes this test fail. " +
        "Must reference the real code, not the test setup.",
    },
    mocks: { type: "array", items: MOCK_SCHEMA },
  },
  required: ["id", "title", "kind", "reasoning", "catches", "mocks"],
} as const;

export const GENERATE_SCHEMA = {
  type: "object",
  properties: {
    cases: {
      type: "array",
      minItems: MIN_CASES,
      maxItems: MAX_CASES,
      items: CASE_SCHEMA,
    },
    review: {
      type: "object",
      description:
        "Only meaningful when the user supplied a prediction. Use [] for all " +
        "three when they did not.",
      properties: {
        anticipated: { type: "array", items: { type: "string" } },
        missed: { type: "array", items: { type: "string" } },
        uncovered: { type: "array", items: { type: "string" } },
      },
      required: ["anticipated", "missed", "uncovered"],
    },
  },
  required: ["cases", "review"],
} as const;

export const REVEAL_SCHEMA = {
  type: "object",
  properties: {
    tests: {
      type: "array",
      items: {
        type: "object",
        properties: {
          caseId: {
            type: "string",
            description: "Must match the id of the case this test implements.",
          },
          code: {
            type: "string",
            description:
              "A single it(...) block. No imports, no describe wrapper — the " +
              "app assembles those.",
          },
        },
        required: ["caseId", "code"],
      },
    },
  },
  required: ["tests"],
} as const;

// ---------------------------------------------------------------------------
// Runtime validation.
//
// response_format should guarantee the shape, but this is model output crossing
// a trust boundary into our UI. A malformed response must surface as a clean
// error, never as an undefined read three components deep.
// ---------------------------------------------------------------------------

export class InvalidModelOutput extends Error {}

function str(v: unknown, path: string): string {
  if (typeof v !== "string" || v.length === 0) {
    throw new InvalidModelOutput(`${path} must be a non-empty string`);
  }
  return v;
}

function strArray(v: unknown, path: string): string[] {
  if (!Array.isArray(v)) throw new InvalidModelOutput(`${path} must be an array`);
  return v.map((x, i) => str(x, `${path}[${i}]`));
}

function parseMock(v: unknown, path: string): MockDecl {
  const o = v as Record<string, unknown>;
  const boundary = str(o?.boundary, `${path}.boundary`);
  if (boundary !== "external" && boundary !== "internal") {
    throw new InvalidModelOutput(`${path}.boundary must be external or internal`);
  }
  return {
    target: str(o?.target, `${path}.target`),
    boundary,
    justification: str(o?.justification, `${path}.justification`),
  };
}

function parseCase(v: unknown, path: string): TestCase {
  const o = v as Record<string, unknown>;
  const kind = str(o?.kind, `${path}.kind`);
  if (!(CASE_KINDS as readonly string[]).includes(kind)) {
    throw new InvalidModelOutput(`${path}.kind is not a known kind: ${kind}`);
  }
  const mocks = Array.isArray(o?.mocks) ? o.mocks : [];
  return {
    id: str(o?.id, `${path}.id`),
    title: str(o?.title, `${path}.title`),
    kind: kind as CaseKind,
    reasoning: str(o?.reasoning, `${path}.reasoning`),
    catches: str(o?.catches, `${path}.catches`),
    mocks: mocks.map((m, i) => parseMock(m, `${path}.mocks[${i}]`)),
  };
}

export function parseGenerateResult(
  raw: unknown,
  hadPrediction: boolean,
): GenerateResult {
  const o = raw as Record<string, unknown>;
  if (!Array.isArray(o?.cases) || o.cases.length === 0) {
    throw new InvalidModelOutput("cases must be a non-empty array");
  }

  const cases = o.cases.map((c, i) => parseCase(c, `cases[${i}]`));

  // Duplicate ids would silently break reveal lookup and React keys.
  const seen = new Set<string>();
  for (const c of cases) {
    if (seen.has(c.id)) throw new InvalidModelOutput(`duplicate case id: ${c.id}`);
    seen.add(c.id);
  }

  if (!hadPrediction) return { cases, review: null };

  const r = o.review as Record<string, unknown> | undefined;
  if (!r) return { cases, review: null };

  // Drop ids the model invented — the review must point at real cases.
  const known = (ids: string[]) => ids.filter((id) => seen.has(id));

  return {
    cases,
    review: {
      anticipated: known(strArray(r.anticipated ?? [], "review.anticipated")),
      missed: known(strArray(r.missed ?? [], "review.missed")),
      uncovered: strArray(r.uncovered ?? [], "review.uncovered"),
    },
  };
}

export function parseRevealResult(
  raw: unknown,
  requested: string[],
): RevealResult[] {
  const o = raw as Record<string, unknown>;
  if (!Array.isArray(o?.tests)) {
    throw new InvalidModelOutput("tests must be an array");
  }
  const wanted = new Set(requested);
  return o.tests
    .map((t, i) => {
      const c = t as Record<string, unknown>;
      return {
        caseId: str(c?.caseId, `tests[${i}].caseId`),
        code: str(c?.code, `tests[${i}].code`),
      };
    })
    .filter((t) => wanted.has(t.caseId));
}
