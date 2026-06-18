import { useMemo } from 'react'
import * as THREE from 'three'
import { Line } from '@react-three/drei'
import type { Vec2, Vec3, WallObject } from '@/types/bim'
import { generateOpeningGeometry } from '@/core/geometry/openingGeometry'
import { ObjectTransformGroup } from '@/scene/objects/ObjectTransformGroup'
import { useProjectStore } from '@/state/projectStore'
import {
  buildPolygonShape,
  defaultOpeningSize,
  draftPreviewColor,
  getDefaultWallHeight,
  getDraftGroundY,
  isDraftPreviewTool,
  shouldShowFamilyPreview,
  shouldShowFixturePreview,
  toLinePoints3D,
} from '@/tools/toolDraftPreview'

function DraftPoint({
  position,
  color,
  isStart,
}: {
  position: [number, number, number]
  color: string
  isStart?: boolean
}) {
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.1, 14, 14]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {isStart && (
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      )}
    </group>
  )
}

function WallDraftPreview({
  points,
  cursor,
  elevation,
  color,
}: {
  points: [number, number, number][]
  cursor: [number, number, number] | null
  elevation: number
  color: string
}) {
  const wallHeight = getDefaultWallHeight()
  const topY = elevation + wallHeight

  const verticals: [number, number, number][][] = []
  for (const p of points) {
    verticals.push([
      [p[0], elevation, p[2]],
      [p[0], topY, p[2]],
    ])
  }
  if (cursor) {
    verticals.push([
      [cursor[0], elevation, cursor[2]],
      [cursor[0], topY, cursor[2]],
    ])
  }

  const rubberLine =
    points.length === 1 && cursor ? ([points[0], cursor] as [number, number, number][]) : null

  return (
    <group>
      {rubberLine && <Line points={rubberLine} color={color} lineWidth={2} />}
      {rubberLine && (
        <Line
          points={[
            [rubberLine[0][0], topY, rubberLine[0][2]],
            [rubberLine[1][0], topY, rubberLine[1][2]],
          ]}
          color={color}
          lineWidth={1}
          transparent
          opacity={0.5}
          dashed
          dashSize={0.15}
          gapSize={0.1}
        />
      )}
      {verticals.map((segment, i) => (
        <Line key={i} points={segment} color={color} lineWidth={1} transparent opacity={0.6} />
      ))}
      {points.map((pos, i) => (
        <DraftPoint key={`p-${i}`} position={pos} color={color} isStart={i === 0} />
      ))}
      {cursor && <DraftPoint position={cursor} color={color} />}
    </group>
  )
}

function PolygonDraftPreview({
  points,
  cursor,
  groundY,
  color,
}: {
  points: [number, number, number][]
  cursor: [number, number, number] | null
  groundY: number
  color: string
}) {
  const fillShape = useMemo(
    () => buildPolygonShape(points.map((p) => ({ x: p[0], z: p[2] }))),
    [points],
  )

  const rubberLine =
    cursor && points.length > 0 ? ([points[points.length - 1], cursor] as [number, number, number][]) : null

  return (
    <group>
      {fillShape && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY, 0]}>
          <shapeGeometry args={[fillShape]} />
          <meshBasicMaterial color={color} transparent opacity={0.12} side={THREE.DoubleSide} />
        </mesh>
      )}
      {points.length >= 2 && <Line points={points} color={color} lineWidth={2} />}
      {rubberLine && <Line points={rubberLine} color={color} lineWidth={1} transparent opacity={0.7} />}
      {points.length >= 3 && (
        <Line
          points={[...points, points[0]]}
          color={color}
          lineWidth={1}
          transparent
          opacity={0.45}
          dashed
          dashSize={0.15}
          gapSize={0.1}
        />
      )}
      {points.map((pos, i) => (
        <DraftPoint key={`p-${i}`} position={pos} color={color} isStart={i === 0} />
      ))}
      {cursor && points.length === 0 && <DraftPoint position={cursor} color={color} />}
    </group>
  )
}

function RoofQuadDraftPreview({
  corners,
  cursor,
  cursorHeight,
  elevation,
  color,
}: {
  corners: Vec3[]
  cursor: Vec2 | null
  cursorHeight: number
  elevation: number
  color: string
}) {
  const world = (c: Vec3): [number, number, number] => [c.x, elevation + c.y, c.z]
  const placedWorld = corners.map(world)
  const cursorCorner =
    cursor && corners.length < 4
      ? world({ x: cursor.x, y: cursorHeight, z: cursor.z })
      : null

  const segments: [number, number, number][][] = []
  for (let i = 1; i < placedWorld.length; i++) {
    segments.push([placedWorld[i - 1], placedWorld[i]])
  }
  if (cursorCorner && placedWorld.length > 0) {
    segments.push([placedWorld[placedWorld.length - 1], cursorCorner])
  }
  const closing =
    corners.length === 4
      ? placedWorld
      : corners.length === 3 && cursorCorner
        ? [...placedWorld, cursorCorner]
        : null
  if (closing && closing.length === 4) {
    segments.push([closing[3], closing[0]])
  }

  return (
    <group>
      {segments.map((segment, i) => (
        <Line
          key={i}
          points={segment}
          color={color}
          lineWidth={segment.length > 2 ? 1 : 2}
          transparent={segment.length > 2}
          opacity={segment.length > 2 ? 0.45 : 1}
          dashed={segment.length > 2}
          dashSize={0.15}
          gapSize={0.1}
        />
      ))}
      {placedWorld.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh>
            <sphereGeometry args={[0.1, 14, 14]} />
            <meshBasicMaterial color={color} />
          </mesh>
        </group>
      ))}
      {cursorCorner && corners.length < 4 && (
        <group position={cursorCorner}>
          <mesh>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshBasicMaterial color={color} transparent opacity={0.6} />
          </mesh>
        </group>
      )}
    </group>
  )
}

