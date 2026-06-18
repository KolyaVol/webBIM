import type { BimObject } from '@/types/bim'
import type { Material } from '@/types/material'
import type { ObjectFamily } from '@/types/family'
import { resolveParamValues } from '@/types/family'
import { roofQuadArea } from '@/core/roofCorners'
import { wallLength } from '@/core/geometry/utils'
import { networkVolume } from '@/core/geometry/networkGeometry'
import { fixtureVolume } from '@/core/geometry/fixtureGeometry'

export type QuantityLine = {
  objectId: string
  objectName: string
  category: string
  materialName: string
  area: number
  volume: number
  weight: number
  cost: number
}

export type MaterialSummary = {
  materialName: string
  volume: number
  weight: number
  cost: number
}

export type QuantityReport = {
  lines: QuantityLine[]
  materialSummary: MaterialSummary[]
  totalCost: number
}

function polygonArea(outline: { x: number; z: number }[]): number {
  if (outline.length < 3) return 0
  let sum = 0
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i]
    const b = outline[(i + 1) % outline.length]
    sum += a.x * b.z - b.x * a.z
  }
  return Math.abs(sum) / 2
}

function familyVolume(family: ObjectFamily, overrides: Record<string, number>): number {
  const values = resolveParamValues(family, overrides)
  let volume = 0
  for (const primitive of family.primitives) {
    const sx = Math.max(0, evaluate(primitive.size.x, values))
    const sy = Math.max(0, evaluate(primitive.size.y, values))
    const sz = Math.max(0, evaluate(primitive.size.z, values))
    if (primitive.shape === 'cylinder') {
      volume += Math.PI * ((sx / 2) ** 2 + (sz / 2) ** 2) / 2 * sy
    } else {
      volume += sx * sy * sz
    }
  }
  return volume
}

function evaluate(expr: number | { param: string; scale?: number; offset?: number }, values: Record<string, number>): number {
  if (typeof expr === 'number') return expr
  const base = values[expr.param] ?? 0
  return base * (expr.scale ?? 1) + (expr.offset ?? 0)
}

function resolveMaterial(
  materialIds: string[],
  materials: Record<string, Material>,
): Material | null {
  const id = materialIds[0]
  return id && materials[id] ? materials[id] : null
}

export function calculateQuantities(
  objects: Record<string, BimObject>,
  materials: Record<string, Material>,
  families: Record<string, ObjectFamily>,
): QuantityReport {
  const lines: QuantityLine[] = []

  for (const obj of Object.values(objects)) {
    const material = resolveMaterial(obj.materialIds, materials)
    const materialName = material?.name ?? 'Unassigned'
    const density = material?.density ?? 0
    const costPerUnit = material?.cost ?? 0

    let area = 0
    let volume = 0

    switch (obj.category) {
      case 'Wall': {
        const length = wallLength(obj.params.start, obj.params.end)
        area = length * obj.params.height
        volume = area * obj.params.thickness
        break
      }
      case 'Floor': {
        area = polygonArea(obj.params.outline)
        volume = area * obj.params.thickness
        break
      }
      case 'Roof': {
        area = roofQuadArea(obj.params.corners)
        volume = area * obj.params.thickness
        break
      }
      case 'Window':
      case 'Door': {
        area = obj.params.width * obj.params.height
        volume = area * 0.05
        break
      }
      case 'Family': {
        const family = families[obj.familyId]
        if (family) volume = familyVolume(family, obj.overrides)
        break
      }
      case 'Pipe':
      case 'Cable': {
        volume = networkVolume(obj.params)
        break
      }
      case 'PlumbingFixture':
      case 'ElectricalFixture': {
        volume = fixtureVolume(obj.params)
        break
      }
    }

    const weight = volume * density
    const cost = volume * costPerUnit

    if (area > 0 || volume > 0) {
      lines.push({
        objectId: obj.id,
        objectName: obj.name,
        category: obj.category,
        materialName,
        area,
        volume,
        weight,
        cost,
      })
    }
  }

  const summaryMap = new Map<string, MaterialSummary>()
  for (const line of lines) {
    const existing = summaryMap.get(line.materialName) ?? {
      materialName: line.materialName,
      volume: 0,
      weight: 0,
      cost: 0,
    }
    existing.volume += line.volume
    existing.weight += line.weight
    existing.cost += line.cost
    summaryMap.set(line.materialName, existing)
  }

  const materialSummary = [...summaryMap.values()].sort((a, b) =>
    a.materialName.localeCompare(b.materialName),
  )
  const totalCost = materialSummary.reduce((sum, row) => sum + row.cost, 0)

  return { lines, materialSummary, totalCost }
}
