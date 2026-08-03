# testing123

Paste a component, hook, or utility — get an AI-generated guide to **what to test and why**, with test code revealed only when you choose, in the testing library you use. Learning-first, not write-my-tests.

## Monorepo layout

```
apps/
  landing/   Landing page — Next.js + Tailwind v4 + Motion + next-themes (port 3000)
  web/       The app itself — Next.js UI + API route handlers (port 3001)
packages/
  ui/        Shared components & theme presets (promoted here once designs settle)
docs/        Design docs, diagrams, speaker notes
```

TypeScript everywhere, npm workspaces, shared compiler config in `tsconfig.base.json`.

## Commands

```bash
npm install           # install all workspaces
npm run dev           # landing page dev server → http://localhost:3000
npm run dev:web       # app dev server → http://localhost:3001
npm run build         # build all workspaces
npm run typecheck     # typecheck all workspaces
```

## Styling

Deliberately a blank slate — plain white, no theme system yet. Styles and themes get applied as the design vision lands. Tailwind v4 is wired up in both apps (`globals.css` → `@import "tailwindcss"`); design tokens will live there as `@theme` variables when theming begins.

Note: TypeScript is pinned to v6 — TS 7 (the Go compiler) doesn't yet provide the compiler API Next.js 16 uses.
