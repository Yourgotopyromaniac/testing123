# testing123

Paste a component, hook, or function — get an AI-generated guide to **what to test
and why**, with the test code revealed only when you ask for it. Learning-first,
not write-my-tests.

## v1 scope

| | |
|---|---|
| Languages | TypeScript, JavaScript |
| Input | A React component, hook, or plain function — pasted, uploaded, or dropped in. Up to 15,000 characters total |
| Multi-file | Upload a component with its collaborators; the first file is the subject, the rest are context so integration cases can be judged against real children rather than mocks |
| Output | 6–20 cases with reasoning, for **Vitest** or **Jest**, both with Testing Library |
| Provider | Google Gemini (free tier) behind a provider interface |

Playwright, Cypress, Vue, and Svelte are named on the site with an asterisk and a
footnote — they are not implemented. See `src/lib/libraries.ts`, which is the single
source of truth for both the marketing list and the app's runner picker.

## Setup

```bash
npm install
cp apps/landing/.env.example apps/landing/.env.local
# add GEMINI_API_KEY — https://aistudio.google.com/apikey (no card required)
npm run dev            # → http://localhost:3000  (site)
                       # → http://localhost:3000/app  (the app)
```

Without a key the app runs and returns a clear 503 from `/api/generate` rather than
crashing.

> **Free-tier caveat.** Google may use free-tier input to improve its models, and this
> app's input is user-pasted source code. The app states this above the generate
> button. Don't paste anything confidential, and don't put this in front of other
> people's code without switching to a paid tier.

## Monorepo layout

```
apps/
  landing/   The site and the app (port 3000)
             src/app/(site)   marketing page
             src/app/(app)    the tool, at /app
             src/app/api      generate + reveal route handlers
             src/lib/ai       provider interface, schema, system prompts
  web/       Unused skeleton, port 3001 — kept, not built on
packages/
  ui/        Empty; for components promoted out of landing if that ever pays off
docs/        Design requirements and reference assets
```

TypeScript everywhere, npm workspaces, shared compiler config in `tsconfig.base.json`.

## Commands

```bash
npm run dev           # landing + app → http://localhost:3000
npm run dev:web       # the unused skeleton → http://localhost:3001
npm run build         # build all workspaces
npm run typecheck     # typecheck all workspaces
```

## How generation works

Two calls, not one:

1. **`POST /api/generate`** returns cases — title, kind, reasoning, `catches`, and any
   `mocks` — with no test code. Roughly halves the wait, and makes the site's "Code
   shown: Last" claim literally true.
2. **`POST /api/reveal`** writes the test body for one case or all of them, in a single
   request either way.

Two fields exist to stop the model writing tests that pass without guarding anything:

- **`catches`** — the concrete change to your source that makes the test fail. A test
  that guards nothing has nothing honest to put here.
- **`mocks`** — every mock, classified `external` or `internal`. Mocking a child
  component is the most common way to produce a meaningless test, and classifying is
  much harder to fudge than prose.

The system prompt in `src/lib/ai/prompts.ts` is the substance of the product. Changing
it changes the output more than any other file in the repo.

### Swapping the provider

`src/lib/ai/provider.ts` defines the interface; `src/lib/ai/gemini.ts` implements it.
To move to Anthropic, add `anthropic.ts` implementing `TestCaseProvider` and branch in
`src/lib/ai/index.ts`. Routes, schema, prompts, and UI are untouched.

`src/lib/ai/index.ts` is server-only. Client components import from
`@/lib/ai/schema` and `@/lib/ai/suite` directly so the vendor SDK never reaches the
browser bundle.

## Styling

Design tokens live in `apps/landing/src/app/globals.css` under `@theme`, driven by the
requirements in `docs/design-requirements.md`. Motion is GSAP (ScrollTrigger, MorphSVG)
with Lenis for smooth scroll; theming is a small custom implementation in
`src/lib/theme.ts`, not `next-themes`.

Note: TypeScript is pinned to v6 — TS 7 (the Go compiler) doesn't yet provide the
compiler API Next.js 16 uses.
