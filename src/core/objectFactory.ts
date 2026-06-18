import { nanoid } from 'nanoid'
import type {
  CableObject,
  DoorObject,
  ElectricalFixtureObject,
  ElectricalFixtureSubtype,
  FamilyInstanceObject,
  FloorObject,
  OpeningParams,
  PipeObject,
  PlumbingFixtureObject,
  PlumbingFixtureSubtype,
  RoofObject,
  Vec2,
  Vec3,
  WallObject,
  WindowObject,
} from '@/types/bim'
import { DEFAULT_OBJECT_TRANSFORM } from '@/types/bim'
import {
  canonicalizeFloorFromWorld,
  canonicalizeWallFromWorld,
  createTransformFromPlacement,
} from '@/core/geometryCanonicalize'
import { computeSlopeFromCorners } from '@/core/roofCorners'
import { createDefaultMaterials } from '@/core/materials/defaultCatalog'
import { createDefaultFamilies } from '@/core/families/defaultFamilies'
import { createDefaultCatalogs } from '@/core/catalog/defaultCatalogs'
import type { Project } from '@/types/project'

let nameCounter: Record<string, number> = {}

function nextName(category: string): string {
  nameCounter[category] = (nameCounter[category] ?? 0) + 1
  return `${category} ${nameCounter[category]}`
}

export function resetNameCounters(): void {
  nameCounter = {}
}

function defaultOpeningParams(): OpeningParams {
  return { width: 1.2, height: 2.1, sillHeight: 0, offset: 0 }
}

export function createWall(
  levelId: string,
  start: Vec2,
  end: Vec2,
  materialId?: string,
): WallObject {
  const canonical = canonicalizeWallFromWorld(start, end)

  return {
    id: nanoid(),
    type: 'Wall',
    name: nextName('Wall'),
    category: 'Wall',
    levelId,
    materialIds: materialId ? [materialId] : [],
    metadata: {},
    relationships: [],
    locked: false,
    transform: createTransformFromPlacement(canonical.rotationZ, canonical.position),
    params: {
      start: canonical.start,
      end: canonical.end,
      height: 3,
      thickness: 0.2,
      structural: true,
    },
  }
}

export function createFloor(
  levelId: string,
  outline: Vec2[],
  materialId?: string,
): FloorObject {
  const canonical = canonicalizeFloorFromWorld(outline)

  return {
    id: nanoid(),
    type: 'Floor',
    name: nextName('Floor'),
    category: 'Floor',
    levelId,
    materialIds: materialId ? [materialId] : [],
    metadata: {},
    relationships: [],
    locked: false,
    transform: createTransformFromPlacement(canonical.rotationZ, canonical.position),
    params: {
      outline: canonical.localOutline,
      thickness: 0.25,
    },
  }
}

export function createRoof(
  levelId: string,
  corners: [Vec3, Vec3, Vec3, Vec3],
  materialId?: string,
  slope?: number,
): RoofObject {
  return {
    id: nanoid(),
    type: 'Roof',
    name: nextName('Roof'),
    category: 'Roof',
    levelId,
    materialIds: materialId ? [materialId] : [],
    metadata: {},
    relationships: [],
    locked: false,
    transform: { ...DEFAULT_OBJECT_TRANSFORM },
    params: {
      corners,
      thickness: 0.2,
      slope: slope ?? computeSlopeFromCorners(corners),
    },
  }
}

export function createFamilyInstance(
  levelId: string,
  familyId: string,
  position: Vec2,
  materialId?: string,
): FamilyInstanceObject {
  return {
    id: nanoid(),
    type: 'Family',
    name: nextName('Family'),
    category: 'Family',
    levelId,
    materialIds: materialId ? [materialId] : [],
    metadata: {},
    relationships: [],
    locked: false,
    transform: createTransformFromPlacement(0, position),
    familyId,
    overrides: {},
  }
}

export function createWindow(
  levelId: string,
  hostId: string,
  params: Partial<OpeningParams>,
  materialId?: string,
): WindowObject {
  return {
    id: nanoid(),
    type: 'Window',
    name: nextName('Window'),
    category: 'Window',
    levelId,
    materialIds: materialId ? [materialId] : [],
    metadata: {},
    relationships: [{ type: 'hosted', targetId: hostId }],
    locked: false,
    transform: { ...DEFAULT_OBJECT_TRANSFORM },
    hostId,
    params: {
      ...defaultOpeningParams(),
      sillHeight: 0.9,
      height: 1.2,
      ...params,
    },
  }
}

export function createDoor(
  levelId: string,
  hostId: string,
  params: Partial<OpeningParams>,
  materialId?: string,
): DoorObject {
  return {
    id: nanoid(),
    type: 'Door',
    name: nextName('Door'),
    category: 'Door',
    levelId,
    materialIds: materialId ? [materialId] : [],
    metadata: {},
    relationships: [{ type: 'hosted', targetId: hostId }],
    locked: false,
    transform: { ...DEFAULT_OBJECT_TRANSFORM },
    hostId,
    params: {
      ...defaultOpeningParams(),
      sillHeight: 0,
      height: 2.1,
      width: 0.9,
      ...params,
    },
  }
}

