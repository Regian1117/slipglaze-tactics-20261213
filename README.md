# SLIPGLAZE — Ceramic Kiln Turn-Based Tactics (2.5D Isometric Edition)

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![Rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Regian1117/slipglaze-tactics-20261213/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![Reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Regian1117/slipglaze-tactics-20261213/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

**Bake wet clay into walls; sealed gates reshape tomorrow.**

SLIPGLAZE is a completely offline desktop-browser 2.5D isometric turn-based tactics game built for Node 22 and modern ES Modules with zero external dependencies or network calls.

## Core Mechanics
- **Wet Terracotta Slip**: Slows movement by 1 tile and inflicts **Clayed** (`-10%` net hit defense, `+6` shatter vulnerability).
- **Kiln Jet Vitrification & Multi-Unit Glaze Shatter**: Firing the Kiln-Stoker's 3-tile jet across empty Wet Slip diamonds bakes them into raised 3D jade **Celadon Walls** (`+25%` directional cover, blocks sightlines), detonates Clayed targets (`17 DMG (11+6 SHATTER)`), chains `14` splash damage across adjacent Clayed enemies, and shoves neighboring raiders into active Kiln Vents for `-6` burn.
- **Crucible Shove Ledge Fall**: Pike-Turner knocks enemies off elevated platforms down into blazing **Molten Fissures** for `19 LETHAL` ledge-fall damage.
- **Sector Gate Sealing & Kiln Doctrines**: Vitrifying a Sector Gate tile permanently seals that gate on the 24-sector campaign atlas, reshaping flanking routes and unlocking asymmetric **Kiln Doctrines**.
- **Stepped 2.5D Elevation (`h = 0, 1, 2`)**: Attacking from higher stone terraces grants `+15%` High Ground accuracy (while shooting uphill suffers `-10%` Low Ground, and ascending elevation costs `+1` extra move).
- **Kiln Surge World-Rewrite Clock**: Every 3 turns (`KILN SURGE`), exposed Wet Clay pools auto-bake into permanent Celadon cover walls and Molten Vents erupt for `6` burn damage to adjacent units.
- **Explicit Miss Reason Audit**: Every missed attack logs the exact modifier math and deterministic roll versus hit threshold.

## Architecture
Organized cleanly around an ordered Top-12 pure-leaf engine and presentation stack under `game/src/` (`24 Maps, 12 Classes, 24 Abilities, 8 Shatter Combos, 10 Terrains, 14 Doctrines`):
- **Slots #1–#6 (`core/`)**: `grid-moves-ranges-turn-order`, `enemy-force-and-map-victory`, `24-maps-10-terrains-change-plan`, `elevation-flank-cover-positioning`, `12-classes-24-combo-abilities`, `8-shatter-chains-14-kiln-doctrines`.
- **Slots #7–#10 (`feel/` & `audio/`)**: `move-damage-preview-forecast`, `why-shot-missed-audit`, `clean-turn-resolution-juice`, `kiln-tactics-foley-audio`.
- **Slots #11–#12 (`render/`)**: `readable-grid-distinct-silhouettes`, `clear-range-overlay-never-hides-board`.
- **Interactive Chrome, Picking & Consolidated Catalog**: `render/isometricPicking.js`, `ui/` (`tacticalLoopController`, `tacticalRailHud`, `campaignOverlayView`, `inputController`), `dev/` (`shotDirector`, `shotScenarioFixtures`), `steward/tacticsStewardBot.js`, and `catalog/catalogRegistry.js` (`14` consolidated domain catalogs).

## Controls
- **Mouse Hover / Click / Touch**: Inspect tile forecast, move unit, or execute ability over isometric diamond picking.
- **Arrow Keys / Enter**: Move tactical cursor and confirm tile action.
- **1 – 3**: Select unit ability (`1` primary, `2` secondary, `3` guard/utility).
- **Z**: Undo last move before acting.
- **C**: Toggle 24-sector Campaign Atlas & Kiln Doctrine overlay.
- **Space**: End active unit turn.
- **R**: Instant battle restart.

## Running Locally
```bash
node serve.ts
```
Open `http://localhost:8080` for live Sector 1 Turn-1 gameplay, or append `?shot=1` through `?shot=4` for the 4-shot climax showcase views (`shots.json`).
