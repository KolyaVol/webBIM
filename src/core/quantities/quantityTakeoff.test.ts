import { describe, expect, it } from 'vitest'
import { calculateQuantities } from './quantityTakeoff'
import { buildSampleProject } from '@/test/helpers'
import { createRoof } from '@/core/objectFactory'

describe('calculateQuantities', () => {
  it('calculates wall area and volume', () => {
    const project = buildSampleProject()
    const report = calculateQuantities(project.objects, project.materials, project.families)

    const wallLine = report.lines.find((l) => l.category === 'Wall')
    expect(wallLine).toBeTruthy()
    expect(wallLine!.area).toBeCloseTo(15, 0)
    expect(wallLine!.volume).toBeGreaterThan(0)
  })

  it('calculates floor area and volume', () => {
    const project = buildSampleProject()
    const report = calculateQuantities(project.objects, project.materials, project.families)

    const floorLine = report.lines.find((l) => l.category === 'Floor')
    expect(floorLine).toBeTruthy()
    expect(floorLine!.area).toBeCloseTo(20, 0)
  })

  it('includes roof quantities', () => {
    const project = buildSampleProject()
    const levelId = project.levels[0].id
    const materialId = Object.keys(project.materials)[0]
    const roof = createRoof(
      levelId,
      [
        { x: 0, y: 0, z: 0 },
        { x: 5, y: 0, z: 0 },
        { x: 0, y: 2, z: 4 },
        { x: 5, y: 2, z: 4 },
      ],
      materialId,
    )
    project.objects[roof.id] = roof

    const report = calculateQuantities(project.objects, project.materials, project.families)
    const roofLine = report.lines.find((l) => l.category === 'Roof')
    expect(roofLine).toBeTruthy()
    expect(roofLine!.area).toBeGreaterThan(15)
  })

  it('aggregates material summary and total cost', () => {
    const project = buildSampleProject()
    const report = calculateQuantities(project.objects, project.materials, project.families)

    expect(report.materialSummary.length).toBeGreaterThan(0)
    expect(report.totalCost).toBeGreaterThan(0)
  })
})
