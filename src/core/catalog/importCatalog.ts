import { nanoid } from 'nanoid'
import type { Catalog, CatalogItem, CatalogType } from '@/types/catalog'
import { CATALOG_TYPES } from '@/types/catalog'
import type { ObjectFamily, FamilyParameter, FamilyPrimitive, ValueExpr } from '@/types/family'
import type { Material } from '@/types/material'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function toNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function toString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function sanitizeValueExpr(value: unknown): ValueExpr {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (isRecord(value) && typeof value.param === 'string') {
    return {
      param: value.param,
      scale: typeof value.scale === 'number' ? value.scale : undefined,
      offset: typeof value.offset === 'number' ? value.offset : undefined,
    }
  }
  return 0
}

function sanitizeVec3Expr(value: unknown): { x: ValueExpr; y: ValueExpr; z: ValueExpr } {
  const r = isRecord(value) ? value : {}
  return {
    x: sanitizeValueExpr(r.x),
    y: sanitizeValueExpr(r.y),
    z: sanitizeValueExpr(r.z),
  }
}

function sanitizeFamily(value: unknown): ObjectFamily | undefined {
  if (!isRecord(value)) return undefined
  const parameters: FamilyParameter[] = Array.isArray(value.parameters)
    ? value.parameters.filter(isRecord).map((p) => ({
        name: toString(p.name),
        label: toString(p.label, toString(p.name)),
        value: toNumber(p.value, 0),
        min: typeof p.min === 'number' ? p.min : undefined,
        max: typeof p.max === 'number' ? p.max : undefined,
      }))
    : []
  const primitives: FamilyPrimitive[] = Array.isArray(value.primitives)
    ? value.primitives.filter(isRecord).map((p) => ({
        shape: p.shape === 'cylinder' ? 'cylinder' : 'box',
        size: sanitizeVec3Expr(p.size),
        position: sanitizeVec3Expr(p.position),
        materialSlot: toNumber(p.materialSlot, 0),
      }))
    : []
  if (primitives.length === 0) return undefined
  return {
    id: nanoid(),
    name: toString(value.name, 'Family'),
    parameters,
    primitives,
  }
}

function sanitizeMaterial(value: unknown): Material | undefined {
  if (!isRecord(value)) return undefined
  return {
    id: nanoid(),
    name: toString(value.name, 'Material'),
    density: toNumber(value.density, 1000),
    cost: toNumber(value.cost, 0),
    thermalConductivity: toNumber(value.thermalConductivity, 0),
    fireRating: toString(value.fireRating, 'N/A'),
    color: toString(value.color, '#94a3b8'),
    opacity: toNumber(value.opacity, 1),
  }
}

function sanitizeProperties(value: unknown): Record<string, string | number> {
  if (!isRecord(value)) return {}
  const out: Record<string, string | number> = {}
  for (const [k, v] of Object.entries(value)) {
    if (typeof v === 'number' || typeof v === 'string') out[k] = v
  }
  return out
}

function sanitizeItem(value: unknown): CatalogItem | null {
  if (!isRecord(value)) return null
  const name = toString(value.name)
  if (!name) return null
  return {
    id: nanoid(),
    name,
    properties: sanitizeProperties(value.properties),
    cost: toNumber(value.cost, 0),
    manufacturer: toString(value.manufacturer, 'Unknown'),
    material: sanitizeMaterial(value.material),
    family: sanitizeFamily(value.family),
  }
}

function sanitizeType(value: unknown): CatalogType {
  return CATALOG_TYPES.includes(value as CatalogType) ? (value as CatalogType) : 'Furniture'
}

export function parseCatalog(json: string): Catalog {
  const data = JSON.parse(json) as unknown
  if (!isRecord(data)) throw new Error('Invalid catalog file')
  const items = Array.isArray(data.items)
    ? data.items.map(sanitizeItem).filter((i): i is CatalogItem => i !== null)
    : []
  if (items.length === 0) throw new Error('Catalog has no valid items')
  return {
    id: nanoid(),
    name: toString(data.name, 'Imported Catalog'),
    type: sanitizeType(data.type),
    items,
  }
}

export function importCatalogFile(): Promise<Catalog> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) {
        reject(new Error('No file selected'))
        return
      }
      try {
        resolve(parseCatalog(await file.text()))
      } catch (e) {
        reject(e)
      }
    }
    input.click()
  })
}
