import { type ReactNode } from 'react'
import type { EulerRotation } from '@/types/bim'
import { degreesToRadians } from '@/core/transform'

export function AxisRotationGroup({
  rotation,
  children,
}: {
  rotation: EulerRotation
  children: ReactNode
}) {
  const rx = degreesToRadians(rotation.x)
  const ry = degreesToRadians(rotation.y)
  const rz = degreesToRadians(rotation.z)

  return (
    <group rotation={[0, 0, ry]}>
      <group rotation={[rx, 0, 0]}>
        <group rotation={[0, rz, 0]}>{children}</group>
      </group>
    </group>
  )
}
