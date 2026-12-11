# Projects, catalog and mods

## What a project is

A project is one modpack: a name, a Minecraft version, a loader (Fabric, Quilt, Forge, NeoForge or Vanilla), a list of files from the catalogs, and a folder of your own files (configs, scripts, data). Everything is kept in the app data folder, not in the folder of any launcher.

Your own files live in three places inside the project:

- `overrides/` goes into both client and server
- `client-overrides/` client only
- `server-overrides/` server only

## Creating a project

Sidebar → "New project", or `Ctrl+K` → "New project".

- **Name**, optional **icon** and **description**.
- **Minecraft version** and **loader**. Defaults come from Settings, "New projects".
- **Preset.** Optional. The project is filled with the preset's files, versions are chosen to match your game version and loader. If the preset was made for a different loader you get a warning, and some files may not be found. If some files fail, a report lists them.

Loader version is looked up automatically (the latest). You can change it in the project's Settings.

## Importing

On the Projects screen, the Import menu, or `Ctrl+K`:

| Source | Notes |
| --- | --- |
| `.mrpack` or `.zip` | Modrinth packs and CurseForge archives. You can also drop the file on the window. |
| Prism or MultiMC instance | Pick the instance folder (the one with `instance.cfg`). Mods are recognised by Prism metadata and by hash on Modrinth. Unrecognised files are kept as external files. Anything noteworthy goes into the project notes. |
| packwiz | A `pack.toml` file or a direct link to it. |
| Pack code | A short text code from "Copy pack code". Recreates the mod list with the same versions, not configs. |
| Lock file | A `.sborka.lock` file saved from another project. Includes exact versions and hashes, but not editor files. |
| Ready-made pack from catalog | Opens the catalog filtered to modpacks. Choosing one downloads and imports it as a new project. |

## Catalog

Sidebar → Catalog. Search Modrinth or CurseForge for mods, resource packs, shaders and modpacks.

- Switch source at the top. CurseForge needs an API key.
- **Compatible only** filters by the open project's Minecraft version and loader. Turn it off if nothing is found.
- Sort by relevance, downloads, update date or newest.
- Each result shows author, downloads, and whether it is needed, optional or unsupported on client and server.
- **Add to** picks the target project. "Add" installs the chosen version plus required dependencies (if "Add dependencies" is on in Settings). The toast tells you how many dependencies came along.
- Modpacks are imported as a new project instead.
- "Show more" loads the next page; page size is a setting.

Search results are cached. If the catalog does not answer, the last cached answer is used and you can retry or open Settings from the message.

## Presets

Sidebar → Presets. A preset is a named set of mods, shaders and resource packs without versions. Versions are chosen when it is applied, matching the project's game version and loader.

- **Create preset:** name, description, loaders it suits (none selected means any), then add files by searching the catalogs or by pulling everything from an existing project.
- **Use:** "Create project" starts a new project with its files; "Apply" adds them to an existing project.
- **From a project:** in the mods table, "Groups and presets" → "Save as preset" (the current selection, or everything).
- Edit or delete presets from their cards.

## The mods table

The "Mods and packs" section. One row per file.

Columns: name, version, source (Modrinth, CurseForge or external), group, where it is needed (client, server, both), size, an on/off switch.

### Filtering and sorting

- Filter by name, by group, by tag, or by side.
- Sort by order added, name, size, source, or with disabled files last.
- Rows outside the screen are not rendered, so big packs stay smooth.

### Selection and bulk actions

Click the checkbox, "Select all", or Shift+click for a range. A bar appears with: enable, disable, add to group, add a tag, delete, clear selection.

### Per file

- **On/off.** A disabled file stays in the project but does not go into exports. When installed to a folder it is renamed to `.disabled`.
- **Update** to a newer version, if one is known.
- **Pin version.** A pinned file is skipped by updates.
- **Choose version and channel.** Pick any version of the file that fits the project, and whether this file follows release, beta or alpha.
- **Card (note, tags, links).** Open it to write why the file is in the pack, add tags, and see what it depends on, what needs it, and what it conflicts with. Relations come from the catalog. If a mod exists only for the sake of a config, recipe or script, write that in the note: a mod nothing depends on looks removable.
- **Delete.** If other mods need it, you are told which and asked again. Dependencies nobody needs any more are offered for removal as well.

### Groups and tags

Groups are named, coloured folders for organising the table (Optimization, Magic, Libraries…). Manage them from "Groups and presets" → Groups. Tags are free-form labels on individual files; you can filter by them.

### Undo

`Ctrl+Z` and `Ctrl+Y` undo and redo the last changes to the list. Selection is cleared on undo. Mass operations (updates, migration, applying a preset, find and replace, rollback) also take an automatic snapshot; see [History](check.md#history).

## Dependencies

Open "Dependencies" in the mods area to see a tree: who depends on whom, which dependencies are missing, cycles, and a list of dependencies no one needs. Some projects (for instance after an import) lack dependency data; "Update data" loads it so the tree and the unused-dependency search are accurate. You can remove all unused ones in one go.

## Updates

"Check for updates" (also `Ctrl+K`) compares every unpinned file with the catalog. The Updates dialog lists changes; for each file you can read the changelog ("What's new") and pick which ones to apply. It can also check the effect first: "Check result" estimates how many problems will appear or disappear after the update.

Options when applying:

- **Keep my config edits.** Sborka runs the test server without your files before the update to record the new default configs from the mods, applies the update, runs it again, and merges new parameters into your configs while keeping your edits. See [Config merge](files.md#config-merge). This starts the test server twice and needs the EULA accepted.
- A snapshot "Before updating mods" is taken automatically.

Settings can also run a background update check every hour, 3 hours, 6 hours or daily across all projects. Projects with updates get a marker in the sidebar.

## Exporting the list

Besides launcher formats (see [release.md](release.md)), the mod list can be saved as Markdown (with links), CSV, or raw project JSON.

## Duplicating and deleting

Project Settings → "Duplicate" makes a full copy with configs. "Delete project" removes the project and its files, after confirmation.
