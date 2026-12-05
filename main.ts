// news-image-20261205-makefun — a one-day world-news image entry for make.fun.
// The program copies the front page (entry.png, drawn for Saturday 5 December 2026)
// into the grader's output directory. Node 22, standard library only.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// Local sanity check: the gate refuses pictures over 1 MiB or over 1024x1024.
// Report any breach on stderr; the copy above still happens either way.
const { issues: problems, width, height } = checkPicture(source);
for (const p of problems) console.error(p);
if (problems.length === 0) {
  const bytes = statSync(target).size;
  console.error(`main.ts: wrote ${target} (${bytes.toLocaleString('en-US')} bytes, ${width}x${height})`);
}

/** Gate limits for the picture: size in bytes and pixel dimensions from the PNG header. */
function checkPicture(file: string): { issues: string[]; width: number | null; height: number | null } {
  const data = readFileSync(file);
  const issues: string[] = [];
  if (data.length > 1048576) {
    issues.push(`picture cap: entry.png is ${data.length.toLocaleString('en-US')} bytes (max 1,048,576)`);
  }
  const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const isPng = pngMagic.every((byte, i) => data[i] === byte);
  if (!isPng) {
    issues.push('picture: entry.png is not a PNG (checked by its first bytes)');
    return { issues, width: null, height: null };
  }
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    issues.push(`picture cap: entry.png is ${width}x${height} pixels (max 1024x1024)`);
  }
  return { issues, width, height };
}
