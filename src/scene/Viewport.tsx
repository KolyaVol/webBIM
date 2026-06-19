import { useState } from 'react'
import { Canvas, type ThreeEvent } from '@react-three/fiber'
import { Grid, PerspectiveCamera, OrthographicCamera } from '@react-three/drei'
import { ViewportOrbitControls } from './ViewportOrbitControls'
import { SceneObjects } from './objects/SceneObjects'
import { ToolDraftPreview } from './ToolDraftPreview'
import { ToolController } from '@/tools/ToolController'
import { RotateController } from '@/tools/RotateController'
import { SelectionController } from '@/tools/SelectionController'
import { CoordinateTerminal } from '@/ui/CoordinateTerminal'
import { MarqueeOverlay } from '@/ui/MarqueeOverlay'
import { useProjectStore } from '@/state/projectStore'
import { shouldIgnoreSelectClick } from '@/tools/selectionClickGuard'

export function Viewport() {
  const [ortho, setOrtho] = useState(false)
  const clearSelection = useProjectStore((s) => s.clearSelection)
  const gridSize = useProjectStore((s) => s.project.settings.gridSize)

  return (
    <div className="relative h-full w-full">
      <button
        type="button"
        className="absolute right-3 top-3 z-10 rounded bg-slate-800 px-3 py-1 text-xs text-slate-200 hover:bg-slate-700"
        onClick={() => setOrtho((v) => !v)}
      >
        {ortho ? 'Perspective' : 'Top (Ortho)'}
      </button>
      <Canvas shadows>
        <color attach="background" args={['#1a1d27']} />
        {ortho ? (
          <OrthographicCamera makeDefault position={[0, 30, 0]} zoom={30} rotation={[-Math.PI / 2, 0, 0]} />
        ) : (
          <PerspectiveCamera makeDefault position={[12, 10, 12]} fov={50} />
        )}
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 15, 8]} intensity={1.2} castShadow />
        <Grid
          args={[40, 40]}
          cellSize={gridSize}
          cellThickness={0.5}
          sectionSize={gridSize * 4}
          fadeDistance={50}
          position={[0, 0.01, 0]}
        />
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          onClick={(e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation()
            if (shouldIgnoreSelectClick(e.nativeEvent)) return
            clearSelection()
          }}
        >
          <planeGeometry args={[200, 200]} />
          <meshBasicMaterial visible={false} />
        </mesh>
        <SceneObjects />
        <ToolDraftPreview />
        <ToolController />
        <RotateController />
        <SelectionController />
        <ViewportOrbitControls maxPolarAngle={ortho ? 0 : Math.PI / 2.1} />
      </Canvas>
      <MarqueeOverlay />
      <CoordinateTerminal />
    </div>
  )
}
