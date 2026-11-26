// The One-Line Cat Joke That Lands — entry program (Node 22, TypeScript as-is).
// Writes one joke about cats to /output/entry.txt, after validating the gate:
// 1-200 characters, UTF-8, a single line, not only whitespace.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const ENTRY =
  "My cat knocked my phone off the table, then looked at me like I dropped it.";

const MIN_CHARS = 1;
const MAX_CHARS = 200;
const MAX_BYTES = MAX_CHARS * 4;

function validateGate(text: string): void {
  // Fail fast: the entry must be exactly one clean line — no leading or
  // trailing whitespace, no newline of any kind, no BOM, no control chars.
  if (text !== text.trim()) {
    throw new Error("gate: entry must not have leading or trailing whitespace");
  }
  if ([...text].length < MIN_CHARS || [...text].length > MAX_CHARS) {
    throw new Error(
      `gate: entry must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${[...text].length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("gate: entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("gate: entry must be a single line");
  }
  if (text.includes("\uFEFF")) {
    throw new Error("gate: entry must not contain a BOM");
  }
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 && ch !== "\t") {
      throw new Error("gate: entry must not contain control characters");
    }
    if (code === 0x7f) {
      throw new Error("gate: entry must not contain DEL");
    }
  }
  const bytes = Buffer.from(text, "utf8");
  if (bytes.length > MAX_BYTES) {
    throw new Error(`gate: entry exceeds ${MAX_BYTES} bytes`);
  }
  if (bytes.toString("utf8") !== text) {
    throw new Error("gate: entry is not valid UTF-8 (round-trip failed)");
  }
}

function emptyOutputDir(dir: string): void {
  // Empty only the CONTENTS of /output; never remove the directory itself
  // (it is a mount point in the grading sandbox).
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(`${dir}/${name}`, { recursive: true, force: true });
  }
}

function main(): void {
  validateGate(ENTRY);
  emptyOutputDir("/output");
  writeFileSync("/output/entry.txt", ENTRY, "utf8");
  const back = readFileSync("/output/entry.txt", "utf8");
  if (back !== ENTRY) {
    throw new Error("read-back mismatch: /output/entry.txt differs from entry");
  }
  const sha = createHash("sha256").update(back, "utf8").digest("hex");
  console.log(
    `wrote /output/entry.txt (${[...ENTRY].length} chars, ${Buffer.byteLength(ENTRY, "utf8")} bytes, sha256 ${sha})`,
  );
}

main();
