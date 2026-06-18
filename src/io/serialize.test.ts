import { describe, expect, it } from 'vitest'
import { deserializeProject, serializeProject } from './serialize'
import { buildSampleProject } from '@/test/helpers'
import { SCHEMA_VERSION } from '@/types/project'

describe('serializeProject', () => {
  it('round-trips a full project', () => {
    const original = buildSampleProject()
    const json = serializeProject(original)
    const restored = deserializeProject(json)

    expect(restored.name).toBe(original.name)
    expect(restored.levels).toEqual(original.levels)
    expect(restored.settings).toEqual(original.settings)
    expect(Object.keys(restored.objects)).toHaveLength(Object.keys(original.objects).length)
    expect(restored.objects).toEqual(original.objects)
    expect(restored.families).toEqual(original.families)
    expect(restored.catalogs).toEqual(original.catalogs)
    expect(restored.schemaVersion).toBe(SCHEMA_VERSION)
  })

  it('includes schema version in output', () => {
    const project = buildSampleProject()
    const parsed = JSON.parse(serializeProject(project))
    expect(parsed.schemaVersion).toBe(SCHEMA_VERSION)
  })
})

describe('deserializeProject', () => {
  it('throws on invalid json shape', () => {
    expect(() => deserializeProject('"not-an-object"')).toThrow('Invalid project file')
    expect(() => deserializeProject('{}')).toThrow('Invalid project levels')
  })

  it('sanitizes malformed objects instead of crashing', () => {
    const json = JSON.stringify({
      schemaVersion: 1,
      id: 'p1',
      name: 'Broken',
      levels: [{ id: 'l1', name: 'Level 1', elevation: 0 }],
      objects: {
        badWall: {
          category: 'Wall',
          levelId: 'l1',
          params: { start: { x: 'bad', z: 0 }, end: { x: 1, z: 0 } },
        },
        goodWall: {
          id: 'w1',
          type: 'Wall',
          name: 'Wall 1',
          category: 'Wall',
          levelId: 'l1',
          materialIds: [],
          metadata: {},
          relationships: [],
          params: {
            start: { x: 0, z: 0 },
            end: { x: 4, z: 0 },
            height: 3,
            thickness: 0.2,
            structural: true,
          },
        },
      },
      materials: {},
      settings: { gridSize: 0.5, snapToGrid: true },
    })

    const project = deserializeProject(json)
    expect(Object.keys(project.objects)).toEqual(['goodWall'])
    expect(project.objects.goodWall.category).toBe('Wall')
  })

  it('migrates legacy rotation number to transform', () => {
    const json = JSON.stringify({
      schemaVersion: 1,
      id: 'p1',
      name: 'Legacy',
      levels: [{ id: 'l1', name: 'Level 1', elevation: 0 }],
      objects: {
        w1: {
          id: 'w1',
          type: 'Wall',
          name: 'Wall 1',
          category: 'Wall',
          levelId: 'l1',
          materialIds: [],
          metadata: {},
          relationships: [],
          rotation: 45,
          params: {
            start: { x: 0, z: 0 },
            end: { x: 4, z: 0 },
            height: 3,
            thickness: 0.2,
            structural: true,
          },
        },
      },
      materials: {},
      settings: { gridSize: 0.5, snapToGrid: true },
    })

    const project = deserializeProject(json)
    expect(project.objects.w1.transform.rotation.z).toBeCloseTo(45)
    expect(project.objects.w1.transform.localRotation).toEqual({ x: 0, y: 0, z: 0 })
    expect(project.objects.w1.transform.position).toEqual({ x: 0, z: 0 })
    expect(project.objects.w1.transform.anchor).toEqual({ kind: 'center' })
  })

  it('applies defaults for missing material fields', () => {
    const json = JSON.stringify({
      schemaVersion: 1,
      id: 'p1',
      name: 'Materials',
      levels: [{ id: 'l1', name: 'Level 1', elevation: 0 }],
      objects: {},
      materials: {
        m1: { id: 'm1', name: 'Test' },
      },
      settings: {},
    })

    const project = deserializeProject(json)
    expect(project.materials.m1.color).toBe('#94a3b8')
    expect(project.materials.m1.density).toBe(1000)
    expect(project.settings.gridSize).toBe(0.5)
    expect(project.settings.snapToGrid).toBe(true)
  })

  it('round-trips phase 3 system objects', () => {
    const original = buildSampleProject()
    const levelId = original.levels[0].id
    const pipe = {
      id: 'pipe-1',
      type: 'Pipe',
      name: 'Pipe 1',
      category: 'Pipe' as const,
      levelId,
      materialIds: [],
      metadata: {},
      relationships: [],
      transform: {
        position: { x: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        localRotation: { x: 0, y: 0, z: 0 },
        anchor: { kind: 'center' as const },
      },
      params: {
        start: { x: 0, z: 0 },
        end: { x: 5, z: 0 },
        diameter: 0.05,
        elevation: 1,
        group: 'CW',
      },
    }
    const fixture = {
      id: 'fix-1',
      type: 'ElectricalFixture',
      name: 'Light 1',
      category: 'ElectricalFixture' as const,
      subtype: 'light' as const,
      levelId,
      materialIds: [],
      metadata: {},
      relationships: [],
      transform: {
        position: { x: 2, z: 2 },
        rotation: { x: 0, y: 0, z: 0 },
        localRotation: { x: 0, y: 0, z: 0 },
        anchor: { kind: 'center' as const },
      },
      params: {
        width: 0.3,
        depth: 0.3,
        height: 0.1,
        elevation: 2.5,
        group: 'L1',
        load: 60,
      },
    }
    original.objects[pipe.id] = pipe
    original.objects[fixture.id] = fixture

    const restored = deserializeProject(serializeProject(original))
    expect(restored.objects['pipe-1'].category).toBe('Pipe')
    expect(restored.objects['fix-1'].category).toBe('ElectricalFixture')
    if (restored.objects['fix-1'].category === 'ElectricalFixture') {
      expect(restored.objects['fix-1'].subtype).toBe('light')
      expect(restored.objects['fix-1'].params.load).toBe(60)
    }
  })
})
