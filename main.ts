// main.ts — hands Gobble & Gone in (Node 22, standard library only).
// It copies this repo's game/ and screenshots/ beside this file into the
// output directory and writes dossier.json there with the vendored
// make.fun library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// /output is a mount point in the grader: this program empties only its
// contents, never the directory itself.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function emptyOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function handIn(): void {
  emptyOutputDir(out);
  cpSync(join(here, "game"), join(out, "game"), { recursive: true });
  mkdirSync(join(out, "screenshots"), { recursive: true });
  if (existsSync(join(here, "screenshots"))) {
    cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
  }
  // The scorer's own caps: only text_max_bytes shapes the bytes; the
  // others refuse an entry the scorer would refuse (more than 4
  // screenshots or one over 256 KiB; more than 993 files in game/ or
  // 48 MiB of game files in all, or a path under game/ over 1000 bytes).
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log(
    "Gobble & Gone handed in: " + out +
    " (dossier " + Buffer.byteLength(dossier) + " bytes)",
  );
}

handIn();
