import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

// Resolve the bookshop beside this entrypoint even when the grader starts in /.
const sourceRoot = fileURLToPath(new URL('.', import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
mkdirSync(destination, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(sourceRoot, folder), join(destination, folder), { recursive: true });
}
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const dossier = buildDossier(destination, limits);
writeFileSync(join(destination, 'dossier.json'), dossier);
console.log('Bookshop dossier written with the shipped game and browser screenshots.');
