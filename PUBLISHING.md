# Publishing

Three things live here: releases, news, and the extension catalogue. Each has a script, and each
script writes the checksums itself so nothing has to be kept in sync by hand.

Requires Node.js 18 or newer. Nothing needs installing.

```
tools/
  lib.mjs                 shared helpers
  publish-release.mjs     publish a client build
  publish-news.mjs        add, list or remove news posts
  build-plugin-index.mjs  rebuild plugins/v3/index.json from disk
  verify-database.mjs     check every checksum before pushing
```

---

## Publish a client release

```bat
Publish-Release.bat --version 2026.12.05.0001 ^
  --zip   C:\build\KingMod-2026.12.05.0001.zip ^
  --setup C:\build\KingMod-Setup-2026.12.05.0001.exe ^
  --exe   C:\build\KingMod.exe ^
  --notes-file C:\build\notes.md
```

What it does, in order:

1. Copies the archive to `releases/KingMod-<version>.zip`.
2. Copies the installer to `releases/KingMod-Setup-<version>.exe`.
3. Hashes both and writes `releases/KingMod-<version>.json`.
4. Writes `releases/latest.json`, which is what the client reads to find an update.
5. Deletes the previous `.zip` and `KingMod-Setup-*.exe` so only the current build is hosted.
6. Prepends the notes to `CHANGELOG.md`.
7. Refreshes the version and setup link in `README.md`.

| Flag | Required | Meaning |
| --- | --- | --- |
| `--version` | yes | `YYYY.MM.DD.NNNN`, validated |
| `--zip` | yes | client archive |
| `--setup` | no | installer; omit for a client-only release |
| `--exe` | no | packed client exe, stored as `exe_sha256` |
| `--notes` / `--notes-file` | yes | release notes, inline or a file |
| `--dry-run` | no | print the manifest, write nothing |

Notes keep their line breaks. They are stored in `latest.json` as a JSON string and shown in the
client's update prompt.

---

## Publish news

```bat
node tools\publish-news.mjs --title "Crate spawning is back" --body "Short summary." --tag release
node tools\publish-news.mjs --file C:\build\post.json
node tools\publish-news.mjs --list
node tools\publish-news.mjs --remove 3f2b1c8e-...
```

`news/news.json` holds up to 50 posts, newest first. `news/latest.json` always mirrors the newest
post for clients that only want one.

A post is:

```json
{
  "id": "uuid",
  "published_at": "2026-12-05T16:30:00.000Z",
  "title": "Crate spawning is back",
  "body": "Short summary.",
  "tags": ["release"],
  "version": "2026.12.05.0001",
  "url": "https://..."
}
```

Only `title` is required. `--file` accepts a partial post and fills in `id` and `published_at`
when they are missing.

---

## Add or update a plugin

Plugin payloads are AES-encrypted, so their display metadata cannot be read back out of them.
That metadata lives in `plugins/v3/sources.json` and is edited by hand.

1. Drop the plugin folder into `plugins/v3/<folder>/`. It must contain `plugin.toml.kme`.
2. Add an entry to `plugins/v3/sources.json` keyed by the folder name:

```json
{
  "MyPlugin": {
    "plugin_id": "a-stable-hex-id",
    "name": "My Plugin",
    "author": "you",
    "version_number": "1.0.0+km.20261205.1",
    "short_description": "One line describing what it does.",
    "runtime": "aes256gcm-lua54",
    "minimum_app_version": "2026.10.20.0004"
  }
}
```

3. Rebuild the index:

```bat
node tools\build-plugin-index.mjs
```

Every file under the folder is hashed and recorded automatically. If a folder has no metadata
entry, the build stops and names it rather than publishing a half-described plugin.

Use `node tools\build-plugin-index.mjs --check` in CI to fail when the committed index is stale.

---

## Verify before pushing

```bat
node tools\verify-database.mjs
```

It checks that:

- `releases/latest.json` points at files that exist;
- the release archive and installer match their recorded `sha256` and byte counts;
- the versioned release manifest agrees with `latest.json`;
- every plugin file in the index exists, matches its byte count and hash;
- every catalog and root JSON file parses.

Exit code is non-zero if anything fails. `--quick` skips the image pass.

---

## Commit and push

```bat
Publish.bat "Release 2026.12.05.0001"
```

That stages everything, commits with your message, and pushes to
`edparkey-commits/RL-daterbase` on `main`. Without a message it uses a timestamp.

First-time setup on a new machine:

```bat
git config --global user.name  "edparkey-commits"
git config --global user.email "edparkey-commits@users.noreply.github.com"
git config --global credential.helper manager
```

The first push asks for a GitHub username and a personal access token with `repo` scope as the
password. Windows Credential Manager stores it for later pushes.

---

## Why checksums are generated, never typed

Upstream `KingMod2008/rlDB` shipped an index where 255 of 257 plugin hashes did not match the bytes
in the repository — clients that validate a download would reject almost every extension. Every
hash here is computed from the file on disk at publish time, and `verify-database.mjs` re-checks it
before a push, so the same drift cannot happen.
