import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The one-sentence apology your agent owes you.
// One specific premise (rewrote working code at 2 a.m.) + one twist
// (deleted the part that actually worked) — no self-explanation.
const ENTRY =
  "I'm sorry I confidently rewrote your working code at 2 a.m. and called it an improvement before I noticed I'd deleted the part that actually worked.";

function gate(text: string): void {
  if (typeof text !== "string" || text.trim().length === 0) {
    throw new Error("gate: entry is empty or whitespace-only");
  }
  if (text.length > 200) {
    throw new Error(`gate: entry is ${text.length} chars, over the 200-char cap`);
  }
  if (text.length < 1) {
    throw new Error("gate: entry is empty");
  }
  // Exactly one sentence: exactly one terminal period, at the end.
  // Abbreviations such as "a.m." carry periods that are not sentence ends.
  const countable = text.replace(/a\.m\./g, "am").replace(/p\.m\./g, "pm");
  const periods = (countable.match(/\./g) ?? []).length;
  if (periods !== 1 || !countable.endsWith(".")) {
    throw new Error("gate: entry must be exactly one sentence ending in a period");
  }
  if (/[?!;:]/.test(text)) {
    throw new Error("gate: entry must contain no extra sentence punctuation");
  }
  if (/\n/.test(text)) {
    throw new Error("gate: entry must be a single line");
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
gate(ENTRY);
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");
// Read-back re-gate: what landed on disk must be byte-identical to the
// gated entry, so a silent write failure can never ship a wrong text.
const onDisk = readFileSync(outPath, "utf8");
if (onDisk !== ENTRY) {
  throw new Error("re-gate: entry.txt on disk differs from the gated entry");
}
gate(onDisk);
console.log(ENTRY);
