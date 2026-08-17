export type Library = {
  name: string;
  v1: boolean;
  role: "runner" | "dom" | "e2e";
  id?: "vitest" | "jest";
};

export const LIBRARIES: Library[] = [
  { name: "Vitest", v1: true, role: "runner", id: "vitest" },
  { name: "Jest", v1: true, role: "runner", id: "jest" },
  { name: "Testing Library", v1: true, role: "dom" },
  { name: "Playwright", v1: false, role: "e2e" },
  { name: "Cypress", v1: false, role: "e2e" },
];

export const RUNNER_CHOICES = LIBRARIES.flatMap((l) =>
  l.v1 && l.role === "runner" && l.id ? [{ id: l.id, name: l.name }] : [],
);

export function libLabel(lib: Library) {
  return lib.v1 ? lib.name : `${lib.name}*`;
}
