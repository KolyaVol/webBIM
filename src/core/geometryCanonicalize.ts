import type { EulerRotation, ObjectTransform, Vec2 } from '@/types/bim'

export function radiansToDegrees(radians: number): number {
  return (radians * 180) / Math.PI
}

function normalizeDegrees(degrees: number): number {
  return Math.abs(degrees) < 1e-9 ? 0 : degrees
}

export function wallDirectionAngleDegrees(start: Vec2, end: Vec2): number {
  return normalizeDegrees(-radiansToDegrees(Math.atan2(end.z - start.z, end.x - start.x)))
}

export function vec2Distance(a: Vec2, b: Vec2): number {
  return Math.hypot(b.x - a.x, b.z - a.z)
}

export function rotateVec2Around(p: Vec2, pivot: Vec2, angleRad: number): Vec2 {
  const dx = p.x - pivot.x
  const dz = p.z - pivot.z
  const cos = Math.cos(angleRad)
  const sin = Math.sin(angleRad)
  return {
    x: pivot.x + dx * cos + dz * sin,
    z: pivot.z - dx * sin + dz * cos,
  }
}

export function canonicalizeWallFromWorld(
  worldStart: Vec2,
  worldEnd: Vec2,
): {
  position: Vec2
  start: Vec2
  end: Vec2
  rotationZ: number
} {
  const length = vec2Distance(worldStart, worldEnd)
  return {
    position: { ...worldStart },
    start: { x: 0, z: 0 },
    end: { x: length, z: 0 },
    rotationZ: wallDirectionAngleDegrees(worldStart, worldEnd),
  }
}

export function canonicalizeFloorFromWorld(outline: Vec2[]): {
  position: Vec2
  localOutline: Vec2[]
  rotationZ: number
} {
  if (outline.length < 3) {
    return { position: { x: 0, z: 0 }, localOutline: outline, rotationZ: 0 }
  }

  const position = outline[0]
  const angleRad = Math.atan2(outline[1].z - outline[0].z, outline[1].x - outline[0].x)
  const localOutline = outline.map((p) => rotateVec2Around(p, position, angleRad)).map((p) => ({
    x: p.x - position.x,
    z: p.z - position.z,
  }))

  return {
    position: { ...position },
    localOutline,
    rotationZ: normalizeDegrees(-radiansToDegrees(angleRad)),
  }
}

export function getEffectiveRotation(transform: ObjectTransform): EulerRotation {
  return {
    x: transform.rotation.x + transform.localRotation.x,
    y: transform.rotation.y + transform.localRotation.y,
    z: transform.rotation.z + transform.localRotation.z,
  }
}

export function withGlobalRotation(
  transform: ObjectTransform,
  global: EulerRotation,
): ObjectTransform {
  return {
    ...transform,
    localRotation: {
      x: global.x - transform.rotation.x,
      y: global.y - transform.rotation.y,
      z: global.z - transform.rotation.z,
    },
  }
}

export function createTransformFromPlacement(rotationZ: number, position: Vec2): ObjectTransform {
  return {
    position: { ...position },
    rotation: { x: 0, y: 0, z: rotationZ },
    localRotation: { x: 0, y: 0, z: 0 },
    anchor: { kind: 'center' },
  }
}
