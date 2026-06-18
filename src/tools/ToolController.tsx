import { useCallback, useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import type { Vec2, Vec3, WallObject } from '@/types/bim'
import type { ProjectSettings } from '@/types/project'
import { ROOF_CORNER_COUNT } from '@/core/roofCorners'
import { useProjectStore } from '@/state/projectStore'
import {
  createCable,
  createDoor,
  createElectricalFixture,
  createFamilyInstance,
  createFloor,
  createPipe,
  createPlumbingFixture,
  createRoof,
  createWall,
  createWindow,
} from '@/core/objectFactory'
import { getTransformedWallEndpointsXZ } from '@/core/transform'
import { snapGroundPoint } from '@/tools/pointerHit'
import { snapPoint } from '@/tools/snap'
import { constrainPointToAngle, resolveAngleSnapIncrement } from '@/tools/snapAngle'
import { findNearestWallSnap } from '@/tools/wallSnap'
import { isDraftPreviewTool, shouldShowFamilyPreview } from '@/tools/toolDraftPreview'
import { hasActiveToolDraft } from '@/tools/createTools'

function resolveDraftPoint(
  point: Vec2,
  activeTool: string,
  settings: ProjectSettings,
  draftStart: Vec2 | null,
  altKey: boolean,
): Vec2 {
  const increment = resolveAngleSnapIncrement(settings, altKey)
  if (increment === null || !draftStart) return point
  if (activeTool !== 'wall' && activeTool !== 'pipe' && activeTool !== 'cable') return point

  let constrained = constrainPointToAngle(draftStart, point, increment)
  if (settings.snapToGrid) {
    constrained = snapPoint(constrained, settings.gridSize)
  }
  return constrained
}

export function ToolController() {
  const { gl, camera } = useThree()
  const activeTool = useProjectStore((s) => s.activeTool)
  const activeLevelId = useProjectStore((s) => s.activeLevelId)
  const project = useProjectStore((s) => s.project)
  const placementFamilyId = useProjectStore((s) => s.placementFamilyId)
  const placementFixture = useProjectStore((s) => s.placementFixture)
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
      if (e.button === 2) {
        const { toolDraftPoints, roofDraftCorners } = useProjectStore.getState()
        if (hasActiveToolDraft(toolDraftPoints, roofDraftCorners)) {
          e.preventDefault()
          clearToolDraft()
        }
        return
      }

      if (e.button !== 0) return
      const point = getGroundPoint(e.clientX, e.clientY)
      if (!point) return

      if (activeTool === 'wall') {
        const wallStart = useProjectStore.getState().toolDraftPoints[0] ?? null
        const resolved = resolveDraftPoint(point, activeTool, project.settings, wallStart, e.altKey)
        if (!wallStart) {
          setToolDraftPoints([resolved])
        } else {
          addObject(createWall(activeLevelId, wallStart, resolved, defaultMaterialId))
          clearToolDraft()
        }
        return
      }

      if (activeTool === 'pipe' || activeTool === 'cable') {
        const start = useProjectStore.getState().toolDraftPoints[0] ?? null
        const { draftPointZ } = useProjectStore.getState()
        const levelElevation =
          project.levels.find((l) => l.id === activeLevelId)?.elevation ?? 0
        const resolved = resolveDraftPoint(point, activeTool, project.settings, start, e.altKey)
        if (!start) {
          setToolDraftPoints([resolved])
        } else {
          const creator = activeTool === 'pipe' ? createPipe : createCable
          addObject(
            creator(
              activeLevelId,
              start,
              resolved,
              defaultMaterialId,
              draftPointZ - levelElevation,
            ),
          )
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

      if (activeTool === 'fixture' && placementFixture) {
        const { draftPointZ } = useProjectStore.getState()
        const levelElevation =
          project.levels.find((l) => l.id === activeLevelId)?.elevation ?? 0
        const relativeElevation = draftPointZ - levelElevation
        if (placementFixture.domain === 'plumbing') {
          addObject(
            createPlumbingFixture(
              activeLevelId,
              placementFixture.subtype as 'valve' | 'pump' | 'tank' | 'tee' | 'elbow',
              point,
              defaultMaterialId,
              relativeElevation,
            ),
          )
        } else {
          addObject(
            createElectricalFixture(
              activeLevelId,
              placementFixture.subtype as 'panel' | 'switch' | 'outlet' | 'light',
              point,
              defaultMaterialId,
              relativeElevation,
            ),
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
      placementFixture,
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
      if (activeTool === 'fixture' && !placementFixture) {
        setToolDraftCursor(null)
        return
      }

      if (!point) {
        setToolDraftCursor(null)
        return
      }

      const draftStart = useProjectStore.getState().toolDraftPoints[0] ?? null
      const cursorPoint = resolveDraftPoint(point, activeTool, project.settings, draftStart, e.altKey)

      if (activeTool === 'window' || activeTool === 'door') {
        const walls = Object.values(project.objects).filter(
          (o): o is WallObject => o.category === 'Wall' && o.levelId === activeLevelId,
        )
        const snap = findNearestWallSnap(cursorPoint, walls, getTransformedWallEndpointsXZ)
        if (snap) {
          setToolDraftCursor(snap.projected, {
            wallId: snap.wall.id,
            offset: snap.offset,
            projected: snap.projected,
          })
        } else {
          setToolDraftCursor(cursorPoint)
        }
        return
      }

      setToolDraftCursor(cursorPoint)
    },
    [activeTool, activeLevelId, project.objects, project.settings, placementFamilyId, placementFixture, getGroundPoint, setGroundCursor, setToolDraftCursor],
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

  const handleContextMenu = useCallback((e: Event) => {
    const { toolDraftPoints, roofDraftCorners } = useProjectStore.getState()
    if (hasActiveToolDraft(toolDraftPoints, roofDraftCorners)) {
      e.preventDefault()
    }
  }, [])

  useEffect(() => {
    const el = gl.domElement
    el.addEventListener('pointerdown', handlePointerDown)
    el.addEventListener('pointermove', handlePointerMove)
    el.addEventListener('pointerleave', handlePointerLeave)
    el.addEventListener('dblclick', handleDoubleClick)
    el.addEventListener('contextmenu', handleContextMenu)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      el.removeEventListener('pointerdown', handlePointerDown)
      el.removeEventListener('pointermove', handlePointerMove)
      el.removeEventListener('pointerleave', handlePointerLeave)
      el.removeEventListener('dblclick', handleDoubleClick)
      el.removeEventListener('contextmenu', handleContextMenu)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [
    gl,
    handlePointerDown,
    handlePointerMove,
    handlePointerLeave,
    handleDoubleClick,
    handleContextMenu,
    handleKeyDown,
  ])

  return null
}
