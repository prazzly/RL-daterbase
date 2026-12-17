Fixed "Saved game options" preparation error

This build fixes the preparation failure reported on 2026.12.17.0001:

`Saved game options: The target package has no 'ClearSkill' name entry`

Cause: the shared profile handler needs its script import names added to the package, but those names were only appended when a custom appearance style was selected. A stock TAGame.upk with only saved game options (arena colours, free-tier settings, no appearance style) skipped the name-table growth and then failed when the profile script looked up `ClearSkill`.

Fix: the profile import names are now added whenever the live profile handler is enabled, with or without an appearance style. Stock packages build and verify cleanly, and saved game options no longer fail preparation.

- No reinstall needed. Update to this build, close Rocket League, and let KingMod finish setup.

This update is required. Installed clients download it in the background, install after Rocket League is closed, and reopen on 2026.12.17.0002 by themselves.
