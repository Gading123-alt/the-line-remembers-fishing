// Hand-in program for The Line Remembers: copy game/ and screenshots/ into
// the output directory and write dossier.json with the kit's buildDossier,
// byte for byte as the gate rebuilds it. Node standard library only.
import { cpSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(out, { recursive: true });
for (const part of ["game", "screenshots"]) {
  const src = join(root, part);
  if (!existsSync(src)) throw new Error(`missing ${part}/ in repository`);
  cpSync(src, join(out, part), { recursive: true });
}
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`dossier.json written (${dossier.length} bytes)`);
