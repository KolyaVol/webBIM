import { useMemo } from 'react'
import type { BimObject } from '@/types/bim'
import { canRotateObject, getWorldAnchorPoint } from '@/core/transform'

const AXIS_LENGTH = 0.45
const AXIS_RADIUS = 0.018

function AxisShaft({
  color,
  rotation,
  position,
}: {
  color: string
  rotation: [number, number, number]
  position: [number, number, number]
}) {
  return (
    <mesh rotation={rotation} position={position} renderOrder={10}>
      <cylinderGeometry args={[AXIS_RADIUS, AXIS_RADIUS, AXIS_LENGTH, 8]} />
      <meshBasicMaterial color={color} depthTest={false} toneMapped={false} />
    </mesh>
  )
}

function AnchorAxes({ size }: { size: number }) {
  const half = size / 2
  return (
    <group>
      <AxisShaft
        color="#ef4444"
        rotation={[0, 0, -Math.PI / 2]}
        position={[half, 0, 0]}
      />
      <AxisShaft
        color="#22c55e"
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, half]}
      />
      <AxisShaft color="#3b82f6" rotation={[0, 0, 0]} position={[0, half, 0]} />
      <mesh renderOrder={11}>
        <sphereGeometry args={[AXIS_RADIUS * 1.6, 12, 12]} />
        <meshBasicMaterial color="#f8fafc" depthTest={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

type Props = {
  object: BimObject
  elevation: number
}

export function AnchorAxesGizmo({ object, elevation }: Props) {
  const worldAnchor = useMemo(() => getWorldAnchorPoint(object), [object])

  if (!canRotateObject(object)) return null

  return (
    <group position={[worldAnchor.x, elevation + worldAnchor.y, worldAnchor.z]}>
      <AnchorAxes size={AXIS_LENGTH} />
    </group>
  )
}
