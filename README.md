# RL-daterbase

Public database for [KingMod](https://github.com/edparkey-commits/RL-daterbase): item and title
metadata, paint and rarity lists, previews, UI texture packs, Lua extensions and client releases.

Latest client: **2026.11.30.0002**. Previous release notes are in the [changelog](CHANGELOG.md).

Download [KingMod Setup](https://raw.githubusercontent.com/edparkey-commits/RL-daterbase/main/releases/KingMod-Setup-2026.11.30.0002.exe)
to install the current client. Setup has separate Reinstall and Update actions. Update is only
offered for a newer release; new update notices appear inside KingMod.

[KingMod Catalog Images](https://raw.githubusercontent.com/edparkey-commits/RL-daterbase/main/KingMod-Catalog-Images.exe)
exports item previews from your local game installation.

## What is in here

| Path | Contents |
| --- | --- |
| `items.json`, `titles.json`, `paints.json`, `rarities.json` | Core item and title metadata |
| `catalogs/*.json` | Per-category catalogs — skins, wheels, toppers, banners, goals, anthems |
| `images/*.png` | Item previews, referenced by the catalogs |
| `patches/*-github.json` | Texture pack indexes (balls, boosts, cars, decals, UI themes) |
| `plugins/v3/index.json` | Extension catalogue: name, version, per-file sha256 and byte count |
| `plugins/v3/<name>/` | Extension payloads (`.kme`) |
| `news/news.json` | News and release feed, newest first |
| `releases/latest.json` | Current client manifest — version, notes, url, sha256, setup |
| `releases/*.zip`, `releases/*.exe` | Current client archive and installer |
| `tools/` | Publishing and verification scripts |

Only the current client release is kept in `releases/`. Publishing a new one automatically
removes the previous binaries.

## Publishing

Everything is driven by Node — no dependencies, no install step.

```bat
rem new client release
Publish-Release.bat --version 2026.12.05.0001 --zip C:\build\KingMod.zip ^
    --setup C:\build\KingMod-Setup.exe --notes-file C:\build\notes.md

rem rebuild the extension index after adding or changing a plugin
node tools\build-plugin-index.mjs

rem a news post
node tools\publish-news.mjs --title "Crate spawning is back" --tag release

rem check the database before pushing
node tools\verify-database.mjs

rem commit and push
Publish.bat "Release 2026.12.05.0001"
```

See [PUBLISHING.md](PUBLISHING.md) for the full workflow, including how to add a plugin.

## Custom UI Changer

Open **Textures → Game UI** in KingMod to preview and apply a pack. The collection contains 40
custom packs plus the default interface, including Galaxy, Voxel Kingdom, Manga Midnight,
Dungeon Forge, Candy Circuit, Holo Station and KingMod Carbon.

The [UI catalogue](patches/ui-themes-github.json) uses UI format 2 for high-resolution backgrounds
and pixel-shaped controls. Older clients keep their bundled themes.

Close Rocket League before applying a theme. You can restore the original interface from the same
page.

## Notes

Original texture authors, descriptions and licence terms are preserved inside each archive.
Match Tools and Opponent/Player Boost are not part of this catalogue. Existing local plugin
settings are not stored here.

Every checksum in this repository is generated from the bytes on disk by
`tools/build-plugin-index.mjs` and `tools/publish-release.mjs`, so a published file and its
recorded hash cannot drift apart.
