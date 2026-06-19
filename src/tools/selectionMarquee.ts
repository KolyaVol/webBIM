import type { Camera } from 'three'
import { Vector3 } from 'three'
import type {
  BimObject,
  CableObject,
  DoorObject,
  FamilyInstanceObject,
  FloorObject,
  PipeObject,
  PlumbingFixtureObject,
  ElectricalFixtureObject,
  RoofObject,
  WallObject,
  WindowObject,
} from '@/types/bim'
import { getTransformedWallEndpointsXZ, localPointToWorld } from '@/core/transform'

export type ScreenRect = {
  left: number
  top: number
  right: number
  bottom: number
}

export function normalizeScreenRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): ScreenRect {
  return {
    left: Math.min(x1, x2),
    top: Math.min(y1, y2),
    right: Math.max(x1, x2),
    bottom: Math.max(y1, y2),
  }
}

export function isPointInScreenRect(x: number, y: number, rect: ScreenRect): boolean {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
}

export function screenRectsIntersect(a: ScreenRect, b: ScreenRect): boolean {
  return (
    a.left <= b.right &&
    a.right >= b.left &&
    a.top <= b.bottom &&
    a.bottom >= b.top
  )
}

const _projected = new Vector3()

function boxCorners(
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  zMin: number,
  zMax: number,
): Vector3[] {
  return [
    new Vector3(xMin, yMin, zMin),
    new Vector3(xMax, yMin, zMin),
    new Vector3(xMin, yMax, zMin),
    new Vector3(xMax, yMax, zMin),
    new Vector3(xMin, yMin, zMax),
    new Vector3(xMax, yMin, zMax),
    new Vector3(xMin, yMax, zMax),
    new Vector3(xMax, yMax, zMax),
  ]
}

function appendWallBounds(wall: WallObject, levelElevation: number, points: Vector3[]): void {
  const { start, end } = getTransformedWallEndpointsXZ(wall)
  const halfT = wall.params.thickness / 2
  const dx = end.x - start.x
  const dz = end.z - start.z
  const len = Math.hypot(dx, dz)
  const nx = len > 1e-6 ? (-dz / len) * halfT : 0
  const nz = len > 1e-6 ? (dx / len) * halfT : halfT

  const yMin = levelElevation
  const yMax = levelElevation + wall.params.height
  const corners = [
    { x: start.x + nx, z: start.z + nz },
    { x: start.x - nx, z: start.z - nz },
    { x: end.x + nx, z: end.z + nz },
    { x: end.x - nx, z: end.z - nz },
  ]

  for (const corner of corners) {
    points.push(new Vector3(corner.x, yMin, corner.z))
    points.push(new Vector3(corner.x, yMax, corner.z))
  }
}

function appendNetworkBounds(
  network: PipeObject | CableObject,
  levelElevation: number,
  points: Vector3[],
): void {
  const { start, end, diameter, elevation } = network.params
  const radius = Math.max(diameter / 2, 0.001)
  const yCenter = levelElevation + elevation
  const xMin = Math.min(start.x, end.x) - radius
  const xMax = Math.max(start.x, end.x) + radius
  const zMin = Math.min(start.z, end.z) - radius
  const zMax = Math.max(start.z, end.z) + radius
  points.push(...boxCorners(xMin, xMax, yCenter - radius, yCenter + radius, zMin, zMax))
}

function appendFloorBounds(floor: FloorObject, levelElevation: number, points: Vector3[]): void {
  const { outline, thickness } = floor.params
  for (const corner of outline) {
    const top = localPointToWorld(floor, { x: corner.x, y: 0, z: corner.z })
    const bottom = localPointToWorld(floor, { x: corner.x, y: -thickness, z: corner.z })
    points.push(
      new Vector3(top.x, top.y + levelElevation, top.z),
      new Vector3(bottom.x, bottom.y + levelElevation, bottom.z),
    )
  }
}

function appendRoofBounds(roof: RoofObject, levelElevation: number, points: Vector3[]): void {
  const { corners, thickness } = roof.params
  for (const corner of corners) {
    const world = localPointToWorld(roof, corner)
    points.push(new Vector3(world.x, world.y + levelElevation, world.z))
    points.push(
      new Vector3(world.x, world.y + levelElevation - thickness, world.z),
    )
  }
}

function appendFamilyBounds(family: FamilyInstanceObject, levelElevation: number, points: Vector3[]): void {
  const { width, depth, height } = family.params
  const halfW = width / 2
  const halfD = depth / 2
  const localCorners = [
    { x: -halfW, y: 0, z: -halfD },
    { x: halfW, y: 0, z: -halfD },
    { x: halfW, y: 0, z: halfD },
    { x: -halfW, y: 0, z: halfD },
    { x: -halfW, y: height, z: -halfD },
    { x: halfW, y: height, z: -halfD },
    { x: halfW, y: height, z: halfD },
    { x: -halfW, y: height, z: halfD },
  ]
  for (const corner of localCorners) {
    const world = localPointToWorld(family, corner)
    points.push(new Vector3(world.x, world.y + levelElevation, world.z))
  }
}

