import * as THREE from 'three'
import type {
  BimObject,
  EulerRotation,
  FloorObject,
  ObjectTransform,
  RoofObject,
  TransformAnchor,
  Vec2,
  Vec3,
  WallObject,
} from '@/types/bim'
import { DEFAULT_OBJECT_TRANSFORM } from '@/types/bim'
import { canonicalizeFloorFromWorld, canonicalizeWallFromWorld } from '@/core/geometryCanonicalize'
import { applyBimRotation } from '@/core/axisConvention'

export type AnchorOption = {
  anchor: TransformAnchor
  label: string
}

export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function anchorKey(anchor: TransformAnchor): string {
  if (anchor.kind === 'center') return 'center'
  return `${anchor.kind}:${anchor.index}`
}

function wallMidpoint2D(wall: WallObject): Vec2 {
  return {
    x: (wall.params.start.x + wall.params.end.x) / 2,
    z: (wall.params.start.z + wall.params.end.z) / 2,
  }
}

function floorCentroid2D(outline: Vec2[]): Vec2 {
  if (outline.length === 0) return { x: 0, z: 0 }
  return {
    x: outline.reduce((sum, p) => sum + p.x, 0) / outline.length,
    z: outline.reduce((sum, p) => sum + p.z, 0) / outline.length,
  }
}

export function resolveWallAnchorPoint3D(wall: WallObject, anchor: TransformAnchor): Vec3 {
  const { start, end, height } = wall.params
  const mid = wallMidpoint2D(wall)

  if (anchor.kind === 'center') {
    return { x: mid.x, y: height / 2, z: mid.z }
  }

  if (anchor.kind === 'corner') {
    switch (anchor.index) {
      case 0:
        return { x: start.x, y: 0, z: start.z }
      case 1:
        return { x: start.x, y: height, z: start.z }
      case 2:
        return { x: end.x, y: 0, z: end.z }
      case 3:
        return { x: end.x, y: height, z: end.z }
      default:
        return { x: mid.x, y: height / 2, z: mid.z }
    }
  }

  switch (anchor.index) {
    case 0:
      return { x: mid.x, y: 0, z: mid.z }
    case 1:
      return { x: mid.x, y: height, z: mid.z }
    case 2:
      return { x: start.x, y: height / 2, z: start.z }
    case 3:
      return { x: end.x, y: height / 2, z: end.z }
    default:
      return { x: mid.x, y: height / 2, z: mid.z }
  }
}

export function resolveFloorAnchorPoint3D(floor: FloorObject, anchor: TransformAnchor): Vec3 {
  const { outline, thickness } = floor.params
  const centroid = floorCentroid2D(outline)

  if (anchor.kind === 'center') {
    return { x: centroid.x, y: -thickness / 2, z: centroid.z }
  }

  if (anchor.kind === 'corner') {
    const point = outline[anchor.index]
    if (!point) return { x: centroid.x, y: -thickness / 2, z: centroid.z }
    return { x: point.x, y: 0, z: point.z }
  }

  const i = anchor.index
  const a = outline[i]
  const b = outline[(i + 1) % outline.length]
  if (!a || !b) return { x: centroid.x, y: -thickness / 2, z: centroid.z }
  return { x: (a.x + b.x) / 2, y: 0, z: (a.z + b.z) / 2 }
}

export function resolveRoofAnchorPoint3D(roof: RoofObject, anchor: TransformAnchor): Vec3 {
  const corners = roof.params.corners
  const centroid = {
    x: corners.reduce((sum, p) => sum + p.x, 0) / corners.length,
    y: corners.reduce((sum, p) => sum + p.y, 0) / corners.length,
    z: corners.reduce((sum, p) => sum + p.z, 0) / corners.length,
  }

  if (anchor.kind === 'corner') {
    const point = corners[anchor.index]
    if (point) return { ...point }
  }

  return centroid
}

export function resolveAnchorPoint3D(obj: BimObject): Vec3 {
  const anchor = obj.transform?.anchor ?? DEFAULT_OBJECT_TRANSFORM.anchor
  if (obj.category === 'Wall') return resolveWallAnchorPoint3D(obj, anchor)
  if (obj.category === 'Floor') return resolveFloorAnchorPoint3D(obj, anchor)
  if (obj.category === 'Roof') return resolveRoofAnchorPoint3D(obj, anchor)
  return { x: 0, y: 0, z: 0 }
}

