# Configs and files

The "Configs and files" section is a file manager and editor for everything that ships with the pack: `config/`, `kubejs/`, `defaultconfigs/`, datapacks, shader settings, `options.txt` and so on. These are the "overrides".

## File tree

- A tree of the project's own files on the left, the editor on the right. A toolbar above the tree has: new file, new KubeJS script, recipe builder, tags, unify, add files from disk. The panel can be resized by dragging its edge.
- Create a file or a folder, rename or move (the path is inside the project workspace), delete, open the folder in the system file manager.
- Quick find by file name.
- **Drag and drop** from your disk to add files to the selected folder.
- **Import config and kubejs from an instance folder.** Copies those two folders from a launcher instance into the project.
- **Folder choice.** New files go to `overrides` (both sides), `client-overrides` or `server-overrides`.
- **Game settings files.** Builds `options.txt` (language, render distance, simulation distance, FPS limit, FOV, GUI scale, fullscreen, narrator, and enabling the project's resource packs by default) and `servers.dat` (a server list). Launchers copy overrides on each update, so `options.txt` would overwrite players' own settings; the usual practice is to put it in `client-overrides` and update it rarely.
- **Search and replace across all files**, plain text or regular expression (`$1` groups work in the replacement), with case sensitivity. Results are capped at 2000 matches. Unsaved files must be saved first, and a snapshot is taken before replacing.

## The editor

Config files (`.toml`, `.json`, `.cfg`, `.yaml`) and scripts (`.js`) open as text with syntax highlighting.

- `Ctrl+S` saves, `Ctrl+F` finds, `Ctrl+Space` opens completion, `Ctrl`+wheel changes the font size.
- Syntax is checked as you type: TOML, JSON and YAML errors are shown with the line. Settings let you choose indent width, bracket auto-close, and trimming trailing whitespace on save.
- A status line shows line, column and selection size.
- A JSON file can be reformatted.
- Files that cannot be edited as text (images and so on) say so instead of opening.
- Closing a file with unsaved changes asks first. If a file changes on disk under you, saving is refused rather than overwriting.

### Registry and unknown IDs

Press "Items, tags and recipes from the pack's mods" (the registry card). Sborka reads the mod jars, the vanilla client and `kubejs/` and builds a list of every item, block, tag and recipe in the pack. The first time it downloads the Minecraft client (about 25 MB). After that:

- Completion in scripts offers real IDs.
- Unknown IDs get underlined. This can be a false alarm if a script or a mod outside the pack creates the ID.
- A lookup panel finds an item, block or `#tag` and shows what recipes make it, what uses it, and which tags it is in.
- **Recipe conflicts**: recipes with the same layout but different results. Only one will work in game. Exact ingredients are compared. Recipes with load conditions and KubeJS edits are not seen.

The registry goes stale when mods change; the card tells you and offers to rebuild it.

### KubeJS scripts and snippets

"New KubeJS script" asks for a type and a template. Two syntaxes exist: KubeJS 6+ (`ServerEvents`, `StartupEvents`) and KubeJS 5 (`onEvent`), picked to match the project's game version. The Snippets menu inserts ready-made fragments.

Scripts made by Sborka's editors begin with a marker line, `// sborka:state {json}`, which keeps the editor's state. Don't edit that line by hand. You can still edit the rest, but the visual editor will rewrite the file on its next save.

### Visual config editor

For `.toml`, `.json`, `.cfg` files, the "Visual" switch next to "Code" shows the same file as a form: toggles, numbers, text, lists, with comments from the config as descriptions. Changes go back into the file text.

## Recipe builder

The recipe-builder button in the toolbar above the file tree (KubeJS). It needs KubeJS.

- Crafting table (shaped and shapeless), furnace-type recipes and the stonecutter.
- Two looks for the grid: the game texture, or the app's own style. Item icons are taken from the mods themselves.
- Item picker with search by ID, name or `#tag`.
- The builder warns if a new recipe collides with an existing one.
- **Editing existing recipes.** You can open and replace any recipe of the supported types. The replacement is stored in a script behind a `// sborka:recipe <id> <json>` marker, so the edit is found again later, and "restore original" removes it.

Don't write into `sborka_tags.js`, `sborka_unify.js` or `sborka_hidden.js` by hand; they are the only copy of their editors' state.

## Tags and hiding items

The tags button in the same toolbar.

- Your own **item tags**: group items under one tag usable in recipes.
- **Hide items in JEI and EMI**: the item stays in the game but disappears from the recipe viewer.

## Unify

The unify button in the same toolbar. If three mods add copper ingots, the pack ends up with three kinds of copper. Unify picks one "winner" and replaces the others in every recipe, so they become interchangeable. Choose a material (copper, tin, silver…), pick the preferred item, and confirm. It writes `sborka_unify.js`.

## What I changed

Overview → "What I changed". A diff of your edits to configs against the mods' default configs.

- Shows every file and every setting that differs from the default, with counts.
- Each change can be reverted on its own ("Restore default value"), or the whole file at once.
- Before the first revert a snapshot is saved to History.
- If mod versions changed after the defaults were captured, part of the differences may come from mods rather than from you. Capture defaults again.
- Files the test server doesn't create (client mod configs, hand-written files) cannot be compared and are listed as such.

It needs the **default configs** to be captured first. That is the "Default configs" card in the Overview: it starts the test server without your files so every mod writes its own defaults, and stores them.

## Config merge

When mods update and change their own defaults, your configs normally either miss the new keys or get overwritten. With "Keep my config edits" on in the update dialog, Sborka:

1. Captures defaults before the update ("base").
2. Applies the update and captures defaults again ("next").
3. Does a three-way merge between base, next and your files.

The merge screen shows each affected file. Where your edit and the mod's change hit the same lines you get a conflict marked inside the file:

```
<<<<<<< my edits
...
>>>>>>> new mod version
```

(The marker text is in the interface language.) After applying, open those files and keep the variant you want. Before writing, a snapshot is saved. "Change nothing" leaves your files as they were.
