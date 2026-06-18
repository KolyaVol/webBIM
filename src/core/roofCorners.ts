import type { Vec2, Vec3 } from '@/types/bim'

export const ROOF_CORNER_COUNT = 4

export function migrateLegacyRoofOutline(
  clicks: [Vec2, Vec2, Vec2, Vec2],
  bottomY: number,
  slopeDeg: number,
): [Vec3, Vec3, Vec3, Vec3] {
  const [p1, p2, p3, p4] = clicks
  const bottomMid = { x: (p1.x + p2.x) / 2, z: (p1.z + p2.z) / 2 }
  const topMid = { x: (p3.x + p4.x) / 2, z: (p3.z + p4.z) / 2 }
  const run = Math.hypot(topMid.x - bottomMid.x, topMid.z - bottomMid.z)
  const rise = run < 1e-6 ? 0.5 : Math.max(0.3, run * Math.tan((slopeDeg * Math.PI) / 180))
  const topY = bottomY + rise
  return [
    { x: p1.x, y: bottomY, z: p1.z },
    { x: p2.x, y: bottomY, z: p2.z },
    { x: p3.x, y: topY, z: p3.z },
    { x: p4.x, y: topY, z: p4.z },
  ]
}

export function roofQuadArea(corners: [Vec3, Vec3, Vec3, Vec3]): number {
  const [b1, b2, t1, t2] = corners
  const tri = (a: Vec3, b: Vec3, c: Vec3) => {
    const ab = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z }
    const ac = { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z }
    const cx = ab.y * ac.z - ab.z * ac.y
    const cy = ab.z * ac.x - ab.x * ac.z
    const cz = ab.x * ac.y - ab.y * ac.x
    return Math.sqrt(cx * cx + cy * cy + cz * cz) / 2
  }
  return tri(b1, b2, t2) + tri(b1, t2, t1)
}

export function computeSlopeFromCorners(corners: [Vec3, Vec3, Vec3, Vec3]): number {
  const [b1, b2, t1, t2] = corners
  const bottomY = (b1.y + b2.y) / 2
  const topY = (t1.y + t2.y) / 2
  const run = Math.hypot((t1.x + t2.x) / 2 - (b1.x + b2.x) / 2, (t1.z + t2.z) / 2 - (b1.z + b2.z) / 2)
  if (run < 1e-6) return 0
  return (Math.atan((topY - bottomY) / run) * 180) / Math.PI
}
