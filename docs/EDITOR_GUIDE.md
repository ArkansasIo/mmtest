# Dragon Warrior Studio — Editor Guide

## Launch
Open the repository root `index.html` in a modern browser, or publish the repository root with GitHub Pages. The editor is dependency-free and uses browser Canvas 2D APIs. Project data is saved to browser local storage; use **File → Export Project JSON** for a portable backup.

## Workspace
- **File:** new/open/save/import/export project.
- **Edit:** undo, redo, duplicate, delete.
- **Scene:** create scenes, add sprite objects/tiles, clear current scene.
- **Tools:** select, move, tile brush, eraser, grid and zoom.
- **Window:** show/hide hierarchy, inspector, asset browser, tile palette, timeline and console.
- **Hierarchy:** select scene objects.
- **Inspector:** edit object name, transform, color, layer and visibility.
- **Scene/Game tabs:** switch editor and preview workspace modes.
- **Asset Browser:** import image files; imported images are embedded in project JSON.
- **Tile Palette:** select a terrain tile and paint cells on the scene.
- **Animation Timeline:** add/select frames and set a target FPS.
- **Play:** enter/leave preview mode.

## Keyboard shortcuts
| Shortcut | Action |
|---|---|
| Ctrl/Cmd + S | Save locally |
| Ctrl/Cmd + N | New project |
| Ctrl/Cmd + Z / Y | Undo / redo |
| V / W | Select / move |
| B / E | Tile brush / eraser |
| Delete | Delete selected object |

## Runtime modules
`engine/runtime.js` exposes `window.DWEngine` primitives:
- `Scene2D`, `Entity2D`, `Transform2D`: scene graph and entity transforms.
- `Renderer2D`, `Camera2D`: Canvas 2D rendering and camera transforms.
- `TileMap`: multi-layer tile data with JSON serialization.
- `CollisionWorld`, `AABB`: axis-aligned collision queries and axis-separated movement.
- `Input2D`: keyboard state and movement axis.
- `Animation2D`: frame-based animation playback.
- `AssetStore`: asynchronous image loading/cache.
- `EngineLoop`: requestAnimationFrame update/render loop.

## Current scope and limitations
This is the initial editor/runtime foundation, not yet a complete commercial engine. The timeline currently edits frame counts rather than importing sprite-sheet animation clips. The play button is a preview-mode shell; project-specific gameplay scripts, physics tuning, audio mixer UI, pathfinding, event graph, scene serialization migrations, and automated browser tests remain future integration work. Imported upstream editors/game code are not yet merged; see [Integration Status](./INTEGRATION_STATUS.md).
