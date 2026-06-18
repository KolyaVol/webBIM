import type { BimObject } from '@/types/bim'
import { networkSegmentLength } from '@/core/geometry/networkGeometry'

export const USAGE_HOURS_PER_DAY = 8

export type PlumbingSubtypeCount = {
  valve: number
  pump: number
  tank: number
  tee: number
  elbow: number
}

export type PlumbingSystemSummary = {
  group: string
  pipeLength: number
  fittingCounts: PlumbingSubtypeCount
}

export type CircuitLoadSummary = {
  group: string
  load: number
}

export type SystemsReport = {
  plumbing: {
    totalPipeLength: number
    fittingCounts: PlumbingSubtypeCount
    bySystem: PlumbingSystemSummary[]
  }
  electrical: {
    totalCableLength: number
    connectedLoad: number
    estimatedConsumptionKwhPerDay: number
    byCircuit: CircuitLoadSummary[]
  }
}

function emptyPlumbingCounts(): PlumbingSubtypeCount {
  return { valve: 0, pump: 0, tank: 0, tee: 0, elbow: 0 }
}

function addPlumbingSubtype(
  counts: PlumbingSubtypeCount,
  subtype: keyof PlumbingSubtypeCount,
  amount = 1,
): void {
  counts[subtype] += amount
}

export function calculateSystemsReport(objects: Record<string, BimObject>): SystemsReport {
  let totalPipeLength = 0
  let totalCableLength = 0
  let connectedLoad = 0

  const plumbingFittingCounts = emptyPlumbingCounts()
  const plumbingByGroup = new Map<string, PlumbingSystemSummary>()
  const electricalByGroup = new Map<string, CircuitLoadSummary>()

  for (const obj of Object.values(objects)) {
    if (obj.category === 'Pipe') {
      const length = networkSegmentLength(obj.params)
      totalPipeLength += length
      const group = obj.params.group || 'Unassigned'
      const existing = plumbingByGroup.get(group) ?? {
        group,
        pipeLength: 0,
        fittingCounts: emptyPlumbingCounts(),
      }
      existing.pipeLength += length
      plumbingByGroup.set(group, existing)
      continue
    }

    if (obj.category === 'Cable') {
      totalCableLength += networkSegmentLength(obj.params)
      continue
    }

    if (obj.category === 'PlumbingFixture') {
      addPlumbingSubtype(plumbingFittingCounts, obj.subtype)
      const group = obj.params.group || 'Unassigned'
      const existing = plumbingByGroup.get(group) ?? {
        group,
        pipeLength: 0,
        fittingCounts: emptyPlumbingCounts(),
      }
      addPlumbingSubtype(existing.fittingCounts, obj.subtype)
      plumbingByGroup.set(group, existing)
      continue
    }

    if (obj.category === 'ElectricalFixture') {
      connectedLoad += obj.params.load
      const group = obj.params.group || 'Unassigned'
      const existing = electricalByGroup.get(group) ?? { group, load: 0 }
      existing.load += obj.params.load
      electricalByGroup.set(group, existing)
    }
  }

  const bySystem = [...plumbingByGroup.values()].sort((a, b) => a.group.localeCompare(b.group))
  const byCircuit = [...electricalByGroup.values()].sort((a, b) => a.group.localeCompare(b.group))

  return {
    plumbing: {
      totalPipeLength,
      fittingCounts: plumbingFittingCounts,
      bySystem,
    },
    electrical: {
      totalCableLength,
      connectedLoad,
      estimatedConsumptionKwhPerDay: (connectedLoad * USAGE_HOURS_PER_DAY) / 1000,
      byCircuit,
    },
  }
}
