# Export, test runs and release

Section "Export and release". It is split into groups in the order you usually go: before publishing, files for launchers, server, run checks, install, share.

## Test run

A test run starts the pack on your computer in a separate folder, so you can see whether it works before anyone else does. The same window serves both kinds. Open it from the "Test run" button in the project header or from the Export section.

Before you accept the EULA in Settings → "Test run", nothing starts.

### Test server

Sborka installs the loader core and the server-side mods into its own folder, starts the server with no game window, and waits for the `Done` line. The world is created anew every time; the folder is cleared before each run. It's fast and doesn't get in your way.

### Test client

Starts the game offline (no account; the nickname comes from Settings) in its own folder and waits for the main menu, then another 10 seconds for late crashes. A game window opens. Worlds and settings in that folder are kept between runs. The option "Don't close the game after checking" leaves it open for you to play; screenshots taken with F2 land in the page gallery (see below). While such a client is open, a second run is refused until you close it, so its files aren't wiped.

### What the window shows

- **Before starting:** which Java was found and whether it fits (otherwise "but N+ is needed"), memory, how long it will wait, how many mods go to this side, and whether anything has to be downloaded. First run downloads Minecraft and the loader (a few minutes).
- **While running:** steps with elapsed time. Server steps: Java, core, mods, run. Client steps: Java, game, libraries, assets, mods, run.
- **The log**, with errors and warnings highlighted, a filter to show only them, and no auto-scroll while you read.
- **After a failure or a hang:** the crash report and `logs/latest.log` are passed to the analyzer; found causes appear in the window with fix buttons and a shortcut to the culprit search. "Open folder" opens the run folder.

Test processes run at low priority with a lighter JIT so your machine stays responsive (a client left open for play runs normally). The test server stops together with the app.

## Release

"Release" in the section header (or `Ctrl+K` → "Make a release") does it all with one button. It takes a version number, a channel, a changelog (prefilled from the last release, or from the project's first release), and a folder for the files.

Steps, in groups:

| Group | Step | What it checks or does |
| --- | --- | --- |
| Checks | Analyzer check | Conflicts, dependencies, game and loader versions |
| | Config and data syntax | Every TOML, YAML and JSON file parses (TOML and YAML errors are errors; JSON gets a warning, because many mods read JSON with comments) |
| | Licenses inside archives | Authors allow the files in the `.mrpack` |
| | Test server | Must reach `Done` |
| | Test client | Must reach the main menu; the game window opens |
| Files | `.mrpack` archive | |
| | CurseForge archive | |
| | Server pack | Server mods, core and start scripts in a `.zip` |
| Publish | Screenshots to Modrinth | New pictures from the project gallery |
| | Description on Modrinth | Replaces the project description with the page text |
| | Publishing to Modrinth | Needs a token and a project slug or ID |
| | Publishing to CurseForge | Needs an upload token and the numeric project ID |

Which steps run is chosen with checkboxes and remembered per project, along with the **strict mode**.

- Steps run in order. An error stops the release **before any file is created**; nothing is published.
- A step can finish "with remarks". In strict mode remarks stop the release as well.
- **Checks only** runs just the checked check steps: no snapshot, no files, no publishing.
- It warns if the version number has been released before, because Modrinth and CurseForge refuse a duplicate.
- After every real run a report `CHECKS-<version>.md` is written to the release folder, successful or not. "Copy report" puts it on the clipboard. Each step has details: which errors, which files.
- Success creates a release snapshot in History.

## Files for launchers

| Output | What you get |
| --- | --- |
| `.mrpack` | For Modrinth App, Prism, ATLauncher. CurseForge mods go inside the archive (the format can't link them), unless Settings turns that off. |
| CurseForge `.zip` | `manifest.json` and `modlist.html`. Files not from CurseForge, and your overrides, go in `overrides`. |
| Prism instance | A ready instance with mod files and Prism metadata, so Prism sees updates. |
| packwiz folder | `pack.toml` and a `.pw.toml` per mod, good for git. A repeat export updates the same folder. "Another folder" picks a new target. |

Check [Licenses](#licenses) before sending an archive that contains other people's jars.

## Server

- **Server pack (`.zip`):** server-side mods, `server-overrides`, the loader core and start scripts. Unpack it on a host.
- **Install as a server to a folder.** The same, straight into a folder, with:
  - Java: pick one; if the chosen one is older than Minecraft needs, you're warned. With none found, scripts call `java` from `PATH`.
  - Memory in GB, optionally Aikar's G1GC flags.
  - Download the core and write `start.bat` / `start.sh`; optionally run the core installer right away (otherwise it runs on first start).
  - `server.properties` options: description (motd), port, max players, view distance, difficulty (peaceful, easy, normal, hard), game mode (survival, creative, adventure), online-mode, whitelist. An existing `server.properties` isn't overwritten wholesale: only these keys change.
  - A checkbox to accept the Minecraft EULA and write `eula=true`.

Mods without a server side are left out automatically.

## Installing into a launcher folder

"Install into instance folder" copies the pack's files into a Minecraft instance folder. Updated mods have their old versions removed; disabled ones are renamed to `.disabled`. The installer keeps a `.sborka-installed.json` file in the target to know what it put there last time.

**16Launcher.** "Connect" copies mods and config into the chosen game folder, then opens 16Launcher. The profile and loader must already exist in the launcher. Files with the same path are replaced.

## Sharing

- **Pack code.** A short text that fits in a chat message and recreates the mod list with the same versions, but not configs. Import with Home → Import → "Pack code".
- **Lock file** (`.sborka.lock`). Exact versions, hashes and config state. "Compare" shows differences between the lock file and the current project.
- **Contents list.** Markdown (with links), CSV (name, provider, type, version, file, tags, note) or JSON, for a project page or a chat.

## Licenses

"Check licenses" tells you which files end up inside each archive and whether the authors allow it.

- A mod can forbid distribution outside CurseForge; the report lists those so you replace them or drop Modrinth publishing.
- A `.mrpack` contains CurseForge mods (if enabled in Settings) and `.jar` files from overrides. A CurseForge archive contains Modrinth mods and external files, plus jars from overrides. A server pack contains the actual server mod files. A Prism instance contains all client mods. packwiz only links, so just the jars from overrides are inside.
- The Modrinth publish dialog has a checkbox confirming that you have the authors' permission when the archive includes CurseForge mods.

## Project page

"Project page" prepares text for Modrinth and CurseForge from project data: requirements, mods by group, changelog.

- **Description:** your own Markdown about the pack goes under the description from Settings. "Hide libraries" trims the list. A preview is shown.
- **Gallery:** pictures from disk, or screenshots from the test client's folder (press F2 in the game). Add captions, mark a main picture. Pictures can be uploaded to Modrinth (they become public at once); large screenshots can be compressed to JPEG. "Remove from gallery" does not delete anything on the Modrinth side.
- **Updating the description on Modrinth** replaces the current one, after confirmation. It needs a Modrinth token and the project slug or ID. CurseForge offers no API for the gallery or description, so for it you copy the text.

## Publishing

- **Modrinth:** "Only Modrinth" uploads a new version without other release steps. Sborka builds the `.mrpack` and uploads it to an existing pack project (slug or ID) with a version number, a name, a channel (release, beta, alpha), a changelog in Markdown, and an optional "recommended" mark. The version is public immediately. You need a personal access token with permission to create versions (modrinth.com → Settings → PATs). If the history has no release for this pack you're warned.
- **CurseForge:** through the full release, with an upload token (curseforge.com → Settings → API tokens), which is not the API key used for searching.
