import type { PrismTheme } from "prism-react-renderer";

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
      types: ["script-punctuation", "interpolation-punctuation"],
      style: { color: "var(--syn-punctuation)" },
    },
  ],
};
