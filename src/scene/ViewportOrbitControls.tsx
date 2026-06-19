import { OrbitControls } from '@react-three/drei'
import { useEffect, useRef } from 'react'
import { MOUSE } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useProjectStore } from '@/state/projectStore'

const MOUSE_BUTTONS = {
  LEFT: MOUSE.ROTATE,
  MIDDLE: MOUSE.DOLLY,
  RIGHT: MOUSE.PAN,
} as const

function bindStrictMouseButtons(domElement: HTMLElement) {
  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.button !== 2) return
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey) return

    if (
      e.button === 0 &&
      (e.ctrlKey || e.metaKey) &&
      useProjectStore.getState().activeTool === 'select'
    ) {
      return
    }

    e.stopImmediatePropagation()

    domElement.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        view: e.view,
        clientX: e.clientX,
        clientY: e.clientY,
        screenX: e.screenX,
        screenY: e.screenY,
        button: e.button,
        buttons: e.buttons,
        relatedTarget: e.relatedTarget,
        pointerId: e.pointerId,
        width: e.width,
        height: e.height,
        pressure: e.pressure,
        tangentialPressure: e.tangentialPressure,
        tiltX: e.tiltX,
        tiltY: e.tiltY,
        twist: e.twist,
        pointerType: e.pointerType,
        isPrimary: e.isPrimary,
        ctrlKey: false,
        metaKey: false,
        shiftKey: false,
        altKey: e.altKey,
      }),
    )
  }

  domElement.addEventListener('pointerdown', onPointerDown, { capture: true })
  return () => domElement.removeEventListener('pointerdown', onPointerDown, { capture: true })
}

type ViewportOrbitControlsProps = {
  maxPolarAngle: number
}

export function ViewportOrbitControls({ maxPolarAngle }: ViewportOrbitControlsProps) {
  const ref = useRef<OrbitControlsImpl>(null)

  useEffect(() => {
    const controls = ref.current
    if (!controls?.domElement) return
    return bindStrictMouseButtons(controls.domElement)
  }, [])

  return (
    <OrbitControls
      ref={ref}
      makeDefault
      maxPolarAngle={maxPolarAngle}
      mouseButtons={MOUSE_BUTTONS}
    />
  )
}