function appendFixtureBounds(
  fixture: PlumbingFixtureObject | ElectricalFixtureObject,
  levelElevation: number,
  points: Vector3[],
): void {
  const { width, depth, height, elevation } = fixture.params
  const halfW = width / 2
  const halfD = depth / 2
  const baseY = levelElevation + elevation
  const localCorners = [
    { x: -halfW, y: 0, z: -halfD },
    { x: halfW, y: 0, z: -halfD },
    { x: halfW, y: 0, z: halfD },
    { x: -halfW, y: 0, z: halfD },
    { x: -halfW, y: height, z: -halfD },
    { x: halfW, y: height, z: -halfD },
    { x: halfW, y: height, z: halfD },
    { x: -halfW, y: height, z: halfD },
  ]
  for (const corner of localCorners) {
    const world = localPointToWorld(fixture, corner)
    points.push(new Vector3(world.x, baseY + world.y, world.z))
  }
}

function appendOpeningBounds(
  opening: WindowObject | DoorObject,
  levelElevation: number,
  points: Vector3[],
): void {
  const { width, height, sill } = opening.params
  const halfW = width / 2
  const yMin = sill
  const yMax = sill + height
  const localCorners = [
    { x: -halfW, y: yMin, z: 0 },
    { x: halfW, y: yMin, z: 0 },
    { x: halfW, y: yMax, z: 0 },
    { x: -halfW, y: yMax, z: 0 },
  ]
  for (const corner of localCorners) {
    const world = localPointToWorld(opening, corner)
    points.push(new Vector3(world.x, world.y + levelElevation, world.z))
  }
}

export function getObjectWorldBoundsPoints(obj: BimObject, levelElevation: number): Vector3[] {
  const points: Vector3[] = []

  switch (obj.category) {
    case 'Wall':
      appendWallBounds(obj, levelElevation, points)
      break
    case 'Pipe':
    case 'Cable':
      appendNetworkBounds(obj, levelElevation, points)
      break
    case 'Floor':
      appendFloorBounds(obj, levelElevation, points)
      break
    case 'Roof':
      appendRoofBounds(obj, levelElevation, points)
      break
    case 'Family':
      appendFamilyBounds(obj, levelElevation, points)
      break
    case 'PlumbingFixture':
    case 'ElectricalFixture':
      appendFixtureBounds(obj, levelElevation, points)
      break
    case 'Window':
    case 'Door':
      appendOpeningBounds(obj, levelElevation, points)
      break
    default:
      break
  }

  return points
}

export function projectWorldToClient(
  worldX: number,
  worldY: number,
  worldZ: number,
  camera: Camera,
  canvasRect: DOMRect,
): { x: number; y: number } | null {
  camera.updateMatrixWorld()
  if ('updateProjectionMatrix' in camera) {
    camera.updateProjectionMatrix()
  }

  _projected.set(worldX, worldY, worldZ)
  _projected.project(camera)

  if (!Number.isFinite(_projected.x) || !Number.isFinite(_projected.y)) return null

  return {
    x: canvasRect.left + ((_projected.x + 1) / 2) * canvasRect.width,
    y: canvasRect.top + ((1 - _projected.y) / 2) * canvasRect.height,
  }
}

export function projectPointsToScreenBounds(
  points: Vector3[],
  camera: Camera,
  canvasRect: DOMRect,
): ScreenRect | null {
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  let hasPoint = false

  for (const point of points) {
    const screen = projectWorldToClient(point.x, point.y, point.z, camera, canvasRect)
    if (!screen) continue
    hasPoint = true
    left = Math.min(left, screen.x)
    top = Math.min(top, screen.y)
    right = Math.max(right, screen.x)
    bottom = Math.max(bottom, screen.y)
  }

  if (!hasPoint) return null
  return { left, top, right, bottom }
}

export function findObjectsInMarquee(
  objectEntries: { id: string; object: BimObject; elevation: number }[],
  rect: ScreenRect,
  camera: Camera,
  canvasRect: DOMRect,
): string[] {
  const matched: string[] = []
  for (const entry of objectEntries) {
    const boundsPoints = getObjectWorldBoundsPoints(entry.object, entry.elevation)
    if (boundsPoints.length === 0) continue

    const screenBounds = projectPointsToScreenBounds(boundsPoints, camera, canvasRect)
    if (screenBounds && screenRectsIntersect(screenBounds, rect)) {
      matched.push(entry.id)
    }
  }
  return matched
}