const PLUMBING_FIXTURE_DEFAULTS: Record<
  PlumbingFixtureSubtype,
  { width: number; depth: number; height: number; load: number }
> = {
  valve: { width: 0.15, depth: 0.15, height: 0.2, load: 0 },
  pump: { width: 0.4, depth: 0.3, height: 0.35, load: 0.5 },
  tank: { width: 0.6, depth: 0.6, height: 1.2, load: 0 },
  tee: { width: 0.2, depth: 0.2, height: 0.1, load: 0 },
  elbow: { width: 0.15, depth: 0.15, height: 0.15, load: 0 },
}

const ELECTRICAL_FIXTURE_DEFAULTS: Record<
  ElectricalFixtureSubtype,
  { width: number; depth: number; height: number; load: number }
> = {
  panel: { width: 0.5, depth: 0.15, height: 0.7, load: 0 },
  switch: { width: 0.08, depth: 0.04, height: 0.12, load: 0 },
  outlet: { width: 0.08, depth: 0.04, height: 0.12, load: 0 },
  light: { width: 0.3, depth: 0.3, height: 0.1, load: 60 },
}

export function createPipe(
  levelId: string,
  start: Vec2,
  end: Vec2,
  materialId?: string,
  elevation = 0,
): PipeObject {
  return {
    id: nanoid(),
    type: 'Pipe',
    name: nextName('Pipe'),
    category: 'Pipe',
    levelId,
    materialIds: materialId ? [materialId] : [],
    metadata: {},
    relationships: [],
    locked: false,
    transform: { ...DEFAULT_OBJECT_TRANSFORM },
    params: {
      start,
      end,
      diameter: 0.05,
      elevation,
      group: '',
    },
  }
}

export function createCable(
  levelId: string,
  start: Vec2,
  end: Vec2,
  materialId?: string,
  elevation = 0,
): CableObject {
  return {
    id: nanoid(),
    type: 'Cable',
    name: nextName('Cable'),
    category: 'Cable',
    levelId,
    materialIds: materialId ? [materialId] : [],
    metadata: {},
    relationships: [],
    locked: false,
    transform: { ...DEFAULT_OBJECT_TRANSFORM },
    params: {
      start,
      end,
      diameter: 0.02,
      elevation,
      group: '',
    },
  }
}

export function createPlumbingFixture(
  levelId: string,
  subtype: PlumbingFixtureSubtype,
  position: Vec2,
  materialId?: string,
  elevation = 0,
): PlumbingFixtureObject {
  const defaults = PLUMBING_FIXTURE_DEFAULTS[subtype]
  return {
    id: nanoid(),
    type: 'PlumbingFixture',
    name: nextName(`Plumbing ${subtype}`),
    category: 'PlumbingFixture',
    subtype,
    levelId,
    materialIds: materialId ? [materialId] : [],
    metadata: {},
    relationships: [],
    locked: false,
    transform: createTransformFromPlacement(0, position),
    params: {
      width: defaults.width,
      depth: defaults.depth,
      height: defaults.height,
      elevation,
      group: '',
      load: defaults.load,
    },
  }
}

export function createElectricalFixture(
  levelId: string,
  subtype: ElectricalFixtureSubtype,
  position: Vec2,
  materialId?: string,
  elevation = 0,
): ElectricalFixtureObject {
  const defaults = ELECTRICAL_FIXTURE_DEFAULTS[subtype]
  return {
    id: nanoid(),
    type: 'ElectricalFixture',
    name: nextName(`Electrical ${subtype}`),
    category: 'ElectricalFixture',
    subtype,
    levelId,
    materialIds: materialId ? [materialId] : [],
    metadata: {},
    relationships: [],
    locked: false,
    transform: createTransformFromPlacement(0, position),
    params: {
      width: defaults.width,
      depth: defaults.depth,
      height: defaults.height,
      elevation,
      group: '',
      load: defaults.load,
    },
  }
}

export function createEmptyProject(name = 'Untitled Project'): Project {
  const levelId = nanoid()
  const materials = createDefaultMaterials()
  const families = createDefaultFamilies()
  const catalogs = createDefaultCatalogs()
  resetNameCounters()
  return {
    schemaVersion: 3,
    id: nanoid(),
    name,
    levels: [{ id: levelId, name: 'Level 1', elevation: 0 }],
    objects: {},
    materials,
    families,
    catalogs,
    settings: {
      gridSize: 0.5,
      snapToGrid: true,
      snapToAngle: false,
      angleSnapIncrement: 15,
    },
  }
}
