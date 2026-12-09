import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { checkReleaseArtifacts, releaseLibraries } from './check-release-artifacts.mjs';

function git(root, args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
}

function releasePlan(root, base) {
  const directory = mkdtempSync(join(tmpdir(), 'domfx-release-plan-'));
  const output = join(directory, 'plan.json');
  try {
    execFileSync('pnpm', ['exec', 'changeset', 'status', '--since', base, '--output', output], {
      cwd: root,
      encoding: 'utf8',
      timeout: 30_000,
      stdio: 'pipe',
    });
    return JSON.parse(readFileSync(output, 'utf8'));
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

function changedPublishablePackages(root, base) {
  const changed = git(root, ['diff', '--name-only', base, '--']);
  const packages = new Map(Object.values(releaseLibraries).map((name) => [name, []]));
  for (const path of changed.split('\n').filter(Boolean)) {
    if (path === 'LICENSE') {
      for (const files of packages.values()) {
        files.push(path);
      }
      continue;
    }
    for (const [directory, name] of Object.entries(releaseLibraries)) {
      if (!path.startsWith(`${directory}/`)) {
        continue;
      }
      const relative = path.slice(directory.length + 1);
      if (
        relative.startsWith('tests/') ||
        relative.includes('.test.') ||
        relative.startsWith('playwright.')
      ) {
        continue;
      }
      packages.get(name).push(path);
    }
  }
  return packages;
}

const prereleasePattern = /^(\d+)\.(\d+)\.(\d+)-([a-z]+)\.(\d+)$/;

/**
 * The next prerelease after `from`: the same base and tag with the number raised by one,
 * or a higher base or later tag starting at 0, such as `0.1.0-alpha.2` → `1.0.0-beta.0`.
 */
function nextPrerelease(from, to) {
  const previous = from.match(prereleasePattern);
  const next = to.match(prereleasePattern);
  if (!previous || !next) {
    return false;
  }
  const order = [1, 2, 3]
    .map((index) => Number(next[index]) - Number(previous[index]))
    .find((difference) => difference !== 0);
  if (order === undefined && next[4] === previous[4]) {
    return Number(next[5]) === Number(previous[5]) + 1;
  }
  const later = order === undefined ? next[4] > previous[4] : order > 0;
  return later && Number(next[5]) === 0;
}

function preparedRelease(root, base, directory, files) {
  const manifestPath = `${directory}/package.json`;
  const changelogPath = `${directory}/CHANGELOG.md`;
  if (files.length !== 2 || !files.includes(manifestPath) || !files.includes(changelogPath)) {
    return false;
  }
  const previous = JSON.parse(git(root, ['show', `${base}:${manifestPath}`]));
  const current = JSON.parse(readFileSync(join(root, manifestPath), 'utf8'));
  if (!nextPrerelease(previous.version, current.version)) {
    return false;
  }
  const changelog = readFileSync(join(root, changelogPath), 'utf8');
  return (
    isDeepStrictEqual({ ...current, version: previous.version }, previous) &&
    changelog.startsWith(`# ${current.name}\n\n## ${current.version}\n`)
  );
}

/** Read-only PR release preflight matching CI's base-relative Changesets policy. */
export function releasePlanPreflight(root = '.', base, options = {}) {
  assert.ok(base, 'provide an explicit PR base, for example origin/main');
  const plan = releasePlan(root, base);
  const releases = new Set(
    plan.releases.filter(({ type }) => type !== 'none').map(({ name }) => name),
  );
  const changedPackages = changedPublishablePackages(root, base);
  const preparedReleases = Object.entries(releaseLibraries)
    .filter(([directory, name]) =>
      preparedRelease(root, base, directory, changedPackages.get(name)),
    )
    .map(([, name]) => name);
  const prepared = new Set(preparedReleases);
  const omitted = [...changedPackages]
    .filter(([name, files]) => files.length > 0 && !releases.has(name) && !prepared.has(name))
    .map(([name, files]) => `${name}: ${files.join(', ')}`);
  assert.equal(
    omitted.length,
    0,
    `release plan omits changed publishable inputs:\n${omitted.join('\n')}`,
  );
  (options.artifactCheck ?? checkReleaseArtifacts)(root);
  return { ...plan, preparedReleases };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  assert.equal(process.argv[2], '--base', 'usage: release-pr-preflight.mjs --base <base-ref>');
  assert.ok(process.argv[3], 'usage: release-pr-preflight.mjs --base <base-ref>');
  const plan = releasePlanPreflight('.', process.argv[3]);
  console.log(
    `Release PR preflight passed for ${process.argv[3]}; ${plan.releases.filter(({ type }) => type !== 'none').length} pending package releases; ${plan.preparedReleases.length} prepared packages.`,
  );
}
