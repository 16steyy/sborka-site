# Gameplay, resource pack, menu, quests, translation

## Gameplay

The "Gameplay" section is a set of editors for things that normally mean hand-written JSON or KubeJS. Each editor shows a **"Mod required"** badge if the pack lacks what it needs (KubeJS, MoreJS, Patchouli, Lithostitched, Paxi, FancyMenu). The badge adds the mod from Modrinth with its dependencies in one click; if the mod is already in the pack but disabled, it just enables it.

Editors keep their state inside what they write: scripts carry a `// sborka:state {json}` line, and the world editor keeps `data/sborka/world_state.json`. Don't remove those.

Item pickers in all editors work best after the registry is built (see [files.md](files.md#registry-and-unknown-ids)): then they show real items with their icons.

### Loot tables

What mobs and blocks drop and what chests contain.

- Pick a table on the left (search or "New table"). A table is made of pools; each pool has rolls, a chance that the pool fires at all, and rows.
- A row has an item (or `#tag`), a weight, and a count range or a formula. Rows can be removed. "Only if killed by a player" is a quick condition; other conditions are visible, but are edited as JSON for the whole table.
- An empty row (nothing drops) lowers the chance of the others.
- The editor calculates the **real drop chance** of each row.
- Your change is saved as a separate file that replaces the original table. The mod is not changed. "Remove edit" deletes that file and brings the original back.
- Warnings: items missing from the registry (the game will not load such a table), tables with no pools.
- Changes by other means (Forge loot modifiers, scripts) are not visible here.

### Tooltips and descriptions

- Extra lines in an item's tooltip, below its name. Colour is set with the usual formatting codes.
- A description page in JEI, REI or EMI. Each line becomes a paragraph. KubeJS for Fabric cannot add JEI pages, only REI or EMI.
- A tag as target gives the text to every item in the tag.
- Tooltips update after the game restarts.

### Villager trades

- New trades for villagers (by profession and level) and for the wandering trader.
- Each trade has a first price, an optional second price, the item sold, quantity, uses before restock, villager XP and a price multiplier.
- "Remove vanilla trades" drops the original trades of a level, leaving only yours. The original trades are hard-coded in the game and mods, so they can't be listed here.
- Needs MoreJS and Minecraft 1.19.2 or newer. Trades show up for new villagers and after `/reload`.

### Ore generation

- Remove an ore, add a new one, or change vein size, frequency and height for an existing one. An existing ore keeps its biomes and host rock.
- Vein size: blocks per vein (iron is 9, diamonds 4 to 12).
- Frequency: veins per chunk, or one vein per N chunks.
- Height: Y range and distribution (uniform or peaked in the middle). The editor warns if the lower bound is above the upper.
- A new ore asks for a biome or biome tag, the block in stone, and optionally a deepslate variant.
- Needs Lithostitched. KubeJS `WorldgenEvents` is deliberately not used: on 1.20 it stops the game.

### Mob spawns

Add a creature to biomes or remove it. Spawn weight is relative to others in the same category and biome (zombies are 95, sheep 12), plus group size min and max.

### Patchouli books

Chapters (categories), articles (entries) and pages, including recipe pages: pick the result item and the page is built from the registry recipe. Pages can be edited as formatted text or as raw JSON, moved up or down or deleted. Also: **give the book to a player on first join**, switchable off again. Needs Patchouli.

### Advancements

Tabs and trees, conditions and rewards, your own branches. Another mod's advancement can be turned off without touching the mod.

## Custom items and blocks

A card in Gameplay, group "Custom content". Needs KubeJS. No programming: define what you want and Sborka writes the registration script.

- Kinds: item, food, block.
- Fields: name, ID, stack size, rarity, glint, hunger and saturation (for food), durability, sound, the tool needed to mine it (blocks), light level.
- Texture: draw it in the built-in pixel editor (16×16 or 32×32; the pixel editor itself also does 64) or load a PNG.
- The finished item gets an ID like `kubejs:ruby` and can be used in recipes, loot, trades and quests.
- The saved ID is never changed: it may already be in worlds.
- Names go to `kubejs/assets/kubejs/lang/en_us.json` and `ru_ru.json`. Only your keys are touched in them.
- Differences between game versions (block sounds, food syntax) are handled by Sborka based on the project's version.

## Resource pack

Section "Resource pack". The pack ships inside the modpack, in `client-overrides/resourcepacks/<folder>`, and is recognised by an `sborka.json` file inside it, so renaming the folder is safe. `pack.mcmeta` is rewritten on every save, so a version migration doesn't break it.

### Textures

- Find any texture from the game or from a mod. The list is read from the mod's jar or from the game client.
- Replace it: redraw it in the pixel editor or upload an image. A before/after comparison is shown. "Return" removes your version.
- Your version goes at the same path inside the pack.

### Music

Your tracks for: main menu, regular world, creative mode, Nether, End, dragon fight, underwater, credits.

- You can replace the default music for a place or play yours mixed in with it.
- The game reads only Ogg Vorbis. `.ogg` is copied as is. MP3, WAV and FLAC are converted by `ffmpeg`, which must be in `PATH`.
- The "Regular world" group writes `music.game` and all `music.overworld.*`; "Nether" writes all `music.nether.*`. Other events in `sounds.json` are left alone.

### Pack settings

Folder name, description, icon, and whether the pack is enabled for players through `options.txt`.

## Main menu

Section "Main menu". In game it is shown by the **FancyMenu** mod; Sborka writes FancyMenu's files (version 3.x). The section offers to add FancyMenu if it's missing.

- **Canvas** with a live preview at various window sizes and GUI scales.
- Vanilla buttons can be moved, renamed, retextured, or hidden, and so can the logo, the splash and the bottom texts.
- Your own buttons (link, join a server, a world, quit, copy text), images and text labels.
- A background image instead of the panorama.
- Several layouts, each switchable on or off. Layouts from other packs, with formulas and conditions, open and save without loss; such elements are marked.
- Undo and redo, layers, copy an element, arrow keys for pixel moves.
- **Game window**: the title and icon. Also in project Settings. Icons must be exactly 16×16 and 32×32; Sborka makes them from any square image.

When you save the main-menu layout, the TitleScreen class is registered in `customizablemenus.txt` under both Mojang and intermediary names, so it works on Forge, NeoForge and Fabric.

## Quests (FTB Quests)

The section appears only when the pack contains FTB Quests.

- Chapters, chapter groups and quests on a canvas that works like the in-game one: drag, copy, links.
- Tasks and rewards through forms, with raw SNBT for everything else.
- Reward tables.
- Book texts in several languages.
- Undo and redo.
- **Book check:** missing items, unreachable quests, items that can't be obtained.
- If the file on disk changed after you opened it, saving is refused so other edits are not lost.

Formats before and after Minecraft 1.21 are both supported (quest texts live inside objects before 1.21 and in `lang/` after). The JSON5 format used from version 26.1 is not supported yet; the section warns about it.

## Translation

The "Translation" item in the sidebar opens a dialog for translating the pack to Russian.

- A coverage report for each mod: how many strings are translated, taking into account the project's resource packs and your own files. The source of each translation is shown (in the mod, from the project's resource pack, your translation).
- A string editor. It warns when substitution codes (`%s` and so on) don't match the original.
- Saving goes either into KubeJS (works at once while KubeJS is in the pack) or into a separate resource pack in `client-overrides`. A resource pack is enabled for players only through `options.txt`; the dialog offers to add it there.
- Export untranslated strings to JSON and import a finished translation back.
- The quest book is translated in the same dialog as the mods.
