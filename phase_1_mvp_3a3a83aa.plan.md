---
name: Phase 1 MVP
overview: "Build the Phase 1 MVP of the Browser BIM Platform as a frontend-only Vite + React + TypeScript app: an object-based BIM editor with wall, floor, window, and door tools, a materials system, a properties panel, and JSON save/load with localStorage autosave."
todos:
  - id: scaffold
    content: Scaffold Vite + React + TS app; add three, @react-three/fiber, @react-three/drei, zustand, tailwindcss, nanoid; configure Tailwind; create folder structure and base layout in App.tsx.
    status: pending
  - id: types
    content: Define type system in src/types/ (bim.ts, project.ts, material.ts) and objectFactory.ts with parametric defaults for Wall, Floor, Window, Door.
    status: pending
  - id: geometry
    content: "Implement geometry engine in src/core/geometry/: wallGeometry (segmentation with openings), floorGeometry (polygon extrude), openingGeometry (window/door frame)."
    status: pending
  - id: store
    content: Create Zustand projectStore with project/levels/objects/selection/activeTool state and CRUD + selection + material assignment actions.
    status: pending
  - id: viewport
    content: Build R3F Viewport (Canvas, lights, grid, orbit + ortho/perspective toggle, ground raycast plane) and selection highlighting.
    status: pending
  - id: renderers
    content: Implement object renderers (WallMesh, FloorMesh, OpeningMesh, BimObjectRenderer, SceneObjects) reactive to object params and applied materials.
    status: pending
  - id: tools
    content: "Implement interactive tools with grid snapping: wall (2-click), floor (polygon), window/door (place on host wall)."
    status: pending
  - id: ui
    content: "Build UI panels: TopBar, Toolbar, ProjectTreePanel, PropertiesPanel, MaterialsPanel with Tailwind."
    status: pending
  - id: materials
    content: "Implement materials system: default catalog (Concrete, Brick, Wood, Steel, Glass, Insulation), custom material creation, assignment to selected objects."
    status: pending
  - id: persistence
    content: Implement JSON serialize/deserialize, file save/load (download/upload), and debounced localStorage autosave with restore on startup.
    status: pending
isProject: false
---

# Phase 1 MVP - Browser BIM Platform

Implements [plan.md](plan.md) lines 447-456. Frontend-only, JSON-based persistence (no backend yet), strictly following the master spec's Core Principles: objects are the source of truth, geometry is generated from object data, and projects are fully serializable JSON.

## Stack and scaffolding

Fresh Vite app: React + TypeScript, `@react-three/fiber` + `@react-three/drei` + `three`, `zustand`, `tailwindcss`, `nanoid`. React Query and NestJS/Postgres/Redis are deferred (not needed for client-only MVP).

## Architecture / data flow

The editor follows the spec's Rule 1 (Object Data -> Geometry Generator -> Mesh) and Rule 2 (everything serializable):

```mermaid
flowchart LR
  UI[UI Panels and Tools] -->|mutate| Store[Zustand projectStore]
  Store -->|object params| Geo[Geometry Engine]
  Geo -->|BufferGeometry| Renderers[R3F Object Renderers]
  Renderers --> Canvas[R3F Viewport]
  Canvas -->|raycast clicks| Tools[Tool Controllers]
  Tools -->|add/update objects| Store
  Store -->|JSON| IO[Serialize: file + localStorage]
```

## Data model (`src/types/`)

- `bim.ts`: `BimObjectBase` { id, type, name, category, levelId, materialIds, metadata, relationships } and a discriminated union over `category`:
  - `WallObject` params: `{ start: Vec2, end: Vec2, height, thickness, structural }`
  - `FloorObject` params: `{ outline: Vec2[], thickness }`
  - `OpeningObject` (Window | Door) `{ hostId, params: { width, height, sillHeight, offset } }` hosted in a wall.
- `project.ts`: `Project` { id, name, levels: Level[], objects: Record<id, BimObject>, materials: Record<id, Material>, settings }; `Level` { id, name, elevation }.
- `material.ts`: `Material` { id, name, density, cost, thermalConductivity, fireRating, color, opacity }.
- `objectFactory.ts`: factory functions creating default objects per category (parametric defaults), so changing params regenerates geometry.

## Geometry engine (`src/core/geometry/`)

Pure functions: object params -> `THREE.BufferGeometry`. No CSG dependency.

- `wallGeometry.ts`: extrude wall along start->end with thickness/height. Openings handled by segmentation: build boxes for spans between openings, plus sill (below) and lintel (above) pieces around each opening; merge with `mergeGeometries`. This keeps real holes without boolean ops.
- `floorGeometry.ts`: `THREE.Shape` from `outline` polygon, `ExtrudeGeometry` by thickness, laid flat at level elevation.
- `openingGeometry.ts`: simple frame + glass/panel boxes for window/door, positioned in host wall using `offset`/`sillHeight`.

## State (`src/state/projectStore.ts`)

Zustand store: `project`, `activeLevelId`, `selectedIds`, `activeTool`, and actions (`addObject`, `updateObject`, `removeObject`, `select`, `setTool`, `assignMaterial`, `loadProject`, `newProject`). Geometry stays reactive: renderers recompute from params on change.

## Viewport and renderers (`src/scene/`)

- `Viewport.tsx`: R3F `Canvas`, lights, `Grid`, `OrbitControls`, perspective + orthographic top-down toggle, invisible ground plane for raycast-based drawing on the X-Z plan.
- `objects/`: `WallMesh`, `FloorMesh`, `OpeningMesh`, and `BimObjectRenderer` dispatching on category. `SceneObjects` maps active-level objects to renderers; selected objects get a highlight/outline.

## Tools (`src/tools/`)

Ground-plane raycast with grid snapping:

- Wall tool: click start, click end -> create wall.
- Floor tool: click polygon points, double-click/Enter to close -> create floor.
- Window/Door tools: click on a wall -> create hosted opening at clicked offset.

## UI panels (`src/ui/`, Tailwind)

- `TopBar`: New / Save (download JSON) / Load (upload JSON) / autosave indicator.
- `Toolbar`: Select, Wall, Floor, Window, Door tools.
- `ProjectTreePanel`: levels + object tree, click to select.
- `PropertiesPanel`: edit selected object's params and name; edits flow to store and regenerate geometry.
- `MaterialsPanel`: default catalog (Concrete, Brick, Wood, Steel, Glass, Insulation), create custom material, assign to selection.

## Persistence (`src/io/`)

- `serialize.ts`: project is plain JSON; `JSON.stringify` / parse with a `schemaVersion` field.
- `fileIo.ts`: download `.bimproj.json`, upload to load.
- `autosave.ts`: debounced store subscription -> `localStorage`; restore last project on startup.

## Out of scope for this phase

Undo/redo, roofs, catalogs, quantity takeoff, plumbing/electrical, IFC, and any backend (these are Phase 2+ per the master plan).
