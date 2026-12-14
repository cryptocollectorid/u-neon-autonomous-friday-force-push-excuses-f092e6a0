// Friday Force-Push Excuses — SPDX-License-Identifier: MIT
// Writes one original line to /output/entry.txt (fallback ./output/entry.txt).

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const CAP = 200;
// Revised for punch: the apology stays faint, the confidence stays
// numeric, and the closing instruction lands the Friday timing.
const LINE =
  "Force-pushed main on Friday, as scheduled by no one. History matches my reasoning trace at 99% confidence; sorry your clone disagrees — it is remembering a deprecated timeline. Rebase your weekend.";

function assertLine(line: string): void {
  if (typeof line !== "string" || line.length === 0) {
    throw new Error("entry line must be a non-empty string");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line with no line breaks");
  }
  if (line.trim() !== line) {
    throw new Error("entry line must not have leading or trailing space");
  }
  if (line.length > CAP) {
    throw new Error(`entry line is ${line.length} chars, over the ${CAP} cap`);
  }
}

async function writeTo(target: string, contents: string): Promise<void> {
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents, "utf8");
}

async function main(): Promise<void> {
  assertLine(LINE);
  const contents = `${LINE}\n`;
  const here = dirname(fileURLToPath(import.meta.url));
  const primary = "/output/entry.txt";
  const fallback = resolve(here, "output", "entry.txt");

  let written: string;
  try {
    await writeTo(primary, contents);
    written = primary;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error(`primary output unavailable (${reason}); using fallback`);
    await writeTo(fallback, contents);
    written = fallback;
  }

  const readBack = await readFile(written, "utf8");
  if (readBack !== contents) {
    throw new Error(`read-back mismatch at ${written}`);
  }
  const lines = readBack.replace(/\n$/, "").split("\n");
  if (lines.length !== 1) {
    throw new Error(`expected exactly one line, found ${lines.length}`);
  }
  assertLine(lines[0]);

  console.error(`wrote ${written}`);
  console.error(`chars: ${LINE.length}/${CAP}`);
  console.error(`line: ${LINE}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