function OpeningDraftPreview({
  wall,
  offset,
  kind,
  elevation,
  color,
}: {
  wall: WallObject
  offset: number
  kind: 'window' | 'door'
  elevation: number
  color: string
}) {
  const { width, height, sillHeight } = defaultOpeningSize(kind)
  const geometry = useMemo(
    () =>
      generateOpeningGeometry(
        wall.params.start,
        wall.params.end,
        wall.params.thickness,
        { width, height, sillHeight, offset },
        kind === 'window' ? 'Window' : 'Door',
      ),
    [wall.params.start, wall.params.end, wall.params.thickness, width, height, sillHeight, offset, kind],
  )

  return (
    <ObjectTransformGroup object={wall} elevation={elevation}>
      <mesh geometry={geometry}>
        <meshBasicMaterial color={color} transparent opacity={0.35} />
      </mesh>
    </ObjectTransformGroup>
  )
}

function CursorMarker({
  cursor,
  groundY,
  color,
}: {
  cursor: [number, number, number]
  groundY: number
  color: string
}) {
  return <DraftPoint position={[cursor[0], groundY, cursor[2]]} color={color} />
}

export function ToolDraftPreview() {
  const activeTool = useProjectStore((s) => s.activeTool)
  const points = useProjectStore((s) => s.toolDraftPoints)
  const roofDraftCorners = useProjectStore((s) => s.roofDraftCorners)
  const draftPointZ = useProjectStore((s) => s.draftPointZ)
  const cursor = useProjectStore((s) => s.toolDraftCursor)
  const snap = useProjectStore((s) => s.toolDraftSnap)
  const placementFamilyId = useProjectStore((s) => s.placementFamilyId)
  const placementFixture = useProjectStore((s) => s.placementFixture)
  const activeLevelId = useProjectStore((s) => s.activeLevelId)
  const project = useProjectStore((s) => s.project)

  const level = project.levels.find((l) => l.id === activeLevelId)
  const elevation = level?.elevation ?? 0

  const groundY = useMemo(
    () => getDraftGroundY(activeTool, elevation, project.objects, activeLevelId),
    [activeTool, elevation, project.objects, activeLevelId],
  )

  if (!isDraftPreviewTool(activeTool)) return null
  if (activeTool === 'family' && !shouldShowFamilyPreview(activeTool, placementFamilyId)) return null
  if (activeTool === 'fixture' && !shouldShowFixturePreview(activeTool, placementFixture)) return null

  const color = draftPreviewColor(activeTool)
  const cursor3d = cursor ? ([cursor.x, groundY, cursor.z] as [number, number, number]) : null
  const points3d = toLinePoints3D(points, groundY)

  if (activeTool === 'wall' || activeTool === 'pipe' || activeTool === 'cable') {
    if (points.length === 0 && !cursor3d) return null
    return (
      <WallDraftPreview
        points={points3d}
        cursor={cursor3d}
        elevation={elevation}
        color={color}
      />
    )
  }

  if (activeTool === 'floor') {
    if (points.length === 0 && !cursor3d) return null
    return (
      <PolygonDraftPreview
        points={points3d}
        cursor={cursor3d}
        groundY={groundY}
        color={color}
      />
    )
  }

  if (activeTool === 'roof') {
    if (roofDraftCorners.length === 0 && !cursor) return null
    return (
      <RoofQuadDraftPreview
        corners={roofDraftCorners}
        cursor={cursor}
        cursorHeight={draftPointZ}
        elevation={elevation}
        color={color}
      />
    )
  }

  if ((activeTool === 'window' || activeTool === 'door') && snap) {
    const wall = project.objects[snap.wallId] as WallObject | undefined
    if (!wall) return null
    return (
      <group>
        <OpeningDraftPreview
          wall={wall}
          offset={snap.offset}
          kind={activeTool}
          elevation={elevation}
          color={color}
        />
        {cursor3d && <CursorMarker cursor={cursor3d} groundY={groundY} color={color} />}
      </group>
    )
  }

  if (activeTool === 'family' && cursor3d) {
    return <CursorMarker cursor={cursor3d} groundY={groundY} color={color} />
  }

  if (activeTool === 'fixture' && cursor3d) {
    return <CursorMarker cursor={cursor3d} groundY={groundY} color={color} />
  }

  if ((activeTool === 'window' || activeTool === 'door') && cursor3d) {
    return <CursorMarker cursor={cursor3d} groundY={groundY} color={color} />
  }

  return null
}
