#!/usr/bin/env node
const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const MANIFEST_PATH = path.join(ROOT, 'mayday.json');

async function build() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
  console.log(`Building ${manifest.name} v${manifest.version}...`);

  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST, 'server'), { recursive: true });

  const entryPoint = path.join(ROOT, manifest.main || 'src/index.ts');
  await esbuild.build({
    entryPoints: [entryPoint],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: path.join(DIST, 'server', 'index.mjs'),
    alias: {
      '@mayday/sdk': path.join(ROOT, 'src', 'sdk.ts'),
      '@mayday/types': path.join(ROOT, 'src', 'sdk.ts'),
    },
    external: [
      'fs', 'path', 'os', 'crypto', 'util', 'events', 'stream', 'url',
      'http', 'https', 'net', 'child_process', 'worker_threads',
      'better-sqlite3', 'brain.js', 'gpu.js',
    ],
  });

  const distManifest = { ...manifest, main: 'server/index.mjs' };
  fs.writeFileSync(path.join(DIST, 'mayday.json'), JSON.stringify(distManifest, null, 2));

  const iconPath = path.join(ROOT, 'icon.png');
  if (fs.existsSync(iconPath)) fs.copyFileSync(iconPath, path.join(DIST, 'icon.png'));

  if (manifest.hasCep) {
    const cepSrc = path.join(ROOT, 'cep');
    if (fs.existsSync(cepSrc)) {
      fs.cpSync(cepSrc, path.join(DIST, 'cep'), { recursive: true });
    } else {
      console.warn('Warning: hasCep is true but no cep/ directory found');
    }
  }

  console.log(`Built to dist/ (${manifest.name} v${manifest.version})`);
}

build().catch((err) => { console.error('Build failed:', err); process.exit(1); });
