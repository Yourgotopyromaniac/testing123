export type ThemeChoice = "light" | "system" | "dark";
export type Theme = "light" | "dark";

export const THEME_KEY = "theme";

export const THEME_CHOICES: readonly ThemeChoice[] = [
  "light",
  "system",
  "dark",
];

export const THEME_LABELS: Record<ThemeChoice, string> = {
  light: "Light",
  system: "System",
  dark: "Dark",
};

export const SYSTEM_DARK = "(prefers-color-scheme: dark)";

export function systemTheme(): Theme {
  return window.matchMedia(SYSTEM_DARK).matches ? "dark" : "light";
}

export function resolveTheme(choice: ThemeChoice): Theme {
  return choice === "system" ? systemTheme() : choice;
}

export function readChoice(): ThemeChoice {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") {
      return stored;
    }
  } catch {}
  return "system";
}

export function storeChoice(choice: ThemeChoice) {
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch {}
}

export function applyChoice(choice: ThemeChoice) {
  const root = document.documentElement;
  root.dataset.themeChoice = choice;
  root.dataset.theme = resolveTheme(choice);
  const paper = getComputedStyle(root).getPropertyValue("--paper").trim();
  if (paper) {
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.removeAttribute("media");
      meta.setAttribute("content", paper);
    });
  }
}
