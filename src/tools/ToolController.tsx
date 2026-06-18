import { useCallback, useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import type { Vec3, WallObject } from '@/types/bim'
import { ROOF_CORNER_COUNT } from '@/core/roofCorners'
import { useProjectStore } from '@/state/projectStore'
import {
  createDoor,
  createFamilyInstance,
  createFloor,
  createRoof,
  createWall,
  createWindow,
} from '@/core/objectFactory'
import { getTransformedWallEndpointsXZ } from '@/core/transform'
import { snapGroundPoint } from '@/tools/pointerHit'
import { findNearestWallSnap } from '@/tools/wallSnap'
import { isDraftPreviewTool, shouldShowFamilyPreview } from '@/tools/toolDraftPreview'

export function ToolController() {
  const { gl, camera } = useThree()
  const activeTool = useProjectStore((s) => s.activeTool)
  const activeLevelId = useProjectStore((s) => s.activeLevelId)
  const project = useProjectStore((s) => s.project)
  const placementFamilyId = useProjectStore((s) => s.placementFamilyId)
  const addObject = useProjectStore((s) => s.addObject)
  const setToolDraftPoints = useProjectStore((s) => s.setToolDraftPoints)
  const setGroundCursor = useProjectStore((s) => s.setGroundCursor)
  const setToolDraftCursor = useProjectStore((s) => s.setToolDraftCursor)
  const setRoofDraftCorners = useProjectStore((s) => s.setRoofDraftCorners)
  const clearToolDraft = useProjectStore((s) => s.clearToolDraft)

  const defaultMaterialId = Object.values(project.materials)[0]?.id

  const getGroundPoint = useCallback(
    (clientX: number, clientY: number) =>
      snapGroundPoint(
        gl,
        camera,
        clientX,
        clientY,
        project.settings.gridSize,
        project.settings.snapToGrid,
      ),
    [gl, camera, project.settings.gridSize, project.settings.snapToGrid],
  )

  const finishFloor = useCallback(() => {
    const points = useProjectStore.getState().toolDraftPoints
    if (points.length < 3) return
    addObject(createFloor(activeLevelId, [...points], defaultMaterialId))
    clearToolDraft()
  }, [activeLevelId, addObject, clearToolDraft, defaultMaterialId])

  const handlePointerDown = useCallback(
    (e: PointerEvent) => {
      if (e.button !== 0) return
      const point = getGroundPoint(e.clientX, e.clientY)
      if (!point) return

      if (activeTool === 'wall') {
        const wallStart = useProjectStore.getState().toolDraftPoints[0] ?? null
        if (!wallStart) {
          setToolDraftPoints([point])
        } else {
          addObject(createWall(activeLevelId, wallStart, point, defaultMaterialId))
          clearToolDraft()
        }
        return
      }

      if (activeTool === 'floor') {
        const current = useProjectStore.getState().toolDraftPoints
        setToolDraftPoints([...current, point])
        return
      }

      if (activeTool === 'roof') {
        const { roofDraftCorners, draftPointZ } = useProjectStore.getState()
        if (roofDraftCorners.length >= ROOF_CORNER_COUNT) return
        const corner: Vec3 = { x: point.x, y: draftPointZ, z: point.z }
        const next = [...roofDraftCorners, corner]
        setRoofDraftCorners(next)
        if (next.length === ROOF_CORNER_COUNT) {
          addObject(
            createRoof(
              activeLevelId,
              next as [Vec3, Vec3, Vec3, Vec3],
              defaultMaterialId,
            ),
          )
          clearToolDraft()
        }
        return
      }

      if (activeTool === 'family') {
        if (placementFamilyId && project.families[placementFamilyId]) {
          addObject(
            createFamilyInstance(activeLevelId, placementFamilyId, point, defaultMaterialId),
          )
        }
        return
      }

      if (activeTool === 'window' || activeTool === 'door') {
        const walls = Object.values(project.objects).filter(
          (o): o is WallObject => o.category === 'Wall' && o.levelId === activeLevelId,
        )
        const snap = findNearestWallSnap(point, walls, getTransformedWallEndpointsXZ)
        if (snap) {
          const opening =
            activeTool === 'window'
              ? createWindow(activeLevelId, snap.wall.id, { offset: snap.offset }, defaultMaterialId)
              : createDoor(activeLevelId, snap.wall.id, { offset: snap.offset }, defaultMaterialId)
          addObject(opening)
        }
      }
    },
    [
      activeTool,
      activeLevelId,
      project,
      addObject,
      defaultMaterialId,
      placementFamilyId,
      setToolDraftPoints,
      setRoofDraftCorners,
      clearToolDraft,
      getGroundPoint,
    ],
  )

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      const point = getGroundPoint(e.clientX, e.clientY)
      setGroundCursor(point)

      if (!isDraftPreviewTool(activeTool)) return
      if (activeTool === 'family' && !shouldShowFamilyPreview(activeTool, placementFamilyId)) {
        setToolDraftCursor(null)
        return
      }

      if (!point) {
        setToolDraftCursor(null)
        return
      }

      if (activeTool === 'window' || activeTool === 'door') {
        const walls = Object.values(project.objects).filter(
          (o): o is WallObject => o.category === 'Wall' && o.levelId === activeLevelId,
        )
        const snap = findNearestWallSnap(point, walls, getTransformedWallEndpointsXZ)
        if (snap) {
          setToolDraftCursor(snap.projected, {
            wallId: snap.wall.id,
            offset: snap.offset,
            projected: snap.projected,
          })
        } else {
          setToolDraftCursor(point)
        }
        return
      }

      setToolDraftCursor(point)
    },
    [activeTool, activeLevelId, project.objects, placementFamilyId, getGroundPoint, setGroundCursor, setToolDraftCursor],
  )

  const handlePointerLeave = useCallback(() => {
    setGroundCursor(null)
    setToolDraftCursor(null)
  }, [setGroundCursor, setToolDraftCursor])

  const handleDoubleClick = useCallback(() => {
    if (activeTool === 'floor') finishFloor()
  }, [activeTool, finishFloor])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearToolDraft()
      }
      if (e.key === 'Enter' && activeTool === 'floor') finishFloor()
    },
    [activeTool, clearToolDraft, finishFloor],
  )

  useEffect(() => {
    const el = gl.domElement
    el.addEventListener('pointerdown', handlePointerDown)
    el.addEventListener('pointermove', handlePointerMove)
    el.addEventListener('pointerleave', handlePointerLeave)
    el.addEventListener('dblclick', handleDoubleClick)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      el.removeEventListener('pointerdown', handlePointerDown)
      el.removeEventListener('pointermove', handlePointerMove)
      el.removeEventListener('pointerleave', handlePointerLeave)
      el.removeEventListener('dblclick', handleDoubleClick)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [
    gl,
    handlePointerDown,
    handlePointerMove,
    handlePointerLeave,
    handleDoubleClick,
    handleKeyDown,
  ])

  return null
}
