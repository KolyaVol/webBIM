---
name: Phase 3 Systems Reports
overview: "Implement Phase 3 of the Browser BIM Platform: a network-based plumbing system, an electrical system, and XLSX/PDF/JSON reports, by extending the existing object-model/geometry/tool/quantity pipeline."
todos:
  - id: types
    content: "Extend bim.ts: add Pipe/Cable/PlumbingFixture/ElectricalFixture categories, NetworkParams/FixtureParams, subtypes, object types, union, and new ToolTypes (pipe/cable/fixture)."
    status: in_progress
  - id: factories
    content: Add createPipe/createCable/createPlumbingFixture/createElectricalFixture to objectFactory.ts with sensible defaults.
    status: pending
  - id: geometry
    content: Add networkGeometry.ts (cylinder along 3D segment, world coords) and fixtureGeometry.ts (per-subtype primitives).
    status: pending
  - id: renderers
    content: Add NetworkMesh + FixtureMesh in ObjectMeshes.tsx (memoized) and dispatch the four categories in BimObjectRenderer.tsx.
    status: pending
  - id: tools
    content: Add Pipe/Cable toolbar buttons (2-click), placementFixture state + 'fixture' tool (1-click), wire ToolController + createTools.
    status: pending
  - id: properties
    content: Add PropertiesPanel edit arms for Pipe/Cable and fixtures (size, elevation, group, load).
    status: pending
  - id: calculations
    content: Extend quantityTakeoff for pipe/cable/fixture volume; add systemsTakeoff.ts (lengths, fitting counts, connected/circuit load, consumption).
    status: pending
  - id: reports
    content: Add xlsx + jspdf + jspdf-autotable deps; add exportReportXlsx.ts and exportReportPdf.ts; update Reports panel with XLSX/PDF buttons + Systems section.
    status: pending
  - id: persistence
    content: Add serialize.ts sanitizers for the four new categories and bump SCHEMA_VERSION to 3.
    status: pending
  - id: catalogs
    content: Add default Plumbing and Electrical catalogs in defaultCatalogs.ts.
    status: pending
  - id: tests
    content: Add/update tests (geometry, systemsTakeoff, factories, createTools, serialize round-trip, quantities) and run npm test until green.
    status: pending
isProject: false
---

# Phase 3 - Plumbing, Electrical, Reports

Implements [plan.md](plan.md) lines 469-473, following the master spec sections "Plumbing System" (328-353), "Electrical System" (355-378), and "Reports" (405-409). Stays fully object-based and serializable per Core Principles, reusing the established Phase 1/2 pipeline.

## Decisions (confirmed)

- Network elements are linear 2-point segments; valves/pumps/tanks/fittings/panels/switches/outlets/lights are point fixtures. Connectivity is a lightweight string group label (system id for plumbing, circuit id for electrical). Calculations are aggregate (length, counts, summed/grouped load). Flow/pressure/voltage-drop stay deferred.
- Real XLSX via SheetJS (`xlsx`) and real PDF via `jspdf` + `jspdf-autotable`; keep JSON/CSV.

## Data flow

```mermaid
flowchart LR
  Sys[Systems panel + Pipe/Cable tools] -->|create| Store[projectStore]
  Store -->|params| Geo[networkGeometry / fixtureGeometry]
  Geo --> Mesh[PipeMesh / CableMesh / FixtureMesh]
  Store -->|objects| Qty[quantityTakeoff + systemsTakeoff]
  Qty --> Panel[Reports panel]
  Panel --> Export[JSON / CSV / XLSX / PDF]
```

## Data model ([src/types/bim.ts](src/types/bim.ts))

Add to `BimCategory`: `'Pipe' | 'Cable' | 'PlumbingFixture' | 'ElectricalFixture'` and to `ToolType`: `'pipe' | 'cable' | 'fixture'`.

- `NetworkParams = { start: Vec2; end: Vec2; diameter: number; elevation: number; group: string }` (world XZ endpoints, identity transform like Roof).
- `FixtureParams = { width: number; depth: number; height: number; elevation: number; group: string; load: number }` (`load` = watts for electrical, demand units for plumbing; 0 default).
- `PlumbingFixtureSubtype = 'valve'|'pump'|'tank'|'tee'|'elbow'`; `ElectricalFixtureSubtype = 'panel'|'switch'|'outlet'|'light'`.
- New object types: `PipeObject`, `CableObject` (params: NetworkParams); `PlumbingFixtureObject`/`ElectricalFixtureObject` (`subtype` + params: FixtureParams). Add all to the `BimObject` union.

## Factories ([src/core/objectFactory.ts](src/core/objectFactory.ts))

