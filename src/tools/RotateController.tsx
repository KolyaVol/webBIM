import { useCallback, useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { EulerRotation } from '@/types/bim'
import { isObjectLocked } from '@/core/objectLock'
import {
  lockedModifyMessage,
  lockedSkippedDetail,
  lockedSkippedMessage,
  objectDetail,
} from '@/core/terminalMessages'
import { useProjectStore } from '@/state/projectStore'
import { useTerminalStore } from '@/state/terminalStore'
import { snapAngleIfEnabled } from '@/tools/snapAngle'
import {
  angleFromPivot,
  canRotateObject,
  getSelectionPivotXZ,
} from '@/core/transform'

function groundHit(
  gl: THREE.WebGLRenderer,
  camera: THREE.Camera,
  clientX: number,
  clientY: number,
): THREE.Vector3 | null {
  const rect = gl.domElement.getBoundingClientRect()
  const x = ((clientX - rect.left) / rect.width) * 2 - 1
  const y = -((clientY - rect.top) / rect.height) * 2 + 1

  const raycaster = new THREE.Raycaster()
  raycaster.setFromCamera(new THREE.Vector2(x, y), camera)
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const hit = new THREE.Vector3()
  return raycaster.ray.intersectPlane(plane, hit) ? hit : null
}

export function RotateController() {
  const { gl, camera } = useThree()
  const activeTool = useProjectStore((s) => s.activeTool)
  const selectedIds = useProjectStore((s) => s.selectedIds)
  const project = useProjectStore((s) => s.project)
  const updateObject = useProjectStore((s) => s.updateObject)
  const recordHistory = useProjectStore((s) => s.recordHistory)
  const settings = project.settings

  const dragging = useRef(false)
  const startAngle = useRef(0)
  const startRotations = useRef<Record<string, EulerRotation>>({})
  const pivot = useRef({ x: 0, z: 0 })

  const applyRotation = useCallback(
    (deltaDeg: number, altKey: boolean) => {
      const snappedDelta = snapAngleIfEnabled(deltaDeg, settings, altKey)
      for (const id of selectedIds) {
        const obj = project.objects[id]
        if (!obj || !canRotateObject(obj) || isObjectLocked(obj)) continue
        const base = startRotations.current[id] ?? obj.transform.localRotation
        updateObject(id, {
          transform: {
            ...obj.transform,
            localRotation: { ...base, z: base.z + snappedDelta },
          },
        })
      }
    },
    [selectedIds, project.objects, updateObject, settings],
  )

  const handlePointerDown = useCallback(
    (e: PointerEvent) => {
      if (activeTool !== 'rotate' || e.button !== 0 || selectedIds.length === 0) return

      const selected = selectedIds
        .map((id) => project.objects[id])
        .filter(Boolean)
      const rotatable = selected.filter((obj) => canRotateObject(obj) && !isObjectLocked(obj))
      const lockedRotatable = selected.filter((obj) => canRotateObject(obj) && isObjectLocked(obj))

      if (rotatable.length === 0) {
        if (lockedRotatable.length > 0) {
          for (const obj of lockedRotatable) {
            useTerminalStore.getState().pushWarn(
              lockedModifyMessage(obj, 'rotate'),
              objectDetail(obj),
            )
          }
        }
        return
      }

      if (lockedRotatable.length > 0) {
        useTerminalStore.getState().pushWarn(
          lockedSkippedMessage(lockedRotatable, 'rotating'),
          lockedSkippedDetail(lockedRotatable, 'rotated'),
        )
      }

      const hit = groundHit(gl, camera, e.clientX, e.clientY)
      if (!hit) return

      e.preventDefault()
      gl.domElement.setPointerCapture(e.pointerId)

      recordHistory()
      dragging.current = true
      pivot.current = getSelectionPivotXZ(rotatable)
      startAngle.current = angleFromPivot(pivot.current, { x: hit.x, z: hit.z })
      startRotations.current = Object.fromEntries(
        rotatable.map((obj) => [obj.id, { ...obj.transform.localRotation }]),
      )
    },
    [activeTool, selectedIds, project.objects, gl, camera, recordHistory],
  )

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragging.current) return

      const hit = groundHit(gl, camera, e.clientX, e.clientY)
      if (!hit) return

      const currentAngle = angleFromPivot(pivot.current, { x: hit.x, z: hit.z })
      const deltaDeg = ((currentAngle - startAngle.current) * 180) / Math.PI
      applyRotation(deltaDeg, e.altKey)
    },
    [gl, camera, applyRotation],
  )

  const handlePointerUp = useCallback(
    (e: PointerEvent) => {
      if (!dragging.current) return
      dragging.current = false
      startRotations.current = {}
      if (gl.domElement.hasPointerCapture(e.pointerId)) {
        gl.domElement.releasePointerCapture(e.pointerId)
      }
    },
    [gl],
  )

  useEffect(() => {
    if (activeTool !== 'rotate') return

    const el = gl.domElement
    el.addEventListener('pointerdown', handlePointerDown)
    el.addEventListener('pointermove', handlePointerMove)
    el.addEventListener('pointerup', handlePointerUp)
    el.addEventListener('pointercancel', handlePointerUp)
    return () => {
      el.removeEventListener('pointerdown', handlePointerDown)
      el.removeEventListener('pointermove', handlePointerMove)
      el.removeEventListener('pointerup', handlePointerUp)
      el.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [activeTool, gl, handlePointerDown, handlePointerMove, handlePointerUp])

  return null
}
