import { useCallback, useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useProjectStore } from '@/state/projectStore'
import { armMarqueeClickSuppress } from '@/tools/selectionClickGuard'
import { findObjectsInMarquee, normalizeScreenRect } from '@/tools/selectionMarquee'

const DRAG_THRESHOLD_PX = 4

export function SelectionController() {
  const { gl, camera, controls } = useThree()
  const activeTool = useProjectStore((s) => s.activeTool)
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

  const finishMarqueeSelection = useCallback(
    (e: PointerEvent) => {
      const dx = e.clientX - start.current.x
      const dy = e.clientY - start.current.y
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return

      armMarqueeClickSuppress()

      const rect = normalizeScreenRect(
        start.current.x,
        start.current.y,
        e.clientX,
        e.clientY,
      )
      const canvasRect = gl.domElement.getBoundingClientRect()
      const { project, activeLevelId } = useProjectStore.getState()
      const level = project.levels.find((l) => l.id === activeLevelId)
      const elevation = level?.elevation ?? 0

      const entries = Object.values(project.objects)
        .filter((obj) => obj.levelId === activeLevelId)
        .map((obj) => ({ id: obj.id, object: obj, elevation }))

      const matchedIds = findObjectsInMarquee(entries, rect, camera, canvasRect)
      if (matchedIds.length > 0) {
        select(matchedIds, additive.current)
      }
    },
    [camera, gl.domElement, select],
  )

  const handlePointerMoveRef = useRef<(e: PointerEvent) => void>(() => {})
  const handlePointerUpRef = useRef<(e: PointerEvent) => void>(() => {})

  const removeDragListeners = useCallback(() => {
    window.removeEventListener('pointermove', handlePointerMoveRef.current, true)
    window.removeEventListener('pointerup', handlePointerUpRef.current, true)
    window.removeEventListener('pointercancel', handlePointerUpRef.current, true)
  }, [])

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragging.current) return

      e.preventDefault()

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

      finishMarqueeSelection(e)
      endMarquee(e)
      removeDragListeners()
    },
    [endMarquee, finishMarqueeSelection, removeDragListeners],
  )

  handlePointerMoveRef.current = handlePointerMove
  handlePointerUpRef.current = handlePointerUp

  const handlePointerDown = useCallback(
    (e: PointerEvent) => {
      if (activeTool !== 'select' || e.button !== 0 || !(e.ctrlKey || e.metaKey)) return

      e.preventDefault()
      e.stopImmediatePropagation()
      setControlsEnabled(false)
      gl.domElement.setPointerCapture(e.pointerId)
      dragging.current = true
      additive.current = true
      start.current = { x: e.clientX, y: e.clientY }
      setMarqueeRect(null)

      window.addEventListener('pointermove', handlePointerMoveRef.current, true)
      window.addEventListener('pointerup', handlePointerUpRef.current, true)
      window.addEventListener('pointercancel', handlePointerUpRef.current, true)
    },
    [activeTool, gl.domElement, setControlsEnabled, setMarqueeRect],
  )

  useEffect(() => {
    const el = gl.domElement
    el.addEventListener('pointerdown', handlePointerDown, true)
    return () => {
      el.removeEventListener('pointerdown', handlePointerDown, true)
      removeDragListeners()
    }
  }, [gl.domElement, handlePointerDown, removeDragListeners])

  return null
}
