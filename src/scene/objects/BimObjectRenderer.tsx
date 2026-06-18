import type { BimObject } from '@/types/bim'
import { FamilyMesh, FloorMesh, OpeningMesh, RoofMesh, WallMesh } from './ObjectMeshes'

type Props = {
  object: BimObject
  selected: boolean
  elevation: number
  onSelect: (id: string, additive: boolean) => void
}

export function BimObjectRenderer({ object, selected, elevation, onSelect }: Props) {
  switch (object.category) {
    case 'Wall':
      return <WallMesh object={object} selected={selected} elevation={elevation} onSelect={onSelect} />
    case 'Floor':
      return <FloorMesh object={object} selected={selected} elevation={elevation} onSelect={onSelect} />
    case 'Roof':
      return <RoofMesh object={object} selected={selected} elevation={elevation} onSelect={onSelect} />
    case 'Family':
      return <FamilyMesh object={object} selected={selected} elevation={elevation} onSelect={onSelect} />
    case 'Window':
    case 'Door':
      return <OpeningMesh object={object} selected={selected} elevation={elevation} onSelect={onSelect} />
    default:
      return null
  }
}
