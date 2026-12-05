// Rebuilds plugins/v3/index.json from the plugin folders on disk.
//
// The .kme payloads are encrypted, so display metadata (name, author,
// description, version) cannot be read back out of them. That metadata lives
// in plugins/v3/sources.json, which you edit by hand when you add or bump a
// plugin. Everything a client actually verifies — path, byte count and
// sha256 — is computed here so it can never drift from the files.
//
// Usage:
//   node tools/build-plugin-index.mjs
//   node tools/build-plugin-index.mjs --check    (exit 1 if the index is stale)

import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import {
    exists, fileSize, formatBytes, log, readJson, repoPath,
    sha256File, toPosix, walk, writeJson, parseArgs,
} from './lib.mjs';

const PLUGIN_ROOT = 'plugins/v3';
const INDEX_PATH = 'plugins/v3/index.json';
const SOURCES_PATH = 'plugins/v3/sources.json';

async function pluginFolders() {
    const entries = await readdir(repoPath(PLUGIN_ROOT), { withFileTypes: true });
    return entries
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

async function buildEntry(folder, metadata) {
    const relFolder = `${PLUGIN_ROOT}/${folder}`;
    if (!(await exists(`${relFolder}/plugin.toml.kme`))) {
        throw new Error(`${relFolder}: missing plugin.toml.kme, not a plugin folder`);
    }

    const files = await walk(relFolder, { skipFiles: new Set(['.DS_Store', 'Thumbs.db']) });
    const manifest = [];
    for (const file of files) {
        manifest.push({
            path: toPosix(file),
            bytes: await fileSize(toPosix(file)),
            sha256: await sha256File(file),
        });
    }
    manifest.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));

    const required = ['name', 'author', 'version_number', 'short_description'];
    for (const key of required) {
        if (!metadata[key]) {
            throw new Error(`${SOURCES_PATH}: "${folder}" is missing "${key}"`);
        }
    }

    return {
        plugin_id: metadata.plugin_id || folder.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: metadata.name,
        author: metadata.author,
        version_number: metadata.version_number,
        short_description: metadata.short_description,
        ...(metadata.homepage ? { homepage: metadata.homepage } : {}),
        folder: relFolder,
        runtime: metadata.runtime || 'aes256gcm-lua54',
        minimum_app_version: metadata.minimum_app_version || '2026.10.20.0004',
        files: manifest,
    };
}

const args = parseArgs(process.argv.slice(2));
const sources = await readJson(SOURCES_PATH, {});
const folders = await pluginFolders();

const missing = folders.filter((folder) => !sources[folder]);
if (missing.length) {
    log('plugins', `${missing.length} folder(s) have no metadata entry in ${SOURCES_PATH}:`);
    for (const folder of missing) log('plugins', `  - ${folder}`);
    log('plugins', 'add them before the index can be built.');
    process.exit(1);
}

const index = [];
for (const folder of folders) {
    index.push(await buildEntry(folder, sources[folder]));
}

const serialised = `${JSON.stringify(index, null, 2)}\n`;
const current = await exists(INDEX_PATH) ? await readFileText(INDEX_PATH) : '';

if (args.check) {
    if (current !== serialised) {
        log('plugins', `${INDEX_PATH} is stale - run node tools/build-plugin-index.mjs`);
        process.exit(1);
    }
    log('plugins', `${INDEX_PATH} is up to date (${index.length} plugins)`);
    process.exit(0);
}

await writeJson(INDEX_PATH, index);

const totalBytes = index.reduce(
    (sum, plugin) => sum + plugin.files.reduce((inner, file) => inner + file.bytes, 0),
    0,
);
log('plugins', `wrote ${INDEX_PATH}: ${index.length} plugins, ` +
    `${index.reduce((sum, plugin) => sum + plugin.files.length, 0)} files, ${formatBytes(totalBytes)}`);

async function readFileText(relPath) {
    const { readFile } = await import('node:fs/promises');
    return readFile(repoPath(relPath), 'utf8');
}
