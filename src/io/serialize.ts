import type {
  BimObject,
  DoorObject,
  FloorObject,
  ObjectTransform,
  TransformAnchor,
  Vec3,
  WallObject,
  WindowObject,
} from '@/types/bim'
import { DEFAULT_OBJECT_TRANSFORM } from '@/types/bim'
import { migrateLegacyRoofOutline } from '@/core/roofCorners'
import { migrateLegacyRotationAxes } from '@/core/axisConvention'
import { migrateFloorToGlobalFrame, migrateWallToGlobalFrame } from '@/core/transform'
import type { Material } from '@/types/material'
import type {
  FamilyParameter,
  FamilyPrimitive,
  ObjectFamily,
  ValueExpr,
} from '@/types/family'
import type { Catalog, CatalogItem, CatalogType } from '@/types/catalog'
import { CATALOG_TYPES } from '@/types/catalog'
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

function isVec3(value: unknown): value is Vec3 {
  return (
    isRecord(value) &&
    typeof value.x === 'number' &&
    Number.isFinite(value.x) &&
    typeof value.y === 'number' &&
    Number.isFinite(value.y) &&
    typeof value.z === 'number' &&
    Number.isFinite(value.z)
  )
}

function sanitizeRoofCorners(raw: unknown): [Vec3, Vec3, Vec3, Vec3] | null {
  if (!Array.isArray(raw) || raw.length !== 4) return null
  const corners = raw.filter(isVec3)
  if (corners.length !== 4) return null
  return [corners[0], corners[1], corners[2], corners[3]]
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
  locked: boolean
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
    locked: typeof object.locked === 'boolean' ? object.locked : false,
  }
}

function sanitizeValueExpr(value: unknown): ValueExpr {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (isRecord(value) && typeof value.param === 'string') {
    const ref: { param: string; scale?: number; offset?: number } = { param: value.param }
    if (typeof value.scale === 'number') ref.scale = value.scale
    if (typeof value.offset === 'number') ref.offset = value.offset
    return ref
  }
  return 0
}

function sanitizeVec3Expr(value: unknown): { x: ValueExpr; y: ValueExpr; z: ValueExpr } {
  const r = isRecord(value) ? value : {}
  return { x: sanitizeValueExpr(r.x), y: sanitizeValueExpr(r.y), z: sanitizeValueExpr(r.z) }
}

function sanitizeFamily(id: string, value: unknown): ObjectFamily | null {
  if (!isRecord(value)) return null
  const parameters: FamilyParameter[] = Array.isArray(value.parameters)
    ? value.parameters.filter(isRecord).map((p) => {
        const param: FamilyParameter = {
          name: toString(p.name),
          label: toString(p.label, toString(p.name)),
          value: toNumber(p.value, 0),
        }
        if (typeof p.min === 'number') param.min = p.min
        if (typeof p.max === 'number') param.max = p.max
        return param
      })
    : []
  const primitives: FamilyPrimitive[] = Array.isArray(value.primitives)
    ? value.primitives.filter(isRecord).map((p) => ({
        shape: p.shape === 'cylinder' ? 'cylinder' : 'box',
        size: sanitizeVec3Expr(p.size),
        position: sanitizeVec3Expr(p.position),
        materialSlot: toNumber(p.materialSlot, 0),
      }))
    : []
  if (primitives.length === 0) return null
  return { id, name: toString(value.name, 'Family'), parameters, primitives }
}

function sanitizeFamilies(raw: unknown): Record<string, ObjectFamily> {
  if (!isRecord(raw)) return {}
  const output: Record<string, ObjectFamily> = {}
  for (const [id, value] of Object.entries(raw)) {
    const family = sanitizeFamily(id, value)
    if (family) output[id] = family
  }
  return output
}

function sanitizeCatalogs(raw: unknown): Catalog[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(isRecord)
    .map((cat) => {
      const items: CatalogItem[] = Array.isArray(cat.items)
        ? cat.items.filter(isRecord).map((item) => {
            const familyId =
              isRecord(item.family) && typeof item.family.id === 'string'
                ? item.family.id
                : toString(item.id) || crypto.randomUUID()
            const material = isRecord(item.material)
              ? sanitizeMaterials({ m: item.material }).m
              : undefined
            const family = sanitizeFamily(familyId, item.family) ?? undefined
            const catalogItem: CatalogItem = {
              id: toString(item.id) || crypto.randomUUID(),
              name: toString(item.name, 'Item'),
              properties: isRecord(item.properties)
                ? Object.fromEntries(
                    Object.entries(item.properties).filter(
                      ([, v]) => typeof v === 'number' || typeof v === 'string',
                    ) as [string, string | number][],
                  )
                : {},
              cost: toNumber(item.cost, 0),
              manufacturer: toString(item.manufacturer, 'Unknown'),
            }
            if (material) catalogItem.material = material
            if (family) catalogItem.family = family
            return catalogItem
          })
        : []
      const type: CatalogType = CATALOG_TYPES.includes(cat.type as CatalogType)
        ? (cat.type as CatalogType)
        : 'Furniture'
      return {
        id: toString(cat.id) || crypto.randomUUID(),
        name: toString(cat.name, 'Catalog'),
        type,
        items,
      }
    })
}

