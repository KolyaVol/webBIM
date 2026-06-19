import { describe, expect, it, beforeEach } from 'vitest'
import { useProjectStore } from './projectStore'
import { useTerminalStore } from './terminalStore'
import { createDoor, createWall, createWindow, createFloor } from '@/core/objectFactory'

describe('projectStore', () => {
  beforeEach(() => {
    useTerminalStore.getState().clear()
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

  it('deletes selected objects', () => {
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 3, z: 0 })
    const floor = createFloor(levelId, [
      { x: 0, z: 0 },
      { x: 2, z: 0 },
      { x: 2, z: 2 },
    ])

    useProjectStore.getState().addObject(wall)
    useProjectStore.getState().addObject(floor)
    useProjectStore.getState().select([wall.id, floor.id])
    useProjectStore.getState().deleteSelection()

    const objects = useProjectStore.getState().project.objects
    expect(objects[wall.id]).toBeUndefined()
    expect(objects[floor.id]).toBeUndefined()
    expect(useProjectStore.getState().selectedIds).toEqual([])
  })

  it('copies and pastes selection with new ids', () => {
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 2, z: 0 })

    useProjectStore.getState().addObject(wall)
    useProjectStore.getState().select([wall.id])
    useProjectStore.getState().copySelection()
    useProjectStore.getState().pasteClipboard()

    const objects = Object.values(useProjectStore.getState().project.objects)
    expect(objects).toHaveLength(2)
    expect(useProjectStore.getState().selectedIds).toHaveLength(1)
    expect(useProjectStore.getState().selectedIds[0]).not.toBe(wall.id)
  })

  it('undoes and redoes object addition', () => {
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 2, z: 0 })

    useProjectStore.getState().addObject(wall)
    expect(useProjectStore.getState().project.objects[wall.id]).toBeTruthy()

    useProjectStore.getState().undo()
    expect(useProjectStore.getState().project.objects[wall.id]).toBeUndefined()

    useProjectStore.getState().redo()
    expect(useProjectStore.getState().project.objects[wall.id]).toBeTruthy()
  })

  it('updates project settings', () => {
    useProjectStore.getState().updateProjectSettings({ gridSize: 0.1, snapToAngle: true })
    const settings = useProjectStore.getState().project.settings
    expect(settings.gridSize).toBe(0.1)
    expect(settings.snapToAngle).toBe(true)
  })

  it('prevents deleting locked objects', () => {
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 3, z: 0 })
    const floor = createFloor(levelId, [
      { x: 0, z: 0 },
      { x: 2, z: 0 },
      { x: 2, z: 2 },
    ])

    useProjectStore.getState().addObject(wall)
    useProjectStore.getState().addObject(floor)
    useProjectStore.getState().setObjectsLocked([wall.id], true)
    useProjectStore.getState().select([wall.id, floor.id])
    useTerminalStore.getState().clear()
    useProjectStore.getState().deleteSelection()

    const objects = useProjectStore.getState().project.objects
    expect(objects[wall.id]).toBeTruthy()
    expect(objects[floor.id]).toBeUndefined()
    expect(useProjectStore.getState().selectedIds).toEqual([wall.id])

    const warns = useTerminalStore.getState().entries.filter((e) => e.level === 'warn')
    expect(warns.some((e) => e.message.includes('Skipped'))).toBe(true)
  })

  it('warns when all selected objects are locked on delete', () => {
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 3, z: 0 })
    useProjectStore.getState().addObject(wall)
    useProjectStore.getState().setObjectsLocked([wall.id], true)
    useProjectStore.getState().select([wall.id])
    useTerminalStore.getState().clear()
    useProjectStore.getState().deleteSelection()

    const warns = useTerminalStore.getState().entries.filter((e) => e.level === 'warn')
    expect(warns).toHaveLength(1)
    expect(warns[0].message).toContain('locked')
    expect(warns[0].detail).toContain(wall.id)
  })

  it('prevents updating locked objects except lock toggle', () => {
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 2, z: 0 })
    useProjectStore.getState().addObject(wall)
    useProjectStore.getState().setObjectsLocked([wall.id], true)

    useTerminalStore.getState().clear()
    useProjectStore.getState().updateObject(wall.id, { name: 'Changed' })
    expect(useProjectStore.getState().project.objects[wall.id].name).not.toBe('Changed')
    expect(useTerminalStore.getState().entries.some((e) => e.message.includes('rename'))).toBe(true)

    useProjectStore.getState().updateObject(wall.id, { locked: false })
    expect(useProjectStore.getState().project.objects[wall.id].locked).toBe(false)
  })

  it('warns when assigning material to locked objects', () => {
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 2, z: 0 })
    const materialId = Object.keys(useProjectStore.getState().project.materials)[0]

    useProjectStore.getState().addObject(wall)
    useProjectStore.getState().setObjectsLocked([wall.id], true)
    useTerminalStore.getState().clear()
    useProjectStore.getState().assignMaterial([wall.id], materialId)

    const warns = useTerminalStore.getState().entries.filter((e) => e.level === 'warn')
    expect(warns).toHaveLength(1)
    expect(warns[0].message).toContain('assigning material')
  })

  it('toggles object lock', () => {
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 2, z: 0 })
    useProjectStore.getState().addObject(wall)

    useProjectStore.getState().toggleObjectLock(wall.id)
    expect(useProjectStore.getState().project.objects[wall.id].locked).toBe(true)

    useProjectStore.getState().toggleObjectLock(wall.id)
    expect(useProjectStore.getState().project.objects[wall.id].locked).toBe(false)
  })
})
