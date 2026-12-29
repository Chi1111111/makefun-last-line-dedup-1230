import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function transform(input: string): string {
  const body = input.endsWith("\n") ? input.slice(0, -1) : input;
  if (body === "") return "\n";
  const lines = body.split("\n");
  // Map delete+set moves each line to its last-occurrence position: O(n).
  const seen = new Map<string, true>();
  for (const line of lines) {
    seen.delete(line);
    seen.set(line, true);
  }
  return [...seen.keys()].join("\n") + "\n";
}

mkdirSync(outDir, { recursive: true });

let files: string[] = [];
try {
  files = readdirSync(inDir).filter((f) => f.endsWith(".in")).sort();
} catch {
  files = [];
}

if (files.length === 0) {
  const sample = "apple\nbanana\ncherry\nbanana\ndate\napple\n";
  const out = transform(sample);
  writeFileSync(join(outDir, "output.txt"), out, "utf8");
  writeFileSync(join(outDir, "entry.txt"), out, "utf8");
  console.log("no input found; wrote built-in sample result");
} else {
  const name = files[0];
  const id = name.slice(0, -3);
  const input = readFileSync(join(inDir, name), "utf8");
  const out = transform(input);
  writeFileSync(join(outDir, `${id}.out`), out, "utf8");
  writeFileSync(join(outDir, "output.txt"), out, "utf8");
  writeFileSync(join(outDir, "entry.txt"), out, "utf8");
  // Read-back validation: no duplicate lines may remain in the output.
  const written = readFileSync(join(outDir, `${id}.out`), "utf8");
  const outLines = written.endsWith("\n") ? written.slice(0, -1).split("\n") : written.split("\n");
  if (new Set(outLines).size !== outLines.length) {
    throw new Error("duplicate lines remain on read-back");
  }
  console.log(`transformed ${name} -> ${id}.out (${outLines.length} unique lines, verified)`);
}
