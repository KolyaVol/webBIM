import { useCallback, useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { BimObject } from '@/types/bim'
import { getObjectPivotXZ } from '@/core/transform'
import { useProjectStore } from '@/state/projectStore'
import { findObjectsInMarquee, normalizeScreenRect } from '@/tools/selectionMarquee'

const DRAG_THRESHOLD_PX = 4

export function SelectionController() {
  const { gl, camera, controls } = useThree()
  const activeTool = useProjectStore((s) => s.activeTool)
  const activeLevelId = useProjectStore((s) => s.activeLevelId)
  const project = useProjectStore((s) => s.project)
  const select = useProjectStore((s) => s.select)
  const setMarqueeRect = useProjectStore((s) => s.setMarqueeRect)

  const dragging = useRef(false)
  const start = useRef({ x: 0, y: 0 })
  const additive = useRef(false)
  const controlsEnabled = useRef(true)

  const setControlsEnabled = useCallback(
    (enabled: boolean) => {
      const orbit = controls as OrbitControlsImpl | null
      if (!orbit) return
      if (enabled) {
        orbit.enabled = controlsEnabled.current
      } else {
        controlsEnabled.current = orbit.enabled
        orbit.enabled = false
      }
    },
    [controls],
  )

  const endMarquee = useCallback(
    (e: PointerEvent) => {
      if (!dragging.current) return

      dragging.current = false
      setMarqueeRect(null)
      setControlsEnabled(true)

      if (gl.domElement.hasPointerCapture(e.pointerId)) {
        gl.domElement.releasePointerCapture(e.pointerId)
      }
    },
    [gl.domElement, setControlsEnabled, setMarqueeRect],
  )

  const handlePointerDown = useCallback(
    (e: PointerEvent) => {
      if (activeTool !== 'select' || e.button !== 0 || !(e.ctrlKey || e.metaKey)) return

      e.preventDefault()
      e.stopPropagation()
      setControlsEnabled(false)
      gl.domElement.setPointerCapture(e.pointerId)
      dragging.current = true
      additive.current = true
      start.current = { x: e.clientX, y: e.clientY }
      setMarqueeRect(null)
    },
    [activeTool, gl.domElement, setControlsEnabled, setMarqueeRect],
  )

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragging.current) return

      e.preventDefault()
      e.stopPropagation()

      const dx = e.clientX - start.current.x
      const dy = e.clientY - start.current.y
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return

      const canvasRect = gl.domElement.getBoundingClientRect()
      setMarqueeRect({
        x1: start.current.x - canvasRect.left,
        y1: start.current.y - canvasRect.top,
        x2: e.clientX - canvasRect.left,
        y2: e.clientY - canvasRect.top,
      })
    },
    [gl.domElement, setMarqueeRect],
  )

  const handlePointerUp = useCallback(
    (e: PointerEvent) => {
      if (!dragging.current) return

      endMarquee(e)

      const dx = e.clientX - start.current.x
      const dy = e.clientY - start.current.y
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return

      const rect = normalizeScreenRect(
        start.current.x,
        start.current.y,
        e.clientX,
        e.clientY,
      )
      const canvasRect = gl.domElement.getBoundingClientRect()
      const level = project.levels.find((l) => l.id === activeLevelId)
      const elevation = level?.elevation ?? 0

      const entries = Object.values(project.objects)
        .filter((obj): obj is BimObject => obj.levelId === activeLevelId)
        .map((obj) => {
          const pivot = getObjectPivotXZ(obj)
          if (!pivot) return null
          return {
            id: obj.id,
            worldX: pivot.x,
            worldY: elevation,
            worldZ: pivot.z,
          }
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null)

      const matchedIds = findObjectsInMarquee(entries, rect, camera, canvasRect)
      if (matchedIds.length > 0) {
        select(matchedIds, additive.current)
      }
    },
    [
      activeLevelId,
      camera,
      endMarquee,
      gl.domElement,
      project.levels,
      project.objects,
      select,
    ],
  )

  const handlePointerCancel = useCallback(
    (e: PointerEvent) => {
      endMarquee(e)
    },
    [endMarquee],
  )

  useEffect(() => {
    const el = gl.domElement
    const capture = { capture: true }
    el.addEventListener('pointerdown', handlePointerDown, capture)
    el.addEventListener('pointermove', handlePointerMove, capture)
    el.addEventListener('pointerup', handlePointerUp, capture)
    el.addEventListener('pointercancel', handlePointerCancel, capture)
    return () => {
      el.removeEventListener('pointerdown', handlePointerDown, capture)
      el.removeEventListener('pointermove', handlePointerMove, capture)
      el.removeEventListener('pointerup', handlePointerUp, capture)
      el.removeEventListener('pointercancel', handlePointerCancel, capture)
    }
  }, [gl.domElement, handlePointerDown, handlePointerMove, handlePointerUp, handlePointerCancel])

  return null
}