function sanitizeObjects(raw: unknown): Record<string, BimObject> {
  if (!isRecord(raw)) return {}
  const sanitized: Record<string, BimObject> = {}

  for (const [id, rawObject] of Object.entries(raw)) {
    if (!isRecord(rawObject)) continue
    const category = rawObject.category
    const common = sanitizeCommonObjectFields(id, rawObject)
    if (!common) continue

    if (category === 'Family' && typeof rawObject.familyId === 'string') {
      const overrides: Record<string, number> = {}
      if (isRecord(rawObject.overrides)) {
        for (const [key, value] of Object.entries(rawObject.overrides)) {
          if (typeof value === 'number' && Number.isFinite(value)) overrides[key] = value
        }
      }
      sanitized[id] = {
        ...common,
        category: 'Family',
        familyId: rawObject.familyId,
        overrides,
      }
      continue
    }

    if (!isRecord(rawObject.params)) continue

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

    if (category === 'Roof' && isRecord(rawObject.params)) {
      const corners = sanitizeRoofCorners(rawObject.params.corners)
      if (corners) {
        sanitized[id] = {
          ...common,
          category: 'Roof',
          params: {
            corners,
            thickness: toNumber(rawObject.params.thickness, 0.2),
            slope: toNumber(rawObject.params.slope, 25),
          },
        }
        continue
      }

      if (Array.isArray(rawObject.params.outline)) {
        const outline = rawObject.params.outline.filter(isVec2)
        if (outline.length >= 4) {
          const clicks = [outline[0], outline[1], outline[2], outline[3]] as [
            { x: number; z: number },
            { x: number; z: number },
            { x: number; z: number },
            { x: number; z: number },
          ]
          const bottomY = toNumber(rawObject.params.baseHeight, 0)
          const slope = toNumber(rawObject.params.slope, 25)
          sanitized[id] = {
            ...common,
            category: 'Roof',
            transform: { ...DEFAULT_OBJECT_TRANSFORM },
            params: {
              corners: migrateLegacyRoofOutline(clicks, bottomY, slope),
              thickness: toNumber(rawObject.params.thickness, 0.2),
              slope,
            },
          }
        }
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
      continue
    }

    if (
      (category === 'Pipe' || category === 'Cable') &&
      isVec2(rawObject.params.start) &&
      isVec2(rawObject.params.end)
    ) {
      sanitized[id] = {
        ...common,
        category,
        params: {
          start: rawObject.params.start,
          end: rawObject.params.end,
          diameter: toNumber(
            rawObject.params.diameter,
            category === 'Pipe' ? 0.05 : 0.02,
          ),
          elevation: toNumber(rawObject.params.elevation, 0),
          group: toString(rawObject.params.group, ''),
        },
      } as BimObject
      continue
    }

    if (category === 'PlumbingFixture' && typeof rawObject.subtype === 'string') {
      const subtype = rawObject.subtype
      if (!['valve', 'pump', 'tank', 'tee', 'elbow'].includes(subtype)) continue
      sanitized[id] = {
        ...common,
        category: 'PlumbingFixture',
        subtype: subtype as 'valve' | 'pump' | 'tank' | 'tee' | 'elbow',
        params: {
          width: toNumber(rawObject.params.width, 0.2),
          depth: toNumber(rawObject.params.depth, 0.2),
          height: toNumber(rawObject.params.height, 0.2),
          elevation: toNumber(rawObject.params.elevation, 0),
          group: toString(rawObject.params.group, ''),
          load: toNumber(rawObject.params.load, 0),
        },
      }
      continue
    }

    if (category === 'ElectricalFixture' && typeof rawObject.subtype === 'string') {
      const subtype = rawObject.subtype
      if (!['panel', 'switch', 'outlet', 'light'].includes(subtype)) continue
      sanitized[id] = {
        ...common,
        category: 'ElectricalFixture',
        subtype: subtype as 'panel' | 'switch' | 'outlet' | 'light',
        params: {
          width: toNumber(rawObject.params.width, 0.2),
          depth: toNumber(rawObject.params.depth, 0.2),
          height: toNumber(rawObject.params.height, 0.2),
          elevation: toNumber(rawObject.params.elevation, 0),
          group: toString(rawObject.params.group, ''),
          load: toNumber(rawObject.params.load, 0),
        },
      }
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
    families: sanitizeFamilies(data.families),
    catalogs: sanitizeCatalogs(data.catalogs),
    settings: {
      gridSize: toNumber(isRecord(data.settings) ? data.settings.gridSize : undefined, 0.5),
      snapToGrid:
        isRecord(data.settings) && typeof data.settings.snapToGrid === 'boolean'
          ? data.settings.snapToGrid
          : true,
      snapToAngle:
        isRecord(data.settings) && typeof data.settings.snapToAngle === 'boolean'
          ? data.settings.snapToAngle
          : false,
      angleSnapIncrement: toNumber(
        isRecord(data.settings) ? data.settings.angleSnapIncrement : undefined,
        15,
      ),
    },
  }
}
