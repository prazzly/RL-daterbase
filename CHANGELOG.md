## KingMod 2026.12.17.0003

Fixed missing Garage button on the main menu

This build restores the Garage entry on the Rocket League main menu when KingMod is active.

Cause: the stock RootMenu only creates the Garage button when the game's Features data reports Garage as available, and that flag evaluates false with the current setup. The KingMod menu patch previously left the stock gate in place, so the button was never created.

Fix: the patched RootMenu now creates the Garage button unconditionally alongside the KingMod button, matching the stock layout and restoring the normal Garage entry. The menu patch revision was bumped to v17 so existing installations rebuild the menu automatically.

- No reinstall needed. Update to this build, close Rocket League, and let KingMod finish setup.

This update is required. Installed clients download it in the background, install after Rocket League is closed, and reopen on 2026.12.17.0003 by themselves.

---

## KingMod 2026.12.17.0002

Fixed "Saved game options" preparation error

This build fixes the preparation failure reported on 2026.12.17.0001:

`Saved game options: The target package has no 'ClearSkill' name entry`

Cause: the shared profile handler needs its script import names added to the package, but those names were only appended when a custom appearance style was selected. A stock TAGame.upk with only saved game options (arena colours, free-tier settings, no appearance style) skipped the name-table growth and then failed when the profile script looked up `ClearSkill`.

Fix: the profile import names are now added whenever the live profile handler is enabled, with or without an appearance style. Stock packages build and verify cleanly, and saved game options no longer fail preparation.

- No reinstall needed. Update to this build, close Rocket League, and let KingMod finish setup.

This update is required. Installed clients download it in the background, install after Rocket League is closed, and reopen on 2026.12.17.0002 by themselves.

---

## KingMod 2026.12.17.0001

Rocket League 261208 support

This build updates KingMod for the current Rocket League update, build 261208.8323.537086 (PrimeUpdate61).

- Game compatibility catalog now matches the 261208 stock packages, including all package fingerprints, bytecode hashes and guard references.
- Regenerated the native menu and HUD patch deltas from the current RootMenu.as and HudScreen.as stock, so the KingMod menu, garage and HUD apply cleanly on the new game build.
- Updated the PerCon loopback patch for the new ProjectX package.
- Added a stale-catalog guard: an older remote compatibility list can no longer replace the catalog compiled into the client.
- Retired the old start-screen patch so it no longer touches the new stock package.

This update is required. Installed clients download it in the background, install after Rocket League is closed, and reopen on 2026.12.17.0001 by themselves.

Restart KingMod after updating and open it before Rocket League so setup can finish.

---

## KingMod 2026.12.13.0001

Icons fixed on every tab

This build restores the real page icons that the previous release replaced with a placeholder star.

- Sidebar: Car styles, Inventory, Maps, Player and Settings each draw their own icon again.
- Inventory tabs: Items, Titles, Crates, Credits and Rocket Pass now show a matching icon instead of a star, and Sync inventory shows the refresh arrows.
- Toolbar: Save and the notification bell are back to the floppy disk and the bell.
- The icon font that ships inside KingMod is now the genuine Lucide 1.78.0 face with its full 2,434-glyph map. The previous package carried a substitute font that only covered part of the set, which is why tabs rendered the same symbol.
- A build-time check now fails the release if the icon map is empty, if the font is not the vendored Lucide face, or if any tab label has no icon, so this cannot ship broken again.

This update is required. Installed clients download it in the background, install after Rocket League is closed, and reopen on 2026.12.13.0001 by themselves.

Restart KingMod after updating and open it before Rocket League so setup can finish.

---

## KingMod 2026.12.12.0002

KingMod updates itself now

This build moves every installed copy onto one release channel and keeps it there.

- KingMod checks the official channel at launch and every 30 minutes. It downloads the new build in the background and installs it as soon as Rocket League is closed, then reopens on the new version by itself.
- This update is required. There is no "Not now" on the update card, and an installed client does not keep running an older build once the new one has been downloaded and verified.
- Automatic install no longer depends on the update preference. A portable copy that was never installed still asks once, then follows the same rule.
- Updates, catalogue files, UI themes and the game-compatibility list are read from prazzly/RL-daterbase and nothing else. Setup refuses any download whose address points somewhere other than that channel.
- Your settings, presets, licence key and spawned items survive the update. Only the client executable is replaced.
- A failed or interrupted download clears itself and retries on the next check instead of leaving KingMod stuck on an update that never finishes.

If you are still on 2026.12.07 or earlier, that build cannot be forced from the server side. It shows the update card once — press Update & Restart. Every release after this one installs without asking.

