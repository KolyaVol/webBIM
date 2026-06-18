import { nanoid } from 'nanoid'
import type {
  DoorObject,
  FamilyInstanceObject,
  FloorObject,
  OpeningParams,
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

export function createEmptyProject(name = 'Untitled Project'): Project {
  const levelId = nanoid()
  const materials = createDefaultMaterials()
  const families = createDefaultFamilies()
  const catalogs = createDefaultCatalogs()
  resetNameCounters()
  return {
    schemaVersion: 2,
    id: nanoid(),
    name,
    levels: [{ id: levelId, name: 'Level 1', elevation: 0 }],
    objects: {},
    materials,
    families,
    catalogs,
    settings: { gridSize: 0.5, snapToGrid: true },
  }
}