`createPipe`/`createCable(levelId, start, end, materialId?)` -> identity transform, world endpoints, sensible default diameter (0.05 pipe / 0.02 cable) and `group: ''`. `createPlumbingFixture`/`createElectricalFixture(levelId, subtype, position, materialId?)` -> `createTransformFromPlacement(0, position)` (mirrors `createFamilyInstance`), default size/load per subtype.

## Geometry (`src/core/geometry/`)

- `networkGeometry.ts`: cylinder of `diameter` along the 3D segment (endpoints at `elevation`), baked in world coords (identity transform, same approach as roofs).
- `fixtureGeometry.ts`: per-subtype primitive at origin (box for panel/switch/outlet, cylinder for valve/pump/tank, cone/sphere for light); placed by `ObjectTransformGroup` via transform position.

## Renderers ([src/scene/objects/ObjectMeshes.tsx](src/scene/objects/ObjectMeshes.tsx) + [BimObjectRenderer.tsx](src/scene/objects/BimObjectRenderer.tsx))

Add `NetworkMesh` (shared by Pipe/Cable) and `FixtureMesh`, each `useMemo`-ing geometry from params (per react-memoization rule). Add the four `case`s to `BimObjectRenderer`.

## Tools

- [Toolbar.tsx](src/ui/Toolbar.tsx): add `Pipe` and `Cable` buttons (2-click linear, identical flow to the Wall tool) + draft hints.
- Fixtures reuse the family-placement pattern: add `placementFixture: { domain; subtype } | null` to [projectStore.ts](src/state/projectStore.ts) (mirroring `placementFamilyId`) and a single `'fixture'` tool placed on one click.
- [ToolController.tsx](src/tools/ToolController.tsx): handle `pipe`/`cable` like `wall`; handle `fixture` like `family`.
- [createTools.ts](src/tools/createTools.ts): include `pipe`/`cable`/`fixture` in `isCreateTool`; `getDefaultDraftPointZ` uses level elevation.

## Properties ([src/ui/PropertiesPanel.tsx](src/ui/PropertiesPanel.tsx))

Add edit arms: Pipe/Cable (start, end, diameter, elevation, group); fixtures (width/depth/height, elevation, group, load) with read-only subtype label.

## Calculations

- Extend `calculateQuantities` ([quantityTakeoff.ts](src/core/quantities/quantityTakeoff.ts)): Pipe/Cable volume = pi*(d/2)^2*length; fixture volume = w*d*h, so material weight/cost flow through the existing report and material summary.
- New [systemsTakeoff.ts](src/core/quantities/systemsTakeoff.ts) -> `SystemsReport`: total pipe length + fitting/valve/pump/tank counts (by subtype) and per-system length; total cable length, connected load (sum fixture `load`), circuit load grouped by `group`, and estimated consumption (`connectedLoad * USAGE_HOURS` constant -> kWh/day).

## Reports

- Add deps `xlsx`, `jspdf`, `jspdf-autotable` (latest).
- [exportReportXlsx.ts](src/core/quantities/exportReportXlsx.ts): workbook with Quantities, Materials, and Systems sheets.
- [exportReportPdf.ts](src/core/quantities/exportReportPdf.ts): titled jsPDF doc with autotable sections.
- [QuantitiesPanel.tsx](src/ui/QuantitiesPanel.tsx) (rename tab to "Reports" in [RightSidebar.tsx](src/ui/RightSidebar.tsx)): add XLSX + PDF buttons and a Systems summary block alongside existing JSON/CSV.

## Persistence ([serialize.ts](src/io/serialize.ts) + [project.ts](src/types/project.ts))

Add sanitizer branches in `sanitizeObjects` for the four new categories (validate `params`, clamp numbers, default `group`/`load`); bump `SCHEMA_VERSION` to 3. Old files lack these categories so no migration is needed.

## Default catalogs ([defaultCatalogs.ts](src/core/catalog/defaultCatalogs.ts))

Add `createPlumbingCatalog()` and `createElectricalCatalog()` (a few items with cost/manufacturer) and include them in `createDefaultCatalogs()` to provide cost data for the new domains.

## Tests (per run-tests-before-finish rule)

- New: `networkGeometry`, `fixtureGeometry`, `systemsTakeoff`, and serialize round-trip for the new categories.
- Update: `objectFactory.test.ts` (new factories), `createTools.test.ts` (new tools), `quantityTakeoff.test.ts` (pipe/cable/fixture volume).
- Keep report-export tests light (data/sheet builders run in node; avoid DOM-heavy PDF assertions).
- Run `npm test` and ensure green before finishing.

## Out of scope

Flow/pressure-loss, voltage drop, breaker selection, true connector-graph connectivity (all spec "Future").
