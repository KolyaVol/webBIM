import { useMemo } from 'react'
import * as THREE from 'three'
import type {
  BimObject,
  CableObject,
  ElectricalFixtureObject,
  FloorObject,
  DoorObject,
  FamilyInstanceObject,
  PipeObject,
  PlumbingFixtureObject,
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
import { generateNetworkGeometry } from '@/core/geometry/networkGeometry'
import { generateFixtureGeometry } from '@/core/geometry/fixtureGeometry'
import { ObjectTransformGroup } from '@/scene/objects/ObjectTransformGroup'
import { useProjectStore } from '@/state/projectStore'
import { shouldIgnoreSelectClick } from '@/tools/selectionClickGuard'

function resolveMeshStyle(
  baseColor: string,
  selected: boolean,
  locked: boolean,
): { color: string; emissive: string; emissiveIntensity: number; opacity?: number } {
  if (selected) {
    return { color: '#60a5fa', emissive: '#1e3a5f', emissiveIntensity: 0.3 }
  }
  if (locked) {
    return { color: '#64748b', emissive: '#000000', emissiveIntensity: 0, opacity: 0.65 }
  }
  return { color: baseColor, emissive: '#000000', emissiveIntensity: 0 }
}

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
  const style = resolveMeshStyle(color, selected, wall.locked)

  return (
    <ObjectTransformGroup object={wall} elevation={elevation}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          if (shouldIgnoreSelectClick(e.nativeEvent)) return
          onSelect(wall.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={style.color}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          transparent={style.opacity !== undefined}
          opacity={style.opacity}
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
  const style = resolveMeshStyle(color, selected, floor.locked)

  return (
    <ObjectTransformGroup object={floor} elevation={elevation}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          if (shouldIgnoreSelectClick(e.nativeEvent)) return
          onSelect(floor.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={style.color}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          transparent={style.opacity !== undefined}
          opacity={style.opacity}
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
  const style = resolveMeshStyle(color, selected, roof.locked)

  return (
    <ObjectTransformGroup object={roof} elevation={elevation}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          if (shouldIgnoreSelectClick(e.nativeEvent)) return
          onSelect(roof.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={style.color}
          side={THREE.DoubleSide}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          transparent={style.opacity !== undefined}
          opacity={style.opacity}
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
  const style = resolveMeshStyle(color, selected, instance.locked)

  if (!family) return null

  return (
    <ObjectTransformGroup object={instance} elevation={elevation}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          if (shouldIgnoreSelectClick(e.nativeEvent)) return
          onSelect(instance.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={style.color}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          transparent={style.opacity !== undefined}
          opacity={style.opacity}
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
  const baseOpacity = resolveOpacity(opening.materialIds, project.materials)
  const style = resolveMeshStyle(color, selected, opening.locked)

  if (!host) return null

  return (
    <ObjectTransformGroup object={host} elevation={elevation}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          if (shouldIgnoreSelectClick(e.nativeEvent)) return
          onSelect(opening.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={style.color}
          transparent={style.opacity !== undefined || baseOpacity < 1}
          opacity={style.opacity ?? baseOpacity}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
        />
      </mesh>
    </ObjectTransformGroup>
  )
}

export function NetworkMesh({ object, selected, elevation, onSelect }: MeshProps) {
  const network = object as PipeObject | CableObject
  const project = useProjectStore((s) => s.project)

  const geometry = useMemo(
    () => generateNetworkGeometry(network.params),
    [network.params],
  )

  const defaultColor = network.category === 'Pipe' ? '#38bdf8' : '#fbbf24'
  const color = resolveColor(network.materialIds, project.materials)
  const resolvedColor = network.materialIds.length > 0 ? color : defaultColor
  const style = resolveMeshStyle(resolvedColor, selected, network.locked)

  return (
    <group position={[0, elevation, 0]}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          if (shouldIgnoreSelectClick(e.nativeEvent)) return
          onSelect(network.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={style.color}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          transparent={style.opacity !== undefined}
          opacity={style.opacity}
        />
      </mesh>
    </group>
  )
}

export function FixtureMesh({ object, selected, elevation, onSelect }: MeshProps) {
  const fixture = object as PlumbingFixtureObject | ElectricalFixtureObject
  const project = useProjectStore((s) => s.project)

  const geometry = useMemo(
    () => generateFixtureGeometry(fixture.category, fixture.subtype, fixture.params),
    [fixture.category, fixture.subtype, fixture.params],
  )

  const defaultColor = fixture.category === 'PlumbingFixture' ? '#0ea5e9' : '#eab308'
  const color = resolveColor(fixture.materialIds, project.materials)
  const resolvedColor = fixture.materialIds.length > 0 ? color : defaultColor
  const fixtureElevation = elevation + fixture.params.elevation
  const style = resolveMeshStyle(resolvedColor, selected, fixture.locked)

  return (
    <ObjectTransformGroup object={fixture} elevation={fixtureElevation}>
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation()
          if (shouldIgnoreSelectClick(e.nativeEvent)) return
          onSelect(fixture.id, e.shiftKey)
        }}
      >
        <meshStandardMaterial
          color={style.color}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          transparent={style.opacity !== undefined}
          opacity={style.opacity}
        />
      </mesh>
    </ObjectTransformGroup>
  )
}
