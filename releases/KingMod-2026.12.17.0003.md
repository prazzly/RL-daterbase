Fixed missing Garage button on the main menu

This build restores the Garage entry on the Rocket League main menu when KingMod is active.

Cause: the stock RootMenu only creates the Garage button when the game's Features data reports Garage as available, and that flag evaluates false with the current setup. The KingMod menu patch previously left the stock gate in place, so the button was never created.

Fix: the patched RootMenu now creates the Garage button unconditionally alongside the KingMod button, matching the stock layout and restoring the normal Garage entry. The menu patch revision was bumped to v17 so existing installations rebuild the menu automatically.

- No reinstall needed. Update to this build, close Rocket League, and let KingMod finish setup.

This update is required. Installed clients download it in the background, install after Rocket League is closed, and reopen on 2026.12.17.0003 by themselves.
