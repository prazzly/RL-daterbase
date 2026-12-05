// Publishes a new client release into the database repo.
//
// Copies the client archive and setup executable into releases/, computes
// sha256 and byte counts, writes the per-version manifest plus latest.json,
// prepends the notes to CHANGELOG.md, refreshes the README version line, and
// removes the previous release binaries (this repo keeps only the current one).
//
// Usage:
//   node tools/publish-release.mjs \
//     --version 2026.12.05.0001 \
//     --zip   C:\build\KingMod-2026.12.05.0001.zip \
//     --setup C:\build\KingMod-Setup-2026.12.05.0001.exe \
//     --exe   C:\build\KingMod.exe \
//     --notes-file C:\build\notes.md
//
//   --notes "inline text"   instead of --notes-file
//   --dry-run               compute and print, write nothing

import { copyFile, readdir, rm, stat } from 'node:fs/promises';
import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import {
    assertVersion, formatBytes, log, parseArgs,
    readText, repoPath, sha256File, writeJson, writeText,
} from './lib.mjs';

const RAW_BASE = 'https://raw.githubusercontent.com/prazzly/RL-daterbase/main';

const args = parseArgs(process.argv.slice(2));
const version = assertVersion(args.version || '');
const dryRun = Boolean(args['dry-run']);

async function inspect(label, supplied) {
    if (!supplied || supplied === true) return null;
    const info = await stat(supplied).catch(() => null);
    if (!info || !info.isFile()) throw new Error(`--${label} is not a file: ${supplied}`);
    return {
        source: supplied,
        bytes: info.size,
        sha256: await sha256File(supplied),
    };
}

const clientZip = await inspect('zip', args.zip);
if (!clientZip) throw new Error('--zip is required');
const setup = await inspect('setup', args.setup);
const clientExe = await inspect('exe', args.exe);

const notes = typeof args.notes === 'string'
    ? args.notes
    : (typeof args['notes-file'] === 'string'
        ? await readFile(args['notes-file'], 'utf8')
        : '');

if (!notes.trim()) {
    throw new Error('no release notes: pass --notes "..." or --notes-file <path>');
}

const zipName = `KingMod-${version}.zip`;
const setupName = setup ? `KingMod-Setup-${version}.exe` : null;

if (!dryRun) {
    await copyFile(clientZip.source, repoPath('releases', zipName));
    log('release', `copied ${zipName} (${formatBytes(clientZip.bytes)})`);
    if (setup) {
        await copyFile(setup.source, repoPath('releases', setupName));
        log('release', `copied ${setupName} (${formatBytes(setup.bytes)})`);
    }
}

const manifest = {
    version,
    notes: notes.trim(),
    url: `${RAW_BASE}/releases/${zipName}`,
    sha256: clientZip.sha256,
    bytes: clientZip.bytes,
};

if (setup) {
    manifest.setup_url = `${RAW_BASE}/releases/${setupName}`;
    manifest.setup_sha256 = setup.sha256;
    manifest.setup_bytes = setup.bytes;
}
if (clientExe) {
    manifest.exe_sha256 = clientExe.sha256;
}

if (dryRun) {
    log('release', 'dry run - nothing written');
    console.log(JSON.stringify(manifest, null, 2));
    process.exit(0);
}

await writeJson(`releases/KingMod-${version}.json`, manifest);
await writeJson('releases/latest.json', manifest);
log('release', `wrote releases/KingMod-${version}.json and releases/latest.json`);

// Only the current client stays in releases/. A versioned client zip or a
// versioned setup exe is a release and gets pruned; anything else in the
// folder (the database updater, changelog notes) is a standing artifact and
// stays put, otherwise a publish silently deletes a download people link to.
const keep = new Set([zipName, setupName].filter(Boolean));
const versionedClient = /^KingMod-\d{4}\.\d{2}\.\d{2}\.\d{4}\.zip$/i;
const versionedSetup = /^KingMod-Setup-\d{4}\.\d{2}\.\d{2}\.\d{4}\.exe$/i;
let pruned = 0;
for (const entry of await readdir(repoPath('releases'))) {
    if (keep.has(entry)) continue;
    if (!versionedClient.test(entry) && !versionedSetup.test(entry)) continue;
    await rm(repoPath('releases', entry), { force: true });
    log('release', `pruned releases/${entry}`);
    pruned += 1;
}
if (pruned === 0) log('release', 'nothing to prune');

await updateChangelog(notes.trim());
await updateReadme();

log('release', `done - ${version}`);

async function updateChangelog(body) {
    const path = 'CHANGELOG.md';
    const previous = await readText(path, '');
    if (previous.startsWith(body.slice(0, 60))) {
        log('changelog', 'notes already at the top, leaving it alone');
        return;
    }
    await writeText(path, `${body}\n\n${previous}`);
    log('changelog', 'prepended release notes');
}

async function updateReadme() {
    const path = 'README.md';
    const text = await readText(path, null);
    if (text === null) {
        log('readme', 'no README.md, skipping');
        return;
    }
    let next = text.replace(/\*\*\d{4}\.\d{2}\.\d{2}\.\d{4}\*\*/, `**${version}**`);
    if (setupName) {
        next = next.replace(
            /\[KingMod Setup\]\([^)]+\)/,
            `[KingMod Setup](${RAW_BASE}/releases/${setupName})`,
        );
    }
    if (next === text) {
        log('readme', 'nothing to update');
        return;
    }
    await writeText(path, next);
    log('readme', 'refreshed version and setup link');
}
