import { useProjectStore } from '@/state/projectStore'

export function MarqueeOverlay() {
  const marqueeRect = useProjectStore((s) => s.marqueeRect)

  if (!marqueeRect) return null

  const left = Math.min(marqueeRect.x1, marqueeRect.x2)
  const top = Math.min(marqueeRect.y1, marqueeRect.y2)
  const width = Math.abs(marqueeRect.x2 - marqueeRect.x1)
  const height = Math.abs(marqueeRect.y2 - marqueeRect.y1)

  return (
    <div
      className="pointer-events-none absolute z-20 border border-blue-400 bg-blue-500/20"
      style={{ left, top, width, height }}
    />
  )
}
