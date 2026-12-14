import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const ROOT_DIR = dirname(fileURLToPath(import.meta.url));

function resolveOutputDir(argv: string[], env: NodeJS.ProcessEnv): string {
  let flagOut: string | undefined;
  const positionals: string[] = [];
  const args = argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--output' || arg === '--out') {
      if (i + 1 < args.length) {
        flagOut = args[i + 1];
        i += 1;
      }
    } else if (arg.startsWith('--output=')) {
      flagOut = arg.slice('--output='.length);
    } else if (arg.startsWith('--out=')) {
      flagOut = arg.slice('--out='.length);
    } else if (!arg.startsWith('-')) {
      positionals.push(arg);
    }
  }
  const positionalOut = positionals.length > 0 ? positionals[positionals.length - 1] : undefined;
  const chosen = flagOut || positionalOut || env.MAKEFUN_OUTPUT_DIR || env.OUTPUT_DIR || '/output';
  return resolve(chosen);
}

const OUT_DIR = resolveOutputDir(process.argv, process.env);

const GAME_SRC_DIR = join(ROOT_DIR, 'game');
const SCREENSHOTS_SRC_DIR = join(ROOT_DIR, 'screenshots');

function assertValidEntryInputs(): void {
  const indexPath = join(GAME_SRC_DIR, 'index.html');
  if (!existsSync(indexPath) || !statSync(indexPath).isFile()) {
    throw new Error(`Missing required entry file: ${indexPath}`);
  }
  if (!existsSync(SCREENSHOTS_SRC_DIR) || !statSync(SCREENSHOTS_SRC_DIR).isDirectory()) {
    throw new Error(`Missing required screenshots directory: ${SCREENSHOTS_SRC_DIR}`);
  }
  const imageFiles = readdirSync(SCREENSHOTS_SRC_DIR).filter((name) => {
    const ext = extname(name).toLowerCase();
    return ext === '.png' || ext === '.jpg' || ext === '.jpeg';
  });
  if (imageFiles.length < 3 || imageFiles.length > 4) {
    throw new Error(`Expected 3 or 4 screenshots in ${SCREENSHOTS_SRC_DIR}, found ${imageFiles.length}`);
  }
}

function stageOutputDirectory(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  const sameAsRoot = resolve(OUT_DIR) === resolve(ROOT_DIR);
  if (sameAsRoot) {
    const dossierTarget = join(OUT_DIR, 'dossier.json');
    if (existsSync(dossierTarget)) {
      rmSync(dossierTarget, { force: true });
    }
    return;
  }
  for (const entry of ['game', 'screenshots', 'dossier.json']) {
    const target = join(OUT_DIR, entry);
    if (existsSync(target)) {
      rmSync(target, { recursive: true, force: true });
    }
  }
  cpSync(GAME_SRC_DIR, join(OUT_DIR, 'game'), { recursive: true, force: true });
  cpSync(SCREENSHOTS_SRC_DIR, join(OUT_DIR, 'screenshots'), { recursive: true, force: true });
}

assertValidEntryInputs();
stageOutputDirectory();

const dossierBytes = buildDossier(OUT_DIR, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(OUT_DIR, 'dossier.json'), dossierBytes);
