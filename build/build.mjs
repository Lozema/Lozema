/* Builds everything with one command: node build/build.mjs [--web|--dotnet]
   Output goes to dist/ in each package. It is never committed. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv[2];
const banner = { js: '/* Lozema, MIT License */', css: '/* Lozema, MIT License. Fonts: SIL Open Font License 1.1 */' };

async function buildCore() {
  const dir = path.join(ROOT, 'src/Lozema.Core');
  const out = path.join(dir, 'dist');
  fs.rmSync(out, { recursive: true, force: true });
  const shared = { bundle: true, outdir: out, target: ['chrome120', 'firefox121', 'safari17'], banner, logLevel: 'warning' };
  await esbuild.build({ ...shared, entryPoints: { 'lozema-core': path.join(dir, 'index.css') }, minify: true, loader: { '.woff2': 'file' }, assetNames: 'fonts/[name]' });
  await esbuild.build({ ...shared, entryPoints: { 'lozema-core': path.join(dir, 'index.ts') }, format: 'esm', minify: true });
  for (const license of fs.readdirSync(path.join(dir, 'fonts')).filter(name => name.endsWith('-OFL.txt'))) fs.copyFileSync(path.join(dir, 'fonts', license), path.join(out, 'fonts', license));
  const web = path.join(ROOT, 'src/Lozema.AspNetCore/wwwroot');
  fs.rmSync(web, { recursive: true, force: true });
  fs.cpSync(out, web, { recursive: true });
}

if (only !== '--dotnet' && fs.existsSync(path.join(ROOT, 'src/Lozema.Core/index.css'))) await buildCore();
if (only !== '--web' && fs.existsSync(path.join(ROOT, 'Lozema.slnx'))) execFileSync('dotnet', ['build', 'Lozema.slnx', '-c', 'Release', '--nologo'], { cwd: ROOT, stdio: 'inherit' });
console.log('build: done');
