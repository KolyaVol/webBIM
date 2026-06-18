import type {
  BimObject,
  DoorObject,
  FloorObject,
  ObjectTransform,
  TransformAnchor,
  WallObject,
  WindowObject,
} from '@/types/bim'
import { DEFAULT_OBJECT_TRANSFORM } from '@/types/bim'
import { migrateLegacyRotationAxes } from '@/core/axisConvention'
import { migrateFloorToGlobalFrame, migrateWallToGlobalFrame } from '@/core/transform'
import type { Material } from '@/types/material'
import type { Level, Project } from '@/types/project'
import { SCHEMA_VERSION } from '@/types/project'

export function serializeProject(project: Project): string {
  return JSON.stringify({ ...project, schemaVersion: SCHEMA_VERSION }, null, 2)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function toNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function toString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function isVec2(value: unknown): value is { x: number; z: number } {
  return (
    isRecord(value) &&
    typeof value.x === 'number' &&
    Number.isFinite(value.x) &&
    typeof value.z === 'number' &&
    Number.isFinite(value.z)
  )
}

function sanitizeLevels(raw: unknown): Level[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(isRecord)
    .map((level) => ({
      id: toString(level.id),
      name: toString(level.name, 'Level'),
      elevation: toNumber(level.elevation, 0),
    }))
    .filter((level) => level.id.length > 0)
}

function sanitizeMaterials(raw: unknown): Record<string, Material> {
  if (!isRecord(raw)) return {}
  const output: Record<string, Material> = {}
  for (const [id, material] of Object.entries(raw)) {
    if (!isRecord(material)) continue
    const safeMaterial: Material = {
      id: toString(material.id, id),
      name: toString(material.name, 'Material'),
      density: toNumber(material.density, 1000),
      cost: toNumber(material.cost, 0),
      thermalConductivity: toNumber(material.thermalConductivity, 0),
      fireRating: toString(material.fireRating, 'N/A'),
      color: toString(material.color, '#94a3b8'),
      opacity: toNumber(material.opacity, 1),
    }
    output[safeMaterial.id] = safeMaterial
  }
  return output
}

function sanitizeAnchor(raw: unknown): TransformAnchor {
  if (!isRecord(raw)) return DEFAULT_OBJECT_TRANSFORM.anchor
  if (raw.kind === 'corner' && typeof raw.index === 'number') {
    return { kind: 'corner', index: raw.index }
  }
  if (raw.kind === 'edge' && typeof raw.index === 'number') {
    return { kind: 'edge', index: raw.index }
  }
  return { kind: 'center' }
}

function sanitizeEuler(raw: unknown, fallback: { x: number; y: number; z: number }): {
  x: number
  y: number
  z: number
} {
  if (!isRecord(raw)) return fallback
  return {
    x: toNumber(raw.x, fallback.x),
    y: toNumber(raw.y, fallback.y),
    z: toNumber(raw.z, fallback.z),
  }
}

function sanitizeTransform(object: Record<string, unknown>): ObjectTransform {
  const legacyRotation =
    typeof object.rotation === 'number' && Number.isFinite(object.rotation) ? object.rotation : 0

  if (!isRecord(object.transform)) {
    return {
      position: { x: 0, z: 0 },
      rotation: migrateLegacyRotationAxes({ x: 0, y: 0, z: legacyRotation }),
      localRotation: { x: 0, y: 0, z: 0 },
      anchor: DEFAULT_OBJECT_TRANSFORM.anchor,
    }
  }

  const raw = object.transform
  const rotation = migrateLegacyRotationAxes(
    sanitizeEuler(raw.rotation, { x: 0, y: 0, z: legacyRotation }),
  )

  return {
    position: isVec2(raw.position) ? raw.position : { x: 0, z: 0 },
    rotation,
    localRotation: migrateLegacyRotationAxes(
      sanitizeEuler(raw.localRotation, { x: 0, y: 0, z: 0 }),
    ),
    anchor: sanitizeAnchor(raw.anchor),
  }
}

function hasStoredPosition(object: Record<string, unknown>): boolean {
  return isRecord(object.transform) && isVec2(object.transform.position)
}

function sanitizeCommonObjectFields(
  id: string,
  object: Record<string, unknown>,
): {
  id: string
  type: string
  name: string
  levelId: string
  materialIds: string[]
  metadata: Record<string, unknown>
  relationships: { type: 'hosted' | 'adjacent'; targetId: string }[]
  transform: ObjectTransform
} | null {
  const levelId = toString(object.levelId)
  if (!levelId) return null
  const materialIds = Array.isArray(object.materialIds)
    ? object.materialIds.filter((v): v is string => typeof v === 'string')
    : []
  const relationships: { type: 'hosted' | 'adjacent'; targetId: string }[] = Array.isArray(object.relationships)
    ? object.relationships
        .filter(isRecord)
        .map((rel) => ({
          type: (rel.type === 'adjacent' ? 'adjacent' : 'hosted') as 'hosted' | 'adjacent',
          targetId: toString(rel.targetId),
        }))
        .filter((rel) => rel.targetId.length > 0)
    : []

  return {
    id,
    type: toString(object.type, 'Object'),
    name: toString(object.name, toString(object.type, 'Object')),
    levelId,
    materialIds,
    metadata: isRecord(object.metadata) ? object.metadata : {},
    relationships,
    transform: sanitizeTransform(object),
  }
}

function sanitizeObjects(raw: unknown): Record<string, BimObject> {
  if (!isRecord(raw)) return {}
  const sanitized: Record<string, BimObject> = {}

  for (const [id, rawObject] of Object.entries(raw)) {
    if (!isRecord(rawObject)) continue
    const category = rawObject.category
    const common = sanitizeCommonObjectFields(id, rawObject)
    if (!common || !isRecord(rawObject.params)) continue

    if (category === 'Wall' && isVec2(rawObject.params.start) && isVec2(rawObject.params.end)) {
      let wall: WallObject = {
        ...common,
        category: 'Wall',
        params: {
          start: rawObject.params.start,
          end: rawObject.params.end,
          height: toNumber(rawObject.params.height, 3),
          thickness: toNumber(rawObject.params.thickness, 0.2),
          structural: typeof rawObject.params.structural === 'boolean' ? rawObject.params.structural : true,
        },
      }
      if (!hasStoredPosition(rawObject)) {
        wall = migrateWallToGlobalFrame(wall)
      }
      sanitized[id] = wall
      continue
    }

    if (category === 'Floor' && Array.isArray(rawObject.params.outline)) {
      const outline = rawObject.params.outline.filter(isVec2)
      if (outline.length >= 3) {
        let floor: FloorObject = {
          ...common,
          category: 'Floor',
          params: {
            outline,
            thickness: toNumber(rawObject.params.thickness, 0.25),
          },
        }
        if (!hasStoredPosition(rawObject)) {
          floor = migrateFloorToGlobalFrame(floor)
        }
        sanitized[id] = floor
      }
      continue
    }

    if ((category === 'Window' || category === 'Door') && typeof rawObject.hostId === 'string') {
      const openingBase = {
        ...common,
        hostId: rawObject.hostId,
        params: {
          width: toNumber(rawObject.params.width, category === 'Door' ? 0.9 : 1.2),
          height: toNumber(rawObject.params.height, category === 'Door' ? 2.1 : 1.2),
          sillHeight: toNumber(rawObject.params.sillHeight, category === 'Door' ? 0 : 0.9),
          offset: toNumber(rawObject.params.offset, 0),
        },
      }
      const opening: WindowObject | DoorObject =
        category === 'Window'
          ? { ...openingBase, category: 'Window' }
          : { ...openingBase, category: 'Door' }
      sanitized[id] = opening
    }
  }

  return sanitized
}

export function deserializeProject(json: string): Project {
  const data = JSON.parse(json) as unknown
  if (!isRecord(data)) {
    throw new Error('Invalid project file')
  }

  const levels = sanitizeLevels(data.levels)
  if (levels.length === 0) {
    throw new Error('Invalid project levels')
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    id: toString(data.id, crypto.randomUUID()),
    name: toString(data.name, 'Recovered Project'),
    levels,
    objects: sanitizeObjects(data.objects),
    materials: sanitizeMaterials(data.materials),
    settings: {
      gridSize: toNumber(isRecord(data.settings) ? data.settings.gridSize : undefined, 0.5),
      snapToGrid:
        isRecord(data.settings) && typeof data.settings.snapToGrid === 'boolean'
          ? data.settings.snapToGrid
          : true,
    },
  }
}
