import type { PrismTheme } from "prism-react-renderer";

/**
 * Prism theme built entirely from CSS custom properties.
 *
 * Every colour is a `var(--syn-*)` defined in globals.css under `:root` and
 * `[data-theme="dark"]`, so switching theme restyles the code with no React
 * state, no theme-object swap, and no flash on hydration — the same mechanism
 * the rest of the design system already uses.
 */
export const syntaxTheme: PrismTheme = {
  plain: {
    color: "var(--ink)",
    backgroundColor: "transparent",
  },
  styles: [
    {
      types: ["comment", "prolog", "doctype", "cdata"],
      style: { color: "var(--syn-comment)", fontStyle: "italic" },
    },
    {
      // `arrow` is Prism's type for `=>` and is not covered by `operator`.
      types: ["punctuation", "operator", "arrow"],
      style: { color: "var(--syn-punctuation)" },
    },
    {
      types: ["keyword", "control", "directive", "important"],
      style: { color: "var(--syn-keyword)" },
    },
    {
      types: ["string", "char", "attr-value", "template-string", "regex"],
      style: { color: "var(--syn-string)" },
    },
    {
      types: ["function", "method", "class-name", "maybe-class-name"],
      style: { color: "var(--syn-function)" },
    },
    {
      types: ["number", "boolean", "constant", "symbol"],
      style: { color: "var(--syn-number)" },
    },
    {
      types: ["tag", "selector", "deleted"],
      style: { color: "var(--syn-tag)" },
    },
    {
      types: ["attr-name", "property", "variable", "inserted"],
      style: { color: "var(--syn-attr)" },
    },
    {
      // JSX braces read as punctuation rather than as tag colour, which keeps
      // `{name}` legible against the surrounding markup.
      types: ["script-punctuation", "interpolation-punctuation"],
      style: { color: "var(--syn-punctuation)" },
    },
  ],
};
