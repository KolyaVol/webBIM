import { useMemo, type ReactNode } from 'react'
import type { BimObject } from '@/types/bim'
import { DEFAULT_OBJECT_TRANSFORM } from '@/types/bim'
import { AxisRotationGroup } from '@/scene/objects/AxisRotationGroup'
import { resolveAnchorPoint3D } from '@/core/transform'

type Props = {
  object: BimObject
  elevation: number
  children: ReactNode
}

export function ObjectTransformGroup({ object, elevation, children }: Props) {
  const position = object.transform?.position ?? DEFAULT_OBJECT_TRANSFORM.position
  const anchor = useMemo(() => resolveAnchorPoint3D(object), [object])
  const { rotation, localRotation } = object.transform ?? DEFAULT_OBJECT_TRANSFORM

  return (
    <group position={[position.x, elevation, position.z]}>
      <AxisRotationGroup rotation={rotation}>
        <group position={[anchor.x, anchor.y, anchor.z]}>
          <AxisRotationGroup rotation={localRotation}>
            <group position={[-anchor.x, -anchor.y, -anchor.z]}>{children}</group>
          </AxisRotationGroup>
        </group>
      </AxisRotationGroup>
    </group>
  )
}
