import { useMemo } from 'react'
import * as THREE from 'three'
import type {
  BimObject,
  FloorObject,
  DoorObject,
  FamilyInstanceObject,
  RoofObject,
  WindowObject,
  WallObject,
} from '@/types/bim'
import type { Material } from '@/types/material'
import { generateWallGeometry } from '@/core/geometry/wallGeometry'
import { generateFloorGeometry } from '@/core/geometry/floorGeometry'
import { generateOpeningGeometry } from '@/core/geometry/openingGeometry'
import { generateRoofGeometry } from '@/core/geometry/roofGeometry'
import { generateFamilyGeometry } from '@/core/geometry/familyGeometry'
import { ObjectTransformGroup } from '@/scene/objects/ObjectTransformGroup'
import { useProjectStore } from '@/state/projectStore'

function resolveColor(materialIds: string[], materials: Record<string, Material>): string {
  const id = materialIds[0]
  if (id && materials[id]) return materials[id].color
  return '#94a3b8'
}

function resolveOpacity(materialIds: string[], materials: Record<string, Material>): number {
  const id = materialIds[0]
  if (id && materials[id]) return materials[id].opacity
  return 1
}

type MeshProps = {
  object: BimObject
  selected: boolean
  elevation: number
  onSelect: (id: string, additive: boolean) => void
}

export function WallMesh({ object, selected, elevation, onSelect }: MeshProps) {
  const wall = object as WallObject
  const project = useProjectStore((s) => s.project)

  const geometry = useMemo(() => {
    const openings = Object.values(project.objects)
      .filter(
        (o): o is WindowObject | DoorObject =>
          (o.category === 'Window' || o.category === 'Door') && o.hostId === wall.id,
      )
      .map((o) => ({ id: o.id, ...o.params }))

    return generateWallGeometry(
      wall.params.start,
      wall.params.end,
      wall.params.height,
      wall.params.thickness,
      openings,
    )
  }, [wall, project.objects])

  const color = resolveColor(wall.materialIds, project.materials)

  return (
    <ObjectTransformGroup object={wall} elevation={elevation}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(wall.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={selected ? '#60a5fa' : color}
          emissive={selected ? '#1e3a5f' : '#000000'}
          emissiveIntensity={selected ? 0.3 : 0}
        />
      </mesh>
    </ObjectTransformGroup>
  )
}

export function FloorMesh({ object, selected, elevation, onSelect }: MeshProps) {
  const floor = object as FloorObject
  const project = useProjectStore((s) => s.project)

  const geometry = useMemo(
    () => generateFloorGeometry(floor.params.outline, floor.params.thickness),
    [floor.params.outline, floor.params.thickness],
  )

  const color = resolveColor(floor.materialIds, project.materials)

  return (
    <ObjectTransformGroup object={floor} elevation={elevation}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(floor.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={selected ? '#60a5fa' : color}
          emissive={selected ? '#1e3a5f' : '#000000'}
          emissiveIntensity={selected ? 0.3 : 0}
        />
      </mesh>
    </ObjectTransformGroup>
  )
}

export function RoofMesh({ object, selected, elevation, onSelect }: MeshProps) {
  const roof = object as RoofObject
  const project = useProjectStore((s) => s.project)

  const geometry = useMemo(
    () => generateRoofGeometry(roof.params.corners, roof.params.thickness),
    [roof.params.corners, roof.params.thickness],
  )

  const color = resolveColor(roof.materialIds, project.materials)

  return (
    <ObjectTransformGroup object={roof} elevation={elevation}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(roof.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={selected ? '#60a5fa' : color}
          side={THREE.DoubleSide}
          emissive={selected ? '#1e3a5f' : '#000000'}
          emissiveIntensity={selected ? 0.3 : 0}
        />
      </mesh>
    </ObjectTransformGroup>
  )
}

export function FamilyMesh({ object, selected, elevation, onSelect }: MeshProps) {
  const instance = object as FamilyInstanceObject
  const project = useProjectStore((s) => s.project)
  const family = project.families[instance.familyId]

  const geometry = useMemo(() => {
    if (!family) return new THREE.BufferGeometry()
    return generateFamilyGeometry(family, instance.overrides)
  }, [family, instance.overrides])

  const color = resolveColor(instance.materialIds, project.materials)

  if (!family) return null

  return (
    <ObjectTransformGroup object={instance} elevation={elevation}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(instance.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={selected ? '#60a5fa' : color}
          emissive={selected ? '#1e3a5f' : '#000000'}
          emissiveIntensity={selected ? 0.3 : 0}
        />
      </mesh>
    </ObjectTransformGroup>
  )
}

export function OpeningMesh({ object, selected, elevation, onSelect }: MeshProps) {
  const opening = object as WindowObject | DoorObject
  const project = useProjectStore((s) => s.project)
  const host = project.objects[opening.hostId] as WallObject | undefined

  const geometry = useMemo(() => {
    if (!host) return new THREE.BufferGeometry()
    return generateOpeningGeometry(
      host.params.start,
      host.params.end,
      host.params.thickness,
      opening.params,
      opening.category,
    )
  }, [opening, host])

  const color = resolveColor(opening.materialIds, project.materials)
  const opacity = resolveOpacity(opening.materialIds, project.materials)

  if (!host) return null

  return (
    <ObjectTransformGroup object={host} elevation={elevation}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(opening.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={selected ? '#60a5fa' : color}
          transparent={opacity < 1}
          opacity={opacity}
          emissive={selected ? '#1e3a5f' : '#000000'}
          emissiveIntensity={selected ? 0.3 : 0}
        />
      </mesh>
    </ObjectTransformGroup>
  )
}
