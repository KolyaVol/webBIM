import * as THREE from 'three'
import type { OpeningParams, Vec2 } from '@/types/bim'
import { createBoxGeometry, mergeBufferGeometries, vec2ToVec3, wallDirection } from './utils'

export function generateOpeningGeometry(
  hostStart: Vec2,
  hostEnd: Vec2,
  hostThickness: number,
  params: OpeningParams,
  kind: 'Window' | 'Door',
): THREE.BufferGeometry {
  const dir = wallDirection(hostStart, hostEnd)
  const perp = new THREE.Vector3(-dir.z, 0, dir.x)
  const origin = vec2ToVec3(hostStart).add(dir.clone().multiplyScalar(params.offset))
  const centerY = params.sillHeight + params.height / 2

  const parts: THREE.BufferGeometry[] = []
  const frame = 0.05

  if (kind === 'Window') {
    const glass = createBoxGeometry(params.width, params.height, 0.02)
    const glassCenter = origin.clone().add(new THREE.Vector3(0, centerY, 0))
    const glassMatrix = new THREE.Matrix4()
    glassMatrix.makeBasis(dir, new THREE.Vector3(0, 1, 0), perp).setPosition(glassCenter)
    glass.applyMatrix4(glassMatrix)
    parts.push(glass)

    const top = createBoxGeometry(params.width + frame * 2, frame, hostThickness)
    const bottom = createBoxGeometry(params.width + frame * 2, frame, hostThickness)
    const left = createBoxGeometry(frame, params.height, hostThickness)
    const right = createBoxGeometry(frame, params.height, hostThickness)

    const frameY = params.sillHeight + params.height / 2
    const positions = [
      { y: params.sillHeight + params.height + frame / 2, w: params.width + frame * 2, h: frame, geo: top },
      { y: params.sillHeight - frame / 2, w: params.width + frame * 2, h: frame, geo: bottom },
      { y: frameY, w: frame, h: params.height, geo: left, xOff: -(params.width / 2 + frame / 2) },
      { y: frameY, w: frame, h: params.height, geo: right, xOff: params.width / 2 + frame / 2 },
    ]

    for (const p of positions) {
      const pos = origin.clone().add(dir.clone().multiplyScalar(p.xOff ?? 0)).add(new THREE.Vector3(0, p.y, 0))
      const m = new THREE.Matrix4().makeBasis(dir, new THREE.Vector3(0, 1, 0), perp).setPosition(pos)
      p.geo.applyMatrix4(m)
      parts.push(p.geo)
    }
  } else {
    const panel = createBoxGeometry(params.width, params.height, 0.04)
    const panelCenter = origin.clone().add(new THREE.Vector3(0, centerY, 0))
    const panelMatrix = new THREE.Matrix4()
    panelMatrix.makeBasis(dir, new THREE.Vector3(0, 1, 0), perp).setPosition(panelCenter)
    panel.applyMatrix4(panelMatrix)
    parts.push(panel)

    const frame = createBoxGeometry(params.width + 0.1, params.height + 0.05, hostThickness * 0.9)
    const frameCenter = origin.clone().add(new THREE.Vector3(0, centerY, 0))
    const frameMatrix = new THREE.Matrix4()
    frameMatrix.makeBasis(dir, new THREE.Vector3(0, 1, 0), perp).setPosition(frameCenter)
    frame.applyMatrix4(frameMatrix)
    parts.push(frame)
  }

  return mergeBufferGeometries(parts)
}
