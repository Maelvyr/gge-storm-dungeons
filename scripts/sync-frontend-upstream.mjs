#!/usr/bin/env node
// Merge the upstream official frontend into apps/web-next with a 3-way merge.
// Our local changes are preserved; upstream changes are applied per file.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const ROOT = path.resolve(import.meta.dirname, '..');
const CACHE = path.join(ROOT, '.cache', 'gge-tracker-upstream');
const SNAPSHOTS = path.join(ROOT, '.cache', 'gge-tracker-snapshots');
const CONFIG_PATH = path.join(ROOT, 'frontend-upstream.json');
const SKIP = new Set(['node_modules', 'dist', '.angular', '.git']);
const args = process.argv.slice(2);
const apply = args.includes('--apply');
const refIndex = args.indexOf('--ref');
const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const targetRef = refIndex >= 0 ? args[refIndex + 1] : config.ref;

if (!targetRef) {
  console.error('Usage: node scripts/sync-frontend-upstream.mjs --ref <upstream-commit> [--apply]');
  process.exit(1);
}

const run = (cmd, cmdArgs, options = {}) =>
  execFileSync(cmd, cmdArgs, { cwd: ROOT, encoding: options.encoding ?? 'utf8', stdio: options.stdio ?? 'pipe', ...options });

function ensureRepo() {
  if (fs.existsSync(path.join(CACHE, '.git'))) {
    try {
      run('git', ['-C', CACHE, 'fetch', '--quiet', 'origin']);
    } catch {
      // A shallow fetch of the exact ref below may still work.
    }
    return;
  }
  if (fs.existsSync(CACHE)) fs.rmSync(CACHE, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(CACHE), { recursive: true });
  console.log(`Cloning ${config.repo} into the update cache...`);
  run('git', ['clone', '--filter=blob:none', '--no-checkout', '--quiet', config.repo, CACHE]);
}

function snapshot(ref) {
  const destination = path.join(SNAPSHOTS, ref);
  const marker = path.join(destination, '.complete');
  if (fs.existsSync(marker)) return path.join(destination, config.frontendPath);
  fs.rmSync(destination, { recursive: true, force: true });
  fs.mkdirSync(destination, { recursive: true });
  console.log(`Extracting ${ref}...`);
  try {
    run('git', ['-C', CACHE, 'fetch', '--quiet', '--depth=1', 'origin', ref]);
  } catch {
    run('git', ['-C', CACHE, 'fetch', '--quiet', 'origin']);
  }
  const archive = run('git', ['-C', CACHE, 'archive', ref, config.frontendPath], {
    encoding: 'buffer',
    maxBuffer: 512 * 1024 * 1024,
  });
  const tarball = path.join(destination, 'source.tar');
  fs.writeFileSync(tarball, archive);
  execFileSync('tar', ['-xf', tarball, '-C', destination]);
  fs.rmSync(tarball);
  fs.writeFileSync(marker, 'ok\n');
  return path.join(destination, config.frontendPath);
}

function walk(directory, relative = '') {
  if (!fs.existsSync(directory)) return [];
  const result = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const next = path.join(relative, entry.name);
    if (entry.isDirectory()) result.push(...walk(path.join(directory, entry.name), next));
    else result.push(next);
  }
  return result;
}

function readIfExists(file) {
  return fs.existsSync(file) ? fs.readFileSync(file) : null;
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

ensureRepo();
const baseRoot = snapshot(config.ref);
const nextRoot = snapshot(targetRef);
const oursRoot = path.join(ROOT, config.targetPath);
const changed = [];
const conflicts = [];
const tempRoot = path.join(SNAPSHOTS, `.merge-${process.pid}`);
fs.mkdirSync(tempRoot, { recursive: true });

for (const relative of walk(nextRoot)) {
  const baseFile = path.join(baseRoot, relative);
  const nextFile = path.join(nextRoot, relative);
  const oursFile = path.join(oursRoot, relative);
  const base = readIfExists(baseFile);
  const next = fs.readFileSync(nextFile);
  const ours = readIfExists(oursFile);

  if (!ours) {
    changed.push(relative);
    if (apply) write(oursFile, next);
    continue;
  }
  if (base && ours.equals(base)) {
    if (!next.equals(base)) {
      changed.push(relative);
      if (apply) write(oursFile, next);
    }
    continue;
  }
  if (base && next.equals(base)) continue;

  const baseTmp = path.join(tempRoot, 'base');
  const oursTmp = path.join(tempRoot, 'ours');
  const nextTmp = path.join(tempRoot, 'next');
  write(baseTmp, base ?? Buffer.alloc(0));
  write(oursTmp, ours);
  write(nextTmp, next);

  const merged = execFileSync('git', ['merge-file', '-p', oursTmp, baseTmp, nextTmp], {
    encoding: 'utf8',
    maxBuffer: 512 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (merged.includes('<<<<<<<') || merged.includes('>>>>>>>')) {
    conflicts.push(relative);
  } else {
    changed.push(relative);
    if (apply) write(oursFile, merged);
  }
}

fs.rmSync(tempRoot, { recursive: true, force: true });
console.log(`\nBase:   ${config.ref}`);
console.log(`Target: ${targetRef}`);
console.log(`Changed/copied: ${changed.length}`);
for (const file of changed.slice(0, 30)) console.log(`  + ${file}`);
if (changed.length > 30) console.log(`  ... and ${changed.length - 30} more`);
if (conflicts.length) {
  console.log(`\nConflicts: ${conflicts.length}`);
  for (const file of conflicts) console.log(`  ! ${file}`);
  process.exitCode = 1;
} else if (apply && targetRef !== config.ref) {
  config.ref = targetRef;
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
  console.log(`\nPinned upstream updated to ${targetRef}.`);
}
if (!apply) console.log('\nDry run. Re-run with --apply to write changes.');
