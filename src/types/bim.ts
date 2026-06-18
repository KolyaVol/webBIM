export type Vec2 = { x: number; z: number }

export type BimCategory = 'Wall' | 'Floor' | 'Window' | 'Door'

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

export type BimObject = WallObject | FloorObject | WindowObject | DoorObject

export type ToolType = 'select' | 'wall' | 'floor' | 'window' | 'door'