export function getAnchorOptions(obj: BimObject): AnchorOption[] {
  const options: AnchorOption[] = [{ anchor: { kind: 'center' }, label: 'Center' }]

  if (obj.category === 'Wall') {
    options.push(
      { anchor: { kind: 'corner', index: 0 }, label: 'Start ↓' },
      { anchor: { kind: 'corner', index: 1 }, label: 'Start ↑' },
      { anchor: { kind: 'corner', index: 2 }, label: 'End ↓' },
      { anchor: { kind: 'corner', index: 3 }, label: 'End ↑' },
      { anchor: { kind: 'edge', index: 0 }, label: 'Bottom' },
      { anchor: { kind: 'edge', index: 1 }, label: 'Top' },
      { anchor: { kind: 'edge', index: 2 }, label: 'Start' },
      { anchor: { kind: 'edge', index: 3 }, label: 'End' },
    )
    return options
  }

  if (obj.category === 'Floor') {
    const n = obj.params.outline.length
    for (let i = 0; i < n; i++) {
      options.push({ anchor: { kind: 'corner', index: i }, label: `C${i + 1}` })
    }
    for (let i = 0; i < n; i++) {
      options.push({ anchor: { kind: 'edge', index: i }, label: `E${i + 1}` })
    }
  }

  if (obj.category === 'Roof') {
    const labels = ['B1', 'B2', 'T1', 'T2']
    for (let i = 0; i < 4; i++) {
      options.push({ anchor: { kind: 'corner', index: i }, label: labels[i] })
    }
  }

  return options
}

export function transformPoint3D(point: Vec3, anchor: Vec3, rotation: EulerRotation): Vec3 {
  const result = applyBimRotation(
    new THREE.Vector3(point.x, point.y, point.z),
    new THREE.Vector3(anchor.x, anchor.y, anchor.z),
    rotation,
  )
  return { x: result.x, y: result.y, z: result.z }
}

function translationMatrix(x: number, y: number, z: number): THREE.Matrix4 {
  return new THREE.Matrix4().makeTranslation(x, y, z)
}

function buildAxisRotationMatrix(rotation: EulerRotation): THREE.Matrix4 {
  const rx = degreesToRadians(rotation.x)
  const ry = degreesToRadians(rotation.y)
  const rz = degreesToRadians(rotation.z)
  const outer = new THREE.Matrix4().makeRotationZ(ry)
  const mid = new THREE.Matrix4().makeRotationX(rx)
  const inner = new THREE.Matrix4().makeRotationY(rz)
  return outer.multiply(mid).multiply(inner)
}

function buildObjectTransformMatrix(
  position: Vec2,
  rotation: EulerRotation,
  localRotation: EulerRotation,
  anchor: Vec3,
): THREE.Matrix4 {
  const matrix = translationMatrix(position.x, 0, position.z)
  matrix.multiply(buildAxisRotationMatrix(rotation))
  matrix.multiply(translationMatrix(anchor.x, anchor.y, anchor.z))
  matrix.multiply(buildAxisRotationMatrix(localRotation))
  matrix.multiply(translationMatrix(-anchor.x, -anchor.y, -anchor.z))
  return matrix
}

export function withPreservedAnchorChange(
  obj: BimObject,
  newAnchor: TransformAnchor,
): ObjectTransform {
  const transform = obj.transform
  if (anchorKey(transform.anchor) === anchorKey(newAnchor)) return transform

  const oldAnchor = resolveAnchorPoint3D(obj)
  const newAnchorPoint = resolveAnchorPoint3D({
    ...obj,
    transform: { ...transform, anchor: newAnchor },
  })

  const oldMatrix = buildObjectTransformMatrix(
    transform.position,
    transform.rotation,
    transform.localRotation,
    oldAnchor,
  )

  const rest = buildAxisRotationMatrix(transform.rotation)
    .multiply(translationMatrix(newAnchorPoint.x, newAnchorPoint.y, newAnchorPoint.z))
    .multiply(buildAxisRotationMatrix(transform.localRotation))
    .multiply(translationMatrix(-newAnchorPoint.x, -newAnchorPoint.y, -newAnchorPoint.z))

  const newPositionMatrix = oldMatrix.clone().multiply(rest.clone().invert())
  const positionVec = new THREE.Vector3().setFromMatrixPosition(newPositionMatrix)

  return {
    ...transform,
    position: { x: positionVec.x, z: positionVec.z },
    anchor: newAnchor,
  }
}

