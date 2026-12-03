// BLACKOUT: Censor's Desk — Node 22 entrypoint for make.fun word game bounty.
// Packages static offline game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (default /output)
// and generates canonical dossier.json via vendor/makefun-game.ts.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const PROJECT_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function mirrorDirectorySorted(srcDir: string, dstDir: string): void {
  mkdirSync(dstDir, { recursive: true, mode: 0o755 });
  const items = readdirSync(srcDir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  for (const item of items) {
    if (item.name.startsWith('.')) continue;
    const fromPath = join(srcDir, item.name);
    const toPath = join(dstDir, item.name);
    if (item.isDirectory()) {
      mirrorDirectorySorted(fromPath, toPath);
    } else if (item.isFile()) {
      writeFileSync(toPath, readFileSync(fromPath), { mode: 0o644 });
    }
  }
}

function handInGame(): void {
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true, mode: 0o755 });
  }

  mirrorDirectorySorted(join(PROJECT_ROOT, 'game'), join(OUTPUT_DIR, 'game'));

  const screenshotsDir = join(PROJECT_ROOT, 'screenshots');
  if (existsSync(screenshotsDir)) {
    mirrorDirectorySorted(screenshotsDir, join(OUTPUT_DIR, 'screenshots'));
  } else {
    mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true, mode: 0o755 });
  }

  try {
    const dossier = buildDossier(OUTPUT_DIR, GATE_CAPS);
    writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier, { mode: 0o644 });
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`BLACKOUT dossier validation failed (${error.limit ?? 'gate'}): ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }
}

handInGame();
