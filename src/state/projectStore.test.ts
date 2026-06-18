import { describe, expect, it, beforeEach } from 'vitest'
import { useProjectStore } from './projectStore'
import { createDoor, createWall, createWindow } from '@/core/objectFactory'

describe('projectStore', () => {
  beforeEach(() => {
    useProjectStore.getState().newProject('Store Test')
  })

  it('starts with empty selection and select tool', () => {
    const state = useProjectStore.getState()
    expect(state.selectedIds).toEqual([])
    expect(state.activeTool).toBe('select')
    expect(Object.keys(state.project.objects)).toHaveLength(0)
  })

  it('adds and updates objects', () => {
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 3, z: 0 })
    useProjectStore.getState().addObject(wall)
    expect(useProjectStore.getState().project.objects[wall.id]).toBeTruthy()

    useProjectStore.getState().updateObject(wall.id, { name: 'Updated Wall' })
    expect(useProjectStore.getState().project.objects[wall.id].name).toBe('Updated Wall')
  })

  it('removes wall and hosted openings', () => {
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 4, z: 0 })
    const window = createWindow(levelId, wall.id, { offset: 2 })
    const door = createDoor(levelId, wall.id, { offset: 3 })

    useProjectStore.getState().addObject(wall)
    useProjectStore.getState().addObject(window)
    useProjectStore.getState().addObject(door)

    useProjectStore.getState().removeObject(wall.id)

    const objects = useProjectStore.getState().project.objects
    expect(objects[wall.id]).toBeUndefined()
    expect(objects[window.id]).toBeUndefined()
    expect(objects[door.id]).toBeUndefined()
  })

  it('supports additive and replacement selection', () => {
    useProjectStore.getState().select(['a'])
    useProjectStore.getState().select(['b'], true)
    expect(useProjectStore.getState().selectedIds).toEqual(['a', 'b'])

    useProjectStore.getState().select(['c'])
    expect(useProjectStore.getState().selectedIds).toEqual(['c'])

    useProjectStore.getState().clearSelection()
    expect(useProjectStore.getState().selectedIds).toEqual([])
  })

  it('clears selection when switching away from select tool', () => {
    useProjectStore.getState().select(['obj-1'])
    useProjectStore.getState().setTool('wall')
    expect(useProjectStore.getState().selectedIds).toEqual([])
    expect(useProjectStore.getState().activeTool).toBe('wall')
  })

  it('assigns material to selected objects', () => {
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 2, z: 0 })
    const materialId = Object.keys(useProjectStore.getState().project.materials)[0]

    useProjectStore.getState().addObject(wall)
    useProjectStore.getState().assignMaterial([wall.id], materialId)

    expect(useProjectStore.getState().project.objects[wall.id].materialIds).toEqual([materialId])
  })

  it('adds custom materials to project', () => {
    const material = useProjectStore.getState().addMaterial('Tile', '#abcdef')
    expect(useProjectStore.getState().project.materials[material.id].name).toBe('Tile')
  })

  it('loads project and resets selection', () => {
    useProjectStore.getState().select(['stale'])
    const project = useProjectStore.getState().project
    project.name = 'Loaded Project'

    useProjectStore.getState().loadProject(project)
    expect(useProjectStore.getState().project.name).toBe('Loaded Project')
    expect(useProjectStore.getState().selectedIds).toEqual([])
  })
})
