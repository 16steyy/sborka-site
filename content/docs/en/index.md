# Sborka user guide

Sborka is a desktop editor for Minecraft modpacks. You search mods on Modrinth and CurseForge, put a pack together from mods, resource packs and shaders, edit configs, KubeJS scripts and FTB quests, check the result for problems, run it on a throwaway server or client, and export it for launchers or publish it.

This guide follows the program's own layout.

| File | What it covers |
| --- | --- |
| [index.md](index.md) | Installation, the window, hotkeys (this page) |
| [projects.md](projects.md) | Projects, catalog, presets, the mods table, updates, import |
| [files.md](files.md) | Editor, visual configs, recipes, tags, unify, "What I changed", config merge |
| [content.md](content.md) | Gameplay editors, custom items, resource pack, main menu, quests, translation |
| [check.md](check.md) | Overview, diagnostics, crash logs, culprit search, history, version migration |
| [release.md](release.md) | Test runs, release checks, export, server install, publishing, project page |
| [settings.md](settings.md) | Every setting, data folders, troubleshooting |

The same guide in Russian is in [../ru/](../ru/index.md).

## Installation

Beta participants receive their installers directly. Public downloads will appear on the [download page](/download/). Supported formats:

- Windows: `.exe` or `.msi`
- Linux: `.deb`, `.rpm` or `.AppImage`

Sborka is currently a closed beta. The status bar shows a counter like "Beta until 15.12.2026, N days left". In the last 7 days it turns yellow. After the date the build refuses to start and you have to install a newer one. Projects are not deleted.

### Optional tools

- **CurseForge API key.** Without it only Modrinth works. Get one at console.curseforge.com and paste it into Settings.
- **Java.** Needed for the test server and test client. Sborka looks for an installed Java on its own, or you can point it at `java.exe`.
- **ffmpeg** in `PATH`. Needed only to add music in MP3, WAV or FLAC. `.ogg` files work without it.
- **Minecraft EULA.** The test server and client start only after you accept the EULA in Settings, "Test run".

## The window

- **Title bar.** Sidebar toggle, the search field that opens the command palette, and the window buttons. Closing the window in any way, including Alt+F4, asks first if there are unsaved editor changes.
- **Sidebar.** Without an open project it lists your projects, plus Catalog, Presets and Settings. With a project open it shows that project's sections. A menu at the top switches between projects, and "All projects" closes the current one. Catalog and Settings open without leaving the project.
- **Status bar.** Catalog availability (Modrinth needs no key, CurseForge shows whether a key is set), the current background task, game version and loader, number of enabled files, and the beta counter.
- **Toasts.** Short messages in a corner; click to dismiss.
- **Drag and drop.** Drop a `.mrpack` or `.zip` anywhere to import it as a project. With a project open, other dropped files are copied into its overrides (into the folder currently selected in the Files section).

### Project sections

The sidebar groups them by stage of work:

| Group | Section | Purpose |
| --- | --- | --- |
| Build | Mods and packs | Mod list, updates, groups |
| | Configs and files | Editor for everything that ships in the pack |
| | Gameplay | Loot, trades, ores, mobs, books, advancements, custom items |
| | Resource pack | Textures and music |
| | Main menu | Title screen layout and window title (via FancyMenu) |
| | Quests | FTB Quests book (appears only if the pack has FTB Quests) |
| | Translation | Mod and quest translation |
| Check | Overview | Size, requirements, default configs |
| | Diagnostics | Conflicts, recipes, keys, crash logs, culprit search |
| | History | Snapshots, comparison, rollback |
| Release | Export and release | Release, export, test run, publishing |
| | Settings | Name, versions, loader, migration |

### Command palette

Press `Ctrl+K`. Type a few words and press Enter. It finds projects, sections and most actions: export, publish, run a test server, check for updates, copy the pack code, change theme and so on. Words can come in any order.

### Hotkeys

| Keys | Action |
| --- | --- |
| `Ctrl+K` | Command palette |
| `Ctrl+B` | Toggle sidebar |
| `Ctrl+,` | Settings |
| `/` | Focus catalog search |
| `1` … `9` | Open project sections in sidebar order |
| `Ctrl+Z`, `Ctrl+Y` | Undo and redo in the mods list |
| `Ctrl+S` | Save the file in the editor |
| `Ctrl+F` | Find in the file |
| `Ctrl+Space` | Completion in the editor |
| `Shift`+click | Select a range of mods |
| `?` | Show this list in the program |

Letter and digit keys are ignored while you type in a field or while a dialog is open.

## Languages

The interface and backend messages are in Russian and English. Change it in Settings, "Language and appearance". The window reloads after the switch; if the editor has unsaved changes you are asked first.

## Where things are stored

Everything lives in the app data folder: `%APPDATA%\dev.sborka.app` on Windows, `~/.local/share/dev.sborka.app` on Linux. See [settings.md](settings.md#data-folders) for the layout. API keys and tokens are stored there in `settings.json` as plain text.
