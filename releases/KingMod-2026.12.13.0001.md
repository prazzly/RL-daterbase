Icons fixed on every tab

This build restores the real page icons that the previous release replaced with a placeholder star.

- Sidebar: Car styles, Inventory, Maps, Player and Settings each draw their own icon again.
- Inventory tabs: Items, Titles, Crates, Credits and Rocket Pass now show a matching icon instead of a star, and Sync inventory shows the refresh arrows.
- Toolbar: Save and the notification bell are back to the floppy disk and the bell.
- The icon font that ships inside KingMod is now the genuine Lucide 1.78.0 face with its full 2,434-glyph map. The previous package carried a substitute font that only covered part of the set, which is why tabs rendered the same symbol.
- A build-time check now fails the release if the icon map is empty, if the font is not the vendored Lucide face, or if any tab label has no icon, so this cannot ship broken again.

This update is required. Installed clients download it in the background, install after Rocket League is closed, and reopen on 2026.12.13.0001 by themselves.

Restart KingMod after updating and open it before Rocket League so setup can finish.
