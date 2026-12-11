# Settings and troubleshooting

## Project settings

Section "Settings" in the Release group.

- Name, project version, author, description.
- Loader and loader version. "Find latest" fills it in; empty means the latest is used at export. Changing the game version or the loader by hand doesn't move the content: use "Move to another game version" ([check.md](check.md#version-migration)).
- Notes, visible only to you.
- **Game window**: window title and taskbar icon (done by the FancyMenu mod; the title screen itself is in the "Main menu" section).
- Duplicate, delete.

## Application settings

Sidebar → Settings, or `Ctrl+,`. There is a search field at the top of the page.

### Language and appearance

| Setting | Notes |
| --- | --- |
| Interface language | Russian or English; the window reloads |
| Theme | Dark, Graphite, Light |
| Accent colour | A preset or your own |
| List density | Normal or compact |
| Corner rounding | |
| Interface scale, % | Changes the root font size |
| Icons in lists | Show mod icons or not |
| Economy mode | Removes glass, blur and animations. Helps on weak machines and on battery |
| Glass effect | Mica and Mica Tabbed (Windows 11), Acrylic and Blur (Windows 10 and 11; Acrylic can lag when dragging the window), or Off. On Linux the effect is unavailable |
| Background opacity, % | Lower shows more glass |

### Integrations

- **CurseForge API key.** Used for searching. There is a "Check" button.
- **Modrinth token.** Only for publishing. Needs permission to create versions.
- **CurseForge upload token.** For publishing pack files. Not the same as the API key.
- **Default catalog.** Which source opens first.

All three are saved on this computer only, in `settings.json`, unencrypted.

### New projects

Default Minecraft version, loader, author and project version.

### Behavior

- Add dependencies: required ones are installed with the mod.
- Allow beta and alpha: if there is no release, the newest version is taken.
- CurseForge mods in `.mrpack`: the format has no CurseForge links, so files are placed inside the archive.
- Non-CurseForge mods in a CurseForge archive: Modrinth and external files are put into the export's overrides.
- Background update check: off, hourly, every 3 hours, every 6, daily.
- Ask before deleting.
- Show Minecraft snapshots in version lists.
- Parallel downloads, 1 to 16.
- Results per page in the catalog.

### Test run

- I accept the Minecraft EULA. Required for the test server and client; they are used by culprit search, config merge and release checks. Text: aka.ms/MinecraftEULA.
- Path to `java.exe`. Empty means Sborka picks a suitable installed Java.
- Memory in GB, 1 to 32.
- How long to wait for start: 2, 5, 10 or 15 minutes. If the server hasn't reached `Done` (or the client the main menu) in that time, it's counted as a hang.
- Nickname in the test client: Latin letters, digits and `_`, 3 to 16 characters; empty means "Sborka". Offline login, no account.

### Editor

Font size (also `Ctrl`+wheel in the editor), indent width (2 or 4 spaces), bracket and quote auto-close, trimming trailing whitespace on save.

### Data

- Open the data folder.
- Clear the catalog response cache. It speeds up searching, and is the fallback when offline.
- Clear the mod file cache. Files downloaded for install, export and deep check; they are downloaded again when needed.
- The Java installations found on this computer.

## Data folders

Folder: `%APPDATA%\dev.sborka.app` (Windows) or `~/.local/share/dev.sborka.app` (Linux).

```
settings.json, presets.json
packs/<id>.json        project description
packs/<id>/            overrides/, client-overrides/, server-overrides/
history/<id>/          snapshots and blobs/ (outside packs/ so they don't get exported)
bases/<id>/            default configs: base/ and next/
registry/<id>.json     built item registry
gallery/<id>/          chosen screenshots
test-server/<id>/      test server; cleared before each run
test-client/<id>/      test client; worlds and settings are kept
client/                game files
cache/                 http/, files/, registry/
```

## Troubleshooting

**CurseForge search says a key is needed.** Add an API key in Settings → Integrations. Modrinth works without one.

**The catalog doesn't answer.** The cached result is shown when there is one. Press "Retry" or check your connection.

**"Test run" doesn't start.** Accept the EULA in Settings. Check the Java card in the start window: if the found Java is too old for this Minecraft version, install a newer one or set the path in Settings.

**Another test run is already going.** Culprit search, update merging and releases use the same runner. Wait for it or stop it. If a test client is still open, close the game.

**The window is slow.** Turn on Economy mode in Settings → Language and appearance.

**Music isn't added.** MP3, WAV and FLAC need `ffmpeg` in `PATH`. Convert to `.ogg` (Vorbis) yourself, or install ffmpeg.

**A script says "not supported", or an editor is greyed out.** The badge tells you which mod is missing. Add it with one click.

**"File changed on disk" when saving quests or a config.** Something else edited it after you opened it. Sborka refuses to overwrite. Reopen the file and redo your change.

**The build stopped working after a date.** It's a beta build with an expiry. Install a newer release; your projects are intact.
