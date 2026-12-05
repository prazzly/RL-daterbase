// Shared helpers for the RL-daterbase publishing tools.
// Kept dependency-free so the repo works from a bare Node install.

import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readFile, writeFile, mkdir, stat, readdir } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TOOLS_DIR = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = dirname(TOOLS_DIR);

export const REPO_SLUG = 'edparkey-commits/RL-daterbase';
export const REPO_BRANCH = 'main';
export const RAW_BASE = `https://raw.githubusercontent.com/${REPO_SLUG}/${REPO_BRANCH}`;
export const REPO_URL = `https://github.com/${REPO_SLUG}`;

export function repoPath(...parts) {
    return join(REPO_ROOT, ...parts);
}

/** Repo-relative path with forward slashes, so URLs stay portable. */
export function toPosix(path) {
    return relative(REPO_ROOT, path).split(sep).join('/');
}

export function rawUrl(...parts) {
    return `${RAW_BASE}/${toPosix(repoPath(...parts))}`;
}

export async function readJson(relPath, fallback = undefined) {
    try {
        return JSON.parse(await readFile(repoPath(relPath), 'utf8'));
    } catch (error) {
        if (error.code === 'ENOENT' && fallback !== undefined) return fallback;
        throw new Error(`${relPath}: ${error.message}`);
    }
}

export async function writeJson(relPath, value) {
    const target = repoPath(relPath);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

export async function writeText(relPath, text) {
    const target = repoPath(relPath);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, text, 'utf8');
}

export async function readText(relPath, fallback = undefined) {
    try {
        return await readFile(repoPath(relPath), 'utf8');
    } catch (error) {
        if (error.code === 'ENOENT' && fallback !== undefined) return fallback;
        throw new Error(`${relPath}: ${error.message}`);
    }
}

export async function exists(relPath) {
    try {
        await stat(repoPath(relPath));
        return true;
    } catch {
        return false;
    }
}

export async function fileSize(relPath) {
    return (await stat(repoPath(relPath))).size;
}

/** Streaming hash — never loads a 60 MB release into memory. */
export function sha256File(path) {
    return new Promise((resolve, reject) => {
        const hash = createHash('sha256');
        const stream = createReadStream(path);
        stream.on('error', reject);
        stream.on('data', (chunk) => hash.update(chunk));
        stream.on('end', () => resolve(hash.digest('hex')));
    });
}

/** Recursively list files under a repo-relative directory. */
export async function walk(relDir, options = {}) {
    const { skipDirs = new Set(), skipFiles = new Set() } = options;
    const root = repoPath(relDir);
    const found = [];

    async function visit(current) {
        let entries;
        try {
            entries = await readdir(current, { withFileTypes: true });
        } catch {
            return;
        }
        entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
        for (const entry of entries) {
            const full = join(current, entry.name);
            if (entry.isDirectory()) {
                if (skipDirs.has(entry.name)) continue;
                await visit(full);
            } else if (entry.isFile()) {
                if (skipFiles.has(entry.name)) continue;
                found.push(full);
            }
        }
    }

    await visit(root);
    return found;
}

export function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    const units = ['KB', 'MB', 'GB'];
    let value = bytes / 1024;
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
        value /= 1024;
        unit += 1;
    }
    return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[unit]}`;
}

/** Version strings are YYYY.MM.DD.NNNN; lexical order == release order. */
export function assertVersion(version) {
    if (!/^\d{4}\.\d{2}\.\d{2}\.\d{4}$/.test(version)) {
        throw new Error(`version must look like 2026.11.30.0002, got "${version}"`);
    }
    return version;
}

export function parseArgs(argv) {
    const out = { _: [] };
    for (let index = 0; index < argv.length; index += 1) {
        const token = argv[index];
        if (!token.startsWith('--')) {
            out._.push(token);
            continue;
        }
        const key = token.slice(2);
        const next = argv[index + 1];
        if (next === undefined || next.startsWith('--')) {
            out[key] = true;
        } else {
            out[key] = next;
            index += 1;
        }
    }
    return out;
}

export function log(prefix, message) {
    console.log(`[${prefix}] ${message}`);
}
