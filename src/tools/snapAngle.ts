import type { Vec2 } from '@/types/bim'
import type { ProjectSettings } from '@/types/project'

export const ALT_ANGLE_SNAP_INCREMENT = 45

export function snapAngleDegrees(degrees: number, increment: number): number {
  if (increment <= 0) return degrees
  return Math.round(degrees / increment) * increment
}

export function resolveAngleSnapIncrement(
  settings: ProjectSettings,
  altKey: boolean,
): number | null {
  if (altKey) return ALT_ANGLE_SNAP_INCREMENT
  if (settings.snapToAngle) return settings.angleSnapIncrement
  return null
}

export function snapAngleIfEnabled(
  degrees: number,
  settings: ProjectSettings,
  altKey: boolean,
): number {
  const increment = resolveAngleSnapIncrement(settings, altKey)
  if (increment === null) return degrees
  return snapAngleDegrees(degrees, increment)
}

export function constrainPointToAngle(from: Vec2, to: Vec2, incrementDeg: number): Vec2 {
  const dx = to.x - from.x
  const dz = to.z - from.z
  const dist = Math.hypot(dx, dz)
  if (dist < 1e-6) return to

  const angleDeg = (Math.atan2(dx, dz) * 180) / Math.PI
  const snappedDeg = snapAngleDegrees(angleDeg, incrementDeg)
  const rad = (snappedDeg * Math.PI) / 180
  return {
    x: from.x + dist * Math.sin(rad),
    z: from.z + dist * Math.cos(rad),
  }
}
