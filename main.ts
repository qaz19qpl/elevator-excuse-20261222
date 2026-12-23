// The Funniest One-Line Excuse Your Elevator Gave for Stopping Between Floors
// Writes exactly one line, in the elevator's own voice, to /output/entry.txt.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const line =
  'I stopped between 4 and 5: the guy on 5 rides me one floor daily, naps against my alarm button, and called me "stairs with doors and delusions of grandeur".';

function fail(message: string): never {
  console.error(`entry check failed: ${message}`);
  process.exit(1);
}

// Self-checks: exactly one line, 1..160 characters, no wrapping quotes.
if (line.length < 1 || line.length > 160) {
  fail(`length ${line.length} is outside 1..160`);
}
if (line.includes("\n") || line.includes("\r")) {
  fail("entry must be a single line");
}
if (line.startsWith('"') || line.endsWith('"') || line.startsWith("'") || line.endsWith("'")) {
  fail("entry must not be wrapped in quotes");
}
if (line !== line.trim()) {
  fail("entry must not have leading or trailing whitespace");
}
if (/ {2,}/.test(line)) {
  fail("entry must not contain consecutive spaces");
}
if (/[\u0000-\u001f\u007f]/.test(line)) {
  fail("entry must not contain control characters");
}

const outputDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
const expected = line + "\n";
writeFileSync(outputPath, expected, "utf8");

// Make the entry world-readable where the filesystem allows it; a
// permission failure here should not sink an otherwise good write.
try {
  chmodSync(outputPath, 0o644);
} catch {
  // Non-fatal: the file contents are what gets judged.
}

// Read back and verify byte-for-byte, so a truncated or mangled write
// fails loudly instead of shipping a broken entry.
const actual = readFileSync(outputPath, "utf8");
if (actual !== expected) {
  fail("read-back does not match the intended entry");
}
if (!actual.endsWith("\n") || actual.endsWith("\n\n")) {
  fail("entry must end with exactly one newline");
}
console.log(`wrote ${line.length} characters to ${outputPath}`);
