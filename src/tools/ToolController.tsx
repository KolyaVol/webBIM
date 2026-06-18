import { useCallback, useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Vec2, WallObject } from '@/types/bim'
import { useProjectStore } from '@/state/projectStore'
import { createDoor, createFloor, createWall, createWindow } from '@/core/objectFactory'
import { snapPoint, projectPointOnWall } from '@/tools/snap'
import { getTransformedWallEndpointsXZ } from '@/core/transform'

export function ToolController() {
  const { gl, camera } = useThree()
  const activeTool = useProjectStore((s) => s.activeTool)
  const activeLevelId = useProjectStore((s) => s.activeLevelId)
  const project = useProjectStore((s) => s.project)
  const addObject = useProjectStore((s) => s.addObject)

  const wallStart = useRef<Vec2 | null>(null)
  const floorPoints = useRef<Vec2[]>([])

  const defaultMaterialId = Object.values(project.materials)[0]?.id

  const handlePointerDown = useCallback(
    (e: PointerEvent) => {
      if (e.button !== 0) return
      const rect = gl.domElement.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1

      const raycaster = new THREE.Raycaster()
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera)
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
      const hit = new THREE.Vector3()
      if (!raycaster.ray.intersectPlane(plane, hit)) return

      const gridSize = project.settings.gridSize
      const snap = project.settings.snapToGrid
      const point = snap ? snapPoint({ x: hit.x, z: hit.z }, gridSize) : { x: hit.x, z: hit.z }

      if (activeTool === 'wall') {
        if (!wallStart.current) {
          wallStart.current = point
        } else {
          const wall = createWall(activeLevelId, wallStart.current, point, defaultMaterialId)
          addObject(wall)
          wallStart.current = null
        }
        return
      }

      if (activeTool === 'floor') {
        floorPoints.current.push(point)
        return
      }

      if (activeTool === 'window' || activeTool === 'door') {
        const walls = Object.values(project.objects).filter(
          (o): o is WallObject => o.category === 'Wall' && o.levelId === activeLevelId,
        )
        let bestWall: (typeof walls)[0] | null = null
        let bestDist = Infinity
        let bestOffset = 0

        for (const wall of walls) {
          const { start, end } = getTransformedWallEndpointsXZ(wall)
          const { distance, offset } = projectPointOnWall(point, start, end)
          if (distance < bestDist && distance < 1) {
            bestDist = distance
            bestWall = wall
            bestOffset = offset
          }
        }

        if (bestWall) {
          const opening =
            activeTool === 'window'
              ? createWindow(activeLevelId, bestWall.id, { offset: bestOffset }, defaultMaterialId)
              : createDoor(activeLevelId, bestWall.id, { offset: bestOffset }, defaultMaterialId)
          addObject(opening)
        }
      }
    },
    [activeTool, activeLevelId, project, addObject, gl, camera, defaultMaterialId],
  )

  const handleDoubleClick = useCallback(() => {
    if (activeTool !== 'floor' || floorPoints.current.length < 3) return
    const floor = createFloor(activeLevelId, [...floorPoints.current], defaultMaterialId)
    addObject(floor)
    floorPoints.current = []
  }, [activeTool, activeLevelId, addObject, defaultMaterialId])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        wallStart.current = null
        floorPoints.current = []
      }
      if (e.key === 'Enter' && activeTool === 'floor' && floorPoints.current.length >= 3) {
        const floor = createFloor(activeLevelId, [...floorPoints.current], defaultMaterialId)
        addObject(floor)
        floorPoints.current = []
      }
    },
    [activeTool, activeLevelId, addObject, defaultMaterialId],
  )

  useEffect(() => {
    const el = gl.domElement
    el.addEventListener('pointerdown', handlePointerDown)
    el.addEventListener('dblclick', handleDoubleClick)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      el.removeEventListener('pointerdown', handlePointerDown)
      el.removeEventListener('dblclick', handleDoubleClick)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [gl, handlePointerDown, handleDoubleClick, handleKeyDown])

  return null
}
