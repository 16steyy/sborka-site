# Checking a pack

Three sections of the "Check" group: Overview, Diagnostics and History. Version migration, which belongs here in spirit, lives in project Settings.

## Overview

A summary of the pack.

- Enabled files out of all, total download size, size by type (mods, resource packs, shaders, other files), "download at 25 and 100 Mbit/s".
- **Recommended memory** (`-Xmx`), estimated from the number of mods. Large world generation or big-structure mods may need more.
- Sources and sides: client-only mods, server-only mods, automatically added dependencies, pinned versions.
- Heaviest files.
- **Java.** All Java installations found, and which one suits this Minecraft version. If none does, you are told what is available.
- **Default configs.** Needed for config merge on updates and for "What I changed". Captured by running the test server without your files. The card shows whether they match the current mod versions, and has "Capture now" and "Stop".
- **What I changed.** See [files.md](files.md#what-i-changed).

## Diagnostics

One section, several modes.

### Project check

Static analysis of the mod list. Quick mode uses catalog data; **deep check by files** downloads the mod files (to the cache) and reads `fabric.mod.json` or `mods.toml`: mod IDs, version ranges, embedded libraries.

It reports errors and warnings: conflicts between mods, missing dependencies, files built for another game version or loader, and so on. Many problems have an automatic fix; "Fix automatically (N)" applies them and takes a snapshot "Before auto-fix" first.

### Recipes

Looks for references to items that don't exist, empty tags, and items without a recipe. The game does not need to run, but the registry has to be built. Fixes are offered.

### Keys

Finds key bindings that mods set to the same key.

- You can rebind a key right there (press the key or mouse button), unbind it, or mark a pair as harmless: for example the key only works in that mod's menu. Marked pairs stop counting as conflicts.
- Changes are written to `options.txt` in the pack's overrides. Launchers copy that file on install and update and overwrite players' matching settings.
- Mod key bindings live in their code and the game writes them to `options.txt` only when it saves settings, so automatic checks, which close the game early, can't see them. To refresh the list: start the test client with "Don't close the game after checking", open Settings → Controls → Key Binds and click Done, close the game and press "Reread". The view shows bindings from the test client if the file is newer, otherwise from the project.
- Filter: only conflicts or all bindings, search by name or mod.

### Crash log analyzer

Open `crash-reports/crash-*.txt`, `logs/latest.log` or `hs_err_pid*.log` from the game folder, or paste text. The analyzer finds known errors and matches them to mods in the project.

It recognises, among others:

- a mod for another Minecraft version, wrong loader or Java version, mods for a different loader sitting in `mods`;
- a mod that crashed on load, a mixin that didn't apply;
- a KubeJS script error with a line number and an "Open in editor" button;
- a world that failed to load because of datapacks, broken recipes and tags, invalid resource names;
- a busy server port, a hung server, a JVM crash in a native library;
- a missing class of a known library (Architectury, Cloth Config, GeckoLib and about 40 more), shown as "Library missing" with a button to download or enable it.

Identical problems from the log and the crash report are listed once, errors first.

### Culprit search

When the game crashes and you don't know which mod does it, Sborka disables half the suspects at a time and checks whether the crash persists, halving the set each step. For 200 mods that is 8–9 runs.

Three ways to answer each step:

| Mode | How it works |
| --- | --- |
| On the test server | Sborka starts the server with the current set and waits for `Done` or a crash. Good for crashes on load. |
| On the test client | The same with the game: it waits for the main menu. Catches client-mod, rendering and shader crashes. Each step opens the game window and takes longer. |
| Manually | After each step you install the pack yourself, start the game and say whether the crash repeated. |

Options: don't disable libraries and dependencies. The dialog shows the step number, how many suspects are left and which are on right now, and you can abort at any time ("Abort and restore" returns everything as it was). The result is the culprit mod. Sborka re-enables everything and offers to disable the culprit or leave it. If only a combination of mods causes the crash, the result may be wrong. If the full pack doesn't crash in your chosen mode, the search stops with that explanation.

## History

Section "History". A snapshot stores the mod list, the project settings and every file in the editor.

- **Snapshot** takes one by hand with a name. A snapshot from the history can be renamed or deleted.
- **Automatic snapshots** are made before mass updates, version migration, applying a preset, find and replace, and rollback. The last 40 are kept.
- **Release** marks the current state as a release version. Releases show up with the version number and can be marked or unmarked on any snapshot. A release snapshot is also created by the "Release" action.
- **Rollback:** returns the project to the snapshot. The current state is saved as a new snapshot first.
- **New project from snapshot** makes an independent copy (a branch).
- **Compare** shows a snapshot against the current project, or two projects against each other: parameters, added / updated / removed / toggled files, and changed files and configs. It can be copied out as a changelog, and "Changelog since last release" does that in one click.
- A **lock file** (Export and release → Lock file) is a portable snapshot of the pack metadata, and "Compare" there diffs the current project against one.

History is kept outside the project folder so it never ends up in an export.

## Version migration

Project Settings → "Move to another game version". Choose the new Minecraft version.

- For every file Sborka looks for a version suited to the new game and adds missing dependencies. Files from the editor stay.
- "Create a copy, keep the original" (on by default) migrates a copy.
- "Remove files without a matching version" - otherwise they stay but disabled.
- The result lists updated files, added dependencies and removed files. Files from outside the catalogs can't be checked and stay as they are.
- If the loader version can't be found for the new game, set it by hand in Settings.

The same dialog shows **version readiness**: it tells you which game versions have a build of every mod in your pack, and which mods block the move. Files that couldn't be checked (catalog down, external files) are listed separately; disabled files are not counted. A file existing in the catalog does not promise the mods will work together, so run the checks after moving.
