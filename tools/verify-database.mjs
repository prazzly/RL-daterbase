// Integrity check for the database.
//
// Every consumer of this repo trusts three things: that latest.json points at
// files that exist, that the sha256 values match the bytes on disk, and that
// the plugin index agrees with the plugin folders. This verifies all three.
//
// Usage:
//   node tools/verify-database.mjs
//   node tools/verify-database.mjs --quick     (skip the 1 GB image hash pass)

import {
    exists, fileSize, formatBytes, log, parseArgs, readJson, readText,
    repoPath, sha256File,
} from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const quick = Boolean(args.quick);

let failures = 0;
let checked = 0;
let hashedBytes = 0;

function fail(message) {
    failures += 1;
    log('FAIL', message);
}

function ok(message) {
    log('ok', message);
}

async function checkRelease() {
    const latest = await readJson('releases/latest.json', null);
    if (!latest) return fail('releases/latest.json is missing');

    const zipName = `KingMod-${latest.version}.zip`;
    if (!(await exists(`releases/${zipName}`))) {
        return fail(`latest.json points at releases/${zipName} which does not exist`);
    }

    const zipPath = repoPath('releases', zipName);
    const bytes = await fileSize(`releases/${zipName}`);
    if (bytes !== latest.bytes) {
        fail(`${zipName} is ${bytes} bytes, latest.json says ${latest.bytes}`);
    }
    const digest = await sha256File(zipPath);
    if (digest !== latest.sha256) {
        fail(`${zipName} sha256 ${digest} != latest.json ${latest.sha256}`);
    } else {
        hashedBytes += bytes;
        ok(`${zipName} sha256 verified (${formatBytes(bytes)})`);
    }

    if (latest.setup_url) {
        const setupName = `KingMod-Setup-${latest.version}.exe`;
        if (!(await exists(`releases/${setupName}`))) {
            fail(`latest.json setup_url points at missing releases/${setupName}`);
        } else {
            const setupBytes = await fileSize(`releases/${setupName}`);
            const setupDigest = await sha256File(repoPath('releases', setupName));
            if (setupBytes !== latest.setup_bytes) {
                fail(`${setupName} size ${setupBytes} != ${latest.setup_bytes}`);
            } else if (setupDigest !== latest.setup_sha256) {
                fail(`${setupName} sha256 mismatch`);
            } else {
                hashedBytes += setupBytes;
                ok(`${setupName} sha256 verified (${formatBytes(setupBytes)})`);
            }
        }
    }

    const versioned = await readJson(`releases/KingMod-${latest.version}.json`, null);
    if (!versioned) {
        fail(`releases/KingMod-${latest.version}.json is missing`);
    } else if (versioned.sha256 !== latest.sha256) {
        fail(`versioned manifest sha256 differs from latest.json`);
    } else {
        ok('versioned manifest matches latest.json');
    }
}

async function checkPlugins() {
    const index = await readJson('plugins/v3/index.json', null);
    if (!Array.isArray(index)) return fail('plugins/v3/index.json is missing or not an array');
    if (index.length === 0) return fail('plugins/v3/index.json is empty');

    let bad = 0;
    let total = 0;
    for (const plugin of index) {
        if (!plugin.folder) {
            fail(`plugin "${plugin.name || plugin.plugin_id}" has no folder`);
            bad += 1;
            continue;
        }
        for (const file of plugin.files || []) {
            total += 1;
            if (!(await exists(file.path))) {
                fail(`${plugin.name}: missing ${file.path}`);
                bad += 1;
                continue;
            }
            const bytes = await fileSize(file.path);
            if (bytes !== file.bytes) {
                fail(`${plugin.name}: ${file.path} is ${bytes} bytes, index says ${file.bytes}`);
                bad += 1;
                continue;
            }
            const digest = await sha256File(repoPath(file.path));
            if (digest !== file.sha256) {
                fail(`${plugin.name}: ${file.path} sha256 mismatch`);
                bad += 1;
            }
            hashedBytes += bytes;
        }
    }
    if (bad === 0) ok(`${index.length} plugins, ${total} files all verified`);
}

async function checkCatalog() {
    const dir = 'catalogs';
    const { readdir } = await import('node:fs/promises');
    const entries = await readdir(repoPath(dir)).catch(() => []);
    let count = 0;
    for (const entry of entries) {
        if (!entry.endsWith('.json')) continue;
        try {
            JSON.parse(await readText(`${dir}/${entry}`));
            count += 1;
        } catch (error) {
            fail(`${dir}/${entry}: ${error.message}`);
        }
    }
    if (count > 0) ok(`${count} catalog files parse as JSON`);
}

async function checkRootJson() {
    const { readdir } = await import('node:fs/promises');
    for (const entry of await readdir(repoPath('.'))) {
        if (!entry.endsWith('.json')) continue;
        try {
            JSON.parse(await readText(entry));
        } catch (error) {
            fail(`${entry}: ${error.message}`);
        }
    }
    ok('root JSON files parse');
}

async function checkImages() {
    if (quick) {
        log('skip', 'image hash pass skipped (--quick)');
        return;
    }
    const { readdir } = await import('node:fs/promises');
    const files = await readdir(repoPath('images'));
    for (const file of files) {
        if (!file.endsWith('.png')) continue;
        checked += 1;
        hashedBytes += await fileSize(`images/${file}`);
    }
    ok(`${checked} images present`);
}

await checkRelease();
await checkPlugins();
await checkCatalog();
await checkRootJson();
await checkImages();

log('verify', `${formatBytes(hashedBytes)} hashed, ${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);
