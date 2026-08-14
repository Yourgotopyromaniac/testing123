/**
 * Reads local source files into the single string the API expects.
 *
 * Multiple files are supported deliberately rather than as a convenience. The
 * product's central claim is that a parent should be tested against its *real*
 * child — and you cannot reason about that integration with only the parent's
 * source in hand. Uploading `UserProfile.tsx` alongside `UserCard.tsx` is what
 * makes an honest Integration case possible.
 *
 * Files are joined with a banner naming each one; the generate prompt reads the
 * first as the subject and the rest as collaborators.
 */

const SOURCE_EXT = /\.(tsx|ts|jsx|js|mjs|cjs)$/i;

/** Guards against someone dropping a video in and waiting on a 4GB read. */
const MAX_BYTES_PER_FILE = 2_000_000;

export type ReadResult = {
  /** Combined source, ready for the textarea. Empty when nothing was usable. */
  text: string;
  accepted: string[];
  /** Wrong extension. */
  rejected: string[];
  /** Right extension, but too large to read. */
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

  // A banner on a lone file is noise — the multi-file convention only matters
  // when there is more than one to tell apart.
  const text =
    accepted.length > 1
      ? parts.map((p, i) => `${banner(accepted[i]!)}\n${p}`).join("\n\n")
      : (parts[0] ?? "");

  return { text, accepted, rejected, oversized };
}

export const ACCEPT_ATTR = ".ts,.tsx,.js,.jsx,.mjs,.cjs";

/**
 * Drops can carry directories and arbitrary junk; DataTransferItem entries that
 * are not files come back null and must be filtered out.
 */
export function filesFromDrop(dt: DataTransfer): File[] {
  if (dt.items?.length) {
    return Array.from(dt.items)
      .filter((i) => i.kind === "file")
      .map((i) => i.getAsFile())
      .filter((f): f is File => f !== null);
  }
  return Array.from(dt.files ?? []);
}
