import type { BufferGeometry } from 'three'
import type { Project } from '@/types/project'
import { createEmptyProject, createWall, createFloor, createWindow, createDoor } from '@/core/objectFactory'

export function vertexCount(geometry: BufferGeometry): number {
  return geometry.getAttribute('position')?.count ?? 0
}

export function buildSampleProject(): Project {
  const project = createEmptyProject('Test Project')
  const levelId = project.levels[0].id
  const materialId = Object.keys(project.materials)[0]

  const wall = createWall(levelId, { x: 0, z: 0 }, { x: 5, z: 0 }, materialId)
  const floor = createFloor(
    levelId,
    [
      { x: 0, z: 0 },
      { x: 5, z: 0 },
      { x: 5, z: 4 },
      { x: 0, z: 4 },
    ],
    materialId,
  )
  const window = createWindow(levelId, wall.id, { offset: 2.5, width: 1.2, height: 1.2, sillHeight: 0.9 }, materialId)
  const door = createDoor(levelId, wall.id, { offset: 4, width: 0.9, height: 2.1, sillHeight: 0 }, materialId)

  project.objects = {
    [wall.id]: wall,
    [floor.id]: floor,
    [window.id]: window,
    [door.id]: door,
  }

  return project
}
