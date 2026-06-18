import { describe, expect, it } from 'vitest'
import {
  calculateSystemsReport,
  USAGE_HOURS_PER_DAY,
} from './systemsTakeoff'
import {
  createCable,
  createElectricalFixture,
  createPipe,
  createPlumbingFixture,
} from '@/core/objectFactory'

describe('calculateSystemsReport', () => {
  it('aggregates plumbing pipe length and fittings', () => {
    const pipe = createPipe('l1', { x: 0, z: 0 }, { x: 5, z: 0 })
    pipe.params.group = 'CW'
    const valve = createPlumbingFixture('l1', 'valve', { x: 2, z: 0 })
    valve.params.group = 'CW'
    const tee = createPlumbingFixture('l1', 'tee', { x: 3, z: 0 })

    const report = calculateSystemsReport({
      [pipe.id]: pipe,
      [valve.id]: valve,
      [tee.id]: tee,
    })

    expect(report.plumbing.totalPipeLength).toBeCloseTo(5)
    expect(report.plumbing.fittingCounts.valve).toBe(1)
    expect(report.plumbing.fittingCounts.tee).toBe(1)
    expect(report.plumbing.bySystem.find((s) => s.group === 'CW')?.pipeLength).toBeCloseTo(5)
  })

  it('aggregates electrical cable length and circuit load', () => {
    const cable = createCable('l1', { x: 0, z: 0 }, { x: 8, z: 0 })
    const light = createElectricalFixture('l1', 'light', { x: 4, z: 0 })
    light.params.group = 'L1'
  light.params.load = 100
    const outlet = createElectricalFixture('l1', 'outlet', { x: 6, z: 0 })
    outlet.params.group = 'L1'

    const report = calculateSystemsReport({
      [cable.id]: cable,
      [light.id]: light,
      [outlet.id]: outlet,
    })

    expect(report.electrical.totalCableLength).toBeCloseTo(8)
    expect(report.electrical.connectedLoad).toBeCloseTo(100)
    expect(report.electrical.byCircuit.find((c) => c.group === 'L1')?.load).toBeCloseTo(100)
    expect(report.electrical.estimatedConsumptionKwhPerDay).toBeCloseTo(
      (100 * USAGE_HOURS_PER_DAY) / 1000,
    )
  })
})
