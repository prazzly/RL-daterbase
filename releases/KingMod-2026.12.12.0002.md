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