Restart KingMod after updating and open it before Rocket League so setup can finish.

---

## 2026.12.07.0002
Update loop
- Fixed "Update & Restart" reopening the same prompt. The installed client
  carried an older version number inside the executable than the release it
  shipped as, so it kept believing an update was still waiting and offered it
  again after every restart.
- The packaged build now reports the same version as the feed it downloads, so
  once the update installs the prompt retires instead of returning.
- Setup terminates only the client that lives inside the installation folder,
  re-scans for a copy that relaunches, then commits the update. A second
  KingMod installation elsewhere on the machine is never touched.

Premium licensing
- Licence checks answer on UDP 9091 again. The "Premium service is offline"
  error was a closed port, not an expired key.
- A key counts as unbound until its stored hardware ID is a full 64-character
  fingerprint, so a clean install claims it instead of being refused.

Updates
- The setup package reads its feed only from prazzly/RL-daterbase and rejects
  any download URL outside it.

KingMod 2026.12.07.0002

Update loop
- Fixed "Update & Restart" returning to the same prompt. The client keeps a
  helper copy of itself running; Setup waited the full 60 seconds for it,
  aborted, then relaunched the client, which immediately offered the same
  update again.
- Setup now terminates only the client that lives inside the installation
  folder, re-scans for any copy that restarts, then commits the update.
- A second KingMod installation elsewhere on the machine is never touched.

Premium licensing
- Licence checks answer on UDP 9091 again. The "Premium service is offline"
  error was a closed port, not an expired key.
- A key counts as unbound until its stored hardware ID is a full 64-character
  fingerprint, so a clean install claims it instead of being refused.

Updates
- The setup package reads its feed only from prazzly/RL-daterbase and rejects
  any download URL outside it.

KingMod 2026.12.07.0001

Premium licensing
- Fixed keys that stayed locked to an old machine and refused to activate a clean install. A key now counts as unbound until its stored hardware ID is a full 64-character fingerprint, so the first real client claims it.
- Restored the licence check on UDP 9091. The "Premium service is offline" error was a closed port, not an expired key.
- Event and free-tier clients authenticate through the same path, so a valid key always resolves to VALID instead of falling through to DENIED.

Updates
- The setup package now reads its feed only from prazzly/RL-daterbase and rejects any download URL outside it. Builds pointed at the retired KingMod2008 feed stop here.
- The install record refreshes itself on startup, so a manual client swap no longer makes Setup refuse a reinstall as a downgrade.

Discord
- !news status, !news setup [#channel], !news check and !news post now accept server admins and key generators, not only the bot owner.
- A refused command replies with the reason instead of failing silently.

KingMod now reads its items, titles, paints, rarities, game compatibility,
UI themes, extensions and client updates from prazzly/RL-daterbase.

- Items, titles, paints, rarities and the game compatibility list are fetched
  from the new database.
- The UI theme catalog and every theme download resolve to the new database,
  so theme previews and installs keep working.
- The client update channel points at the new database, so this release and
  every later one are picked up from there.
- Setup and the Discord release feed use the same source, so the release you
  download and the notes posted in Discord always match.
- Bundled fallback theme catalog rebuilt against the new database, so themes
  still resolve when the remote catalog cannot be reached.

Everything else behaves exactly as in the previous release. Restart KingMod
and Rocket League after updating, and open KingMod first so setup can finish.

Setup no longer stops at the first problem

This update makes setup finish what it can, and tells you exactly what it skipped.

- Every preparation step now runs on its own. If one feature cannot be prepared, Setup details names that feature and setup continues with the rest instead of stopping at 20%.
- Packages written by an older KingMod build are now recognised, restored to their verified original and rebuilt for this version automatically, so a leftover file from a previous release no longer blocks setup.
- Optional movies that are already original or unsupported are reported as preserved, never as installed.
- Credit spawner: add any amount to your local balance from the Credits tab and see it immediately.
- Spawned credits are real spendable currency, not a display number. Item Shop purchases and Rocket Pass premium and tier purchases are paid from that balance and complete normally.
- Items bought with spawned credits are recorded as owned, so the shop shows them as owned instead of purchasable again and they stay owned after a reconnect.
- Rocket Pass purchases are stored as bought tiers and a bought premium flag, so resetting the editor does not remove what you paid for.
- Restored crate and drop spawning, and restored opening them.

Credits, shop purchases and Rocket Pass ownership are answered locally by KingMod, so they are visible in your own client and stay consistent across restarts. They are not added to the live PsyNet account.

Restart KingMod and Rocket League after updating, and open KingMod first so setup can finish.