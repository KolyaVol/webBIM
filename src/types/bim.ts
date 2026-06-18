export type Vec2 = { x: number; z: number }

export type Vec3 = { x: number; y: number; z: number }

export type EulerRotation = { x: number; y: number; z: number }

export type TransformAnchor =
  | { kind: 'center' }
  | { kind: 'corner'; index: number }
  | { kind: 'edge'; index: number }

export type ObjectTransform = {
  position: Vec2
  rotation: EulerRotation
  localRotation: EulerRotation
  anchor: TransformAnchor
}

export const DEFAULT_OBJECT_TRANSFORM: ObjectTransform = {
  position: { x: 0, z: 0 },
  rotation: { x: 0, y: 0, z: 0 },
  localRotation: { x: 0, y: 0, z: 0 },
  anchor: { kind: 'center' },
}

export type BimCategory = 'Wall' | 'Floor' | 'Window' | 'Door' | 'Roof' | 'Family'

export type Relationship = {
  type: 'hosted' | 'adjacent'
  targetId: string
}

export type BimObjectBase = {
  id: string
  type: string
  name: string
  category: BimCategory
  levelId: string
  materialIds: string[]
  metadata: Record<string, unknown>
  relationships: Relationship[]
  transform: ObjectTransform
}

export type WallParams = {
  start: Vec2
  end: Vec2
  height: number
  thickness: number
  structural: boolean
}

export type FloorParams = {
  outline: Vec2[]
  thickness: number
}

export type OpeningParams = {
  width: number
  height: number
  sillHeight: number
  offset: number
}

export type RoofParams = {
  corners: [Vec3, Vec3, Vec3, Vec3]
  thickness: number
  slope: number
}

export type WallObject = BimObjectBase & {
  category: 'Wall'
  params: WallParams
}

export type FloorObject = BimObjectBase & {
  category: 'Floor'
  params: FloorParams
}

export type WindowObject = BimObjectBase & {
  category: 'Window'
  hostId: string
  params: OpeningParams
}

export type DoorObject = BimObjectBase & {
  category: 'Door'
  hostId: string
  params: OpeningParams
}

export type RoofObject = BimObjectBase & {
  category: 'Roof'
  params: RoofParams
}

export type FamilyInstanceObject = BimObjectBase & {
  category: 'Family'
  familyId: string
  overrides: Record<string, number>
}

export type BimObject =
  | WallObject
  | FloorObject
  | WindowObject
  | DoorObject
  | RoofObject
  | FamilyInstanceObject

export type ToolType =
  | 'select'
  | 'rotate'
  | 'wall'
  | 'floor'
  | 'window'
  | 'door'
  | 'roof'
  | 'family'
