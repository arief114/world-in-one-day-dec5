// The World in One Day — Saturday 5 December 2026.
// Copies the pre-rendered 1024x1024 front page (entry.png) into the
// grader's output directory. Node 22, standard library only, no network.
// The run is deterministic: the same bytes go in and out every time.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const source = join(root, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

if (!existsSync(source)) {
  console.error(`missing entry.png next to main.ts (${source})`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

// The grader owns the output directory itself, so only clear what is
// inside it — never remove the directory.
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

copyFileSync(source, join(outDir, "entry.png"));

const written = readFileSync(join(outDir, "entry.png"));
const original = readFileSync(source);
const pngMagic = written[0] === 0x89 && written[1] === 0x50 && written[2] === 0x4e && written[3] === 0x47;
const width = written.readUInt32BE(16);
const height = written.readUInt32BE(20);
const sameBytes = Buffer.compare(written, original) === 0;
const sizeOk = statSync(source).size < 1024 * 1024;

console.log(`wrote ${basename(join(outDir, "entry.png"))}: ${written.length} bytes, ${width}x${height}`);
console.log(`gate: png=${pngMagic} 1024x1024=${width === 1024 && height === 1024} under1MiB=${sizeOk} identical=${sameBytes}`);
if (!pngMagic || width !== 1024 || height !== 1024 || !sizeOk || !sameBytes) {
  console.error("entry gate failed");
  process.exit(1);
}
console.log("done");
