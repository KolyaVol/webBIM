import { describe, expect, it, beforeEach } from 'vitest'
import {
  createDoor,
  createEmptyProject,
  createFloor,
  createWall,
  createWindow,
  resetNameCounters,
} from './objectFactory'

describe('createEmptyProject', () => {
  it('creates project with one level and default materials', () => {
    const project = createEmptyProject('My Project')
    expect(project.name).toBe('My Project')
    expect(project.levels).toHaveLength(1)
    expect(project.levels[0].name).toBe('Level 1')
    expect(Object.keys(project.materials).length).toBeGreaterThanOrEqual(6)
    expect(Object.keys(project.families).length).toBeGreaterThanOrEqual(2)
    expect(project.catalogs.length).toBeGreaterThanOrEqual(2)
    expect(project.objects).toEqual({})
    expect(project.settings).toEqual({ gridSize: 0.5, snapToGrid: true })
  })
})

describe('object factories', () => {
  beforeEach(() => resetNameCounters())

  it('creates wall with defaults', () => {
    const wall = createWall('level-1', { x: 0, z: 0 }, { x: 4, z: 0 })
    expect(wall.category).toBe('Wall')
    expect(wall.name).toBe('Wall 1')
    expect(wall.params.height).toBe(3)
    expect(wall.params.thickness).toBe(0.2)
    expect(wall.params.structural).toBe(true)
    expect(wall.params.start).toEqual({ x: 0, z: 0 })
    expect(wall.params.end).toEqual({ x: 4, z: 0 })
    expect(wall.transform.rotation.z).toBe(0)
    expect(wall.transform.position).toEqual({ x: 0, z: 0 })
  })

  it('stores global rotation for diagonal walls', () => {
    const wall = createWall('level-1', { x: 0, z: 0 }, { x: 4, z: 4 })
    expect(wall.transform.rotation.z).toBeCloseTo(-45)
    expect(wall.transform.localRotation).toEqual({ x: 0, y: 0, z: 0 })
    expect(wall.params.end.x).toBeCloseTo(Math.hypot(4, 4))
    expect(wall.params.end.z).toBe(0)
    expect(wall.transform.position).toEqual({ x: 0, z: 0 })
  })

  it('creates floor with outline', () => {
    const outline = [
      { x: 0, z: 0 },
      { x: 2, z: 0 },
      { x: 2, z: 2 },
    ]
    const floor = createFloor('level-1', outline)
    expect(floor.category).toBe('Floor')
    expect(floor.params.thickness).toBe(0.25)
    expect(floor.transform.position).toEqual({ x: 0, z: 0 })
    expect(floor.transform.rotation.z).toBe(0)
  })

  it('creates hosted window with defaults', () => {
    const window = createWindow('level-1', 'wall-1', { offset: 2 })
    expect(window.category).toBe('Window')
    expect(window.hostId).toBe('wall-1')
    expect(window.relationships[0]).toEqual({ type: 'hosted', targetId: 'wall-1' })
    expect(window.params.sillHeight).toBe(0.9)
    expect(window.params.offset).toBe(2)
  })

  it('creates hosted door with defaults', () => {
    const door = createDoor('level-1', 'wall-1', { offset: 1 })
    expect(door.category).toBe('Door')
    expect(door.hostId).toBe('wall-1')
    expect(door.params.sillHeight).toBe(0)
    expect(door.params.height).toBe(2.1)
    expect(door.params.width).toBe(0.9)
  })

  it('increments object names per category', () => {
    const wall1 = createWall('level-1', { x: 0, z: 0 }, { x: 1, z: 0 })
    const wall2 = createWall('level-1', { x: 1, z: 0 }, { x: 2, z: 0 })
    expect(wall1.name).toBe('Wall 1')
    expect(wall2.name).toBe('Wall 2')
  })
})