export function localPointToWorld(obj: BimObject, point: Vec3): Vec3 {
  const position = obj.transform?.position ?? DEFAULT_OBJECT_TRANSFORM.position
  const anchor = resolveAnchorPoint3D(obj)
  const { rotation, localRotation } = obj.transform ?? DEFAULT_OBJECT_TRANSFORM

  const anchored = transformPoint3D(point, anchor, localRotation)
  const rotated = transformPoint3D(anchored, { x: 0, y: 0, z: 0 }, rotation)
  return {
    x: rotated.x + position.x,
    y: rotated.y,
    z: rotated.z + position.z,
  }
}

export function getTransformedWallEndpointsXZ(wall: WallObject): { start: Vec2; end: Vec2 } {
  const start = localPointToWorld(wall, {
    x: wall.params.start.x,
    y: 0,
    z: wall.params.start.z,
  })
  const end = localPointToWorld(wall, { x: wall.params.end.x, y: 0, z: wall.params.end.z })
  return { start: { x: start.x, z: start.z }, end: { x: end.x, z: end.z } }
}

export function migrateWallToGlobalFrame(wall: WallObject): WallObject {
  const position = wall.transform.position ?? DEFAULT_OBJECT_TRANSFORM.position
  const anchor = resolveAnchorPoint3D(wall)
  const { rotation, localRotation } = wall.transform
  const { start, end } = wall.params

  const afterLocal = (p: Vec3) => transformPoint3D(p, anchor, localRotation)
  const afterBase = (p: Vec3) => transformPoint3D(p, { x: 0, y: 0, z: 0 }, rotation)

  const start3 = afterBase(afterLocal({ x: start.x, y: 0, z: start.z }))
  const end3 = afterBase(afterLocal({ x: end.x, y: 0, z: end.z }))

  const worldStart = { x: start3.x + position.x, z: start3.z + position.z }
  const worldEnd = { x: end3.x + position.x, z: end3.z + position.z }

  const canonical = canonicalizeWallFromWorld(worldStart, worldEnd)

  return {
    ...wall,
    params: { ...wall.params, start: canonical.start, end: canonical.end },
    transform: {
      position: canonical.position,
      rotation: {
        x: 0,
        y: 0,
        z: canonical.rotationZ,
      },
      localRotation: { x: 0, y: 0, z: 0 },
      anchor: wall.transform.anchor,
    },
  }
}

export function migrateFloorToGlobalFrame(floor: FloorObject): FloorObject {
  const position = floor.transform.position ?? DEFAULT_OBJECT_TRANSFORM.position
  const anchor = resolveAnchorPoint3D(floor)
  const { rotation, localRotation } = floor.transform

  const afterLocal = (p: Vec3) => transformPoint3D(p, anchor, localRotation)
  const afterBase = (p: Vec3) => transformPoint3D(p, { x: 0, y: 0, z: 0 }, rotation)

  const worldOutline = floor.params.outline.map((p) => {
    const world = afterBase(afterLocal({ x: p.x, y: 0, z: p.z }))
    return { x: world.x + position.x, z: world.z + position.z }
  })

  const canonical = canonicalizeFloorFromWorld(worldOutline)

  return {
    ...floor,
    params: { ...floor.params, outline: canonical.localOutline },
    transform: {
      position: canonical.position,
      rotation: {
        x: 0,
        y: 0,
        z: canonical.rotationZ,
      },
      localRotation: { x: 0, y: 0, z: 0 },
      anchor: floor.transform.anchor,
    },
  }
}

export function getWorldAnchorPoint(obj: BimObject): Vec3 {
  return localPointToWorld(obj, resolveAnchorPoint3D(obj))
}

export function canRotateObject(obj: BimObject): boolean {
  return (
    obj.category === 'Wall' ||
    obj.category === 'Floor' ||
    obj.category === 'Roof' ||
    obj.category === 'Family'
  )
}

export function getObjectPivotXZ(obj: BimObject): Vec2 | null {
  const anchor = resolveAnchorPoint3D(obj)
  const world = localPointToWorld(obj, anchor)
  return { x: world.x, z: world.z }
}

export function getSelectionPivotXZ(objects: BimObject[]): Vec2 {
  const pivots = objects.map(getObjectPivotXZ).filter((p): p is Vec2 => p !== null)
  if (pivots.length === 0) return { x: 0, z: 0 }
  return {
    x: pivots.reduce((sum, p) => sum + p.x, 0) / pivots.length,
    z: pivots.reduce((sum, p) => sum + p.z, 0) / pivots.length,
  }
}

export function angleFromPivot(pivot: Vec2, point: Vec2): number {
  return Math.atan2(point.x - pivot.x, point.z - pivot.z)
}

export { getEffectiveRotation, withGlobalRotation } from '@/core/geometryCanonicalize'
