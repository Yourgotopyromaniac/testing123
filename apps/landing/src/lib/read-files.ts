const SOURCE_EXT = /\.(tsx|ts|jsx|js|mjs|cjs)$/i;

const MAX_BYTES_PER_FILE = 2_000_000;

export type ReadResult = {
  text: string;
  accepted: string[];
  rejected: string[];
  oversized: string[];
};

function banner(name: string): string {
  const rule = "─".repeat(Math.max(3, 58 - name.length));
  return `// ── ${name} ${rule}`;
}

export async function readSourceFiles(files: File[]): Promise<ReadResult> {
  const accepted: string[] = [];
  const rejected: string[] = [];
  const oversized: string[] = [];
  const parts: string[] = [];

  for (const file of files) {
    if (!SOURCE_EXT.test(file.name)) {
      rejected.push(file.name);
      continue;
    }
    if (file.size > MAX_BYTES_PER_FILE) {
      oversized.push(file.name);
      continue;
    }

    let text: string;
    try {
      text = await file.text();
    } catch {
      oversized.push(file.name);
      continue;
    }

    accepted.push(file.name);
    parts.push(text.trim());
  }
  const text =
    accepted.length > 1
      ? parts.map((p, i) => `${banner(accepted[i]!)}\n${p}`).join("\n\n")
      : (parts[0] ?? "");

  return { text, accepted, rejected, oversized };
}

export const ACCEPT_ATTR = ".ts,.tsx,.js,.jsx,.mjs,.cjs";

export function filesFromDrop(dt: DataTransfer): File[] {
  if (dt.items?.length) {
    return Array.from(dt.items)
      .filter((i) => i.kind === "file")
      .map((i) => i.getAsFile())
      .filter((f): f is File => f !== null);
  }
  return Array.from(dt.files ?? []);
}
