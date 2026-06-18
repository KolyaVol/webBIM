import { useMemo } from 'react'
import type { BimObject, EulerRotation, FamilyInstanceObject, ObjectTransform, TransformAnchor, Vec2, Vec3 } from '@/types/bim'
import { computeSlopeFromCorners } from '@/core/roofCorners'
import { anchorKey, canRotateObject, getAnchorOptions, getEffectiveRotation, withGlobalRotation, withPreservedAnchorChange } from '@/core/transform'
import { useProjectStore } from '@/state/projectStore'

function Vec2Input({
  label,
  value,
  onChange,
}: {
  label: string
  value: Vec2
  onChange: (v: Vec2) => void
}) {
  return (
    <div className="grid grid-cols-3 items-center gap-2">
      <span className="text-xs text-slate-400">{label}</span>
      <input
        type="number"
        step="0.1"
        className="rounded bg-slate-800 px-2 py-1 text-xs"
        value={value.x}
        onChange={(e) => onChange({ ...value, x: Number(e.target.value) })}
      />
      <input
        type="number"
        step="0.1"
        className="rounded bg-slate-800 px-2 py-1 text-xs"
        value={value.z}
        onChange={(e) => onChange({ ...value, z: Number(e.target.value) })}
      />
    </div>
  )
}

function NumberInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div className="grid grid-cols-2 items-center gap-2">
      <span className="text-xs text-slate-400">{label}</span>
      <input
        type="number"
        step="0.1"
        className="rounded bg-slate-800 px-2 py-1 text-xs"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

function RotationInputs({
  rotation,
  onChange,
}: {
  rotation: EulerRotation
  onChange: (rotation: EulerRotation) => void
}) {
  const axes: { key: keyof EulerRotation; label: string }[] = [
    { key: 'x', label: 'X' },
    { key: 'y', label: 'Y' },
    { key: 'z', label: 'Z ↑' },
  ]

  return (
    <div className="space-y-1">
      <span className="text-xs text-slate-400">Rotation (°)</span>
      <div className="grid grid-cols-3 gap-1">
        {axes.map(({ key, label }) => (
          <div key={key} className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-500">{label}</span>
            <input
              type="number"
              step="1"
              className="rounded bg-slate-800 px-2 py-1 text-xs"
              value={rotation[key]}
              onChange={(e) => onChange({ ...rotation, [key]: Number(e.target.value) })}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

function AnchorSelector({
  object,
  anchor,
  onChange,
}: {
  object: BimObject
  anchor: TransformAnchor
  onChange: (anchor: TransformAnchor) => void
}) {
  const options = useMemo(() => getAnchorOptions(object), [object])
  const activeKey = anchorKey(anchor)

  return (
    <div className="space-y-1">
      <span className="text-xs text-slate-400">Anchor</span>
      <div className="flex flex-wrap gap-1">
        {options.map((option) => {
          const key = anchorKey(option.anchor)
          const active = key === activeKey
          return (
            <button
              key={key}
              type="button"
              className={`rounded px-2 py-1 text-[10px] ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
              onClick={() => onChange(option.anchor)}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function TransformProperties({
  object,
  onTransformChange,
}: {
  object: BimObject
  onTransformChange: (transform: ObjectTransform) => void
}) {
  const transform = object.transform

  return (
    <div className="space-y-2 rounded border border-slate-700 p-2">
      <RotationInputs
        rotation={getEffectiveRotation(transform)}
        onChange={(rotation) => onTransformChange(withGlobalRotation(transform, rotation))}
      />
      <AnchorSelector
        object={object}
        anchor={transform.anchor}
        onChange={(anchor) => onTransformChange(withPreservedAnchorChange(object, anchor))}
      />
    </div>
  )
}

function FamilyOverrides({
  object,
  onPatch,
}: {
  object: FamilyInstanceObject
  onPatch: (p: Partial<BimObject>) => void
}) {
  const families = useProjectStore((s) => s.project.families)
  const family = families[object.familyId]

  if (!family) {
    return <p className="text-xs text-slate-500">Family not found.</p>
  }

  return (
    <div className="space-y-1">
      <p className="text-xs text-slate-400">{family.name}</p>
      {family.parameters.map((param) => (
        <NumberInput
          key={param.name}
          label={param.label}
          value={object.overrides[param.name] ?? param.value}
          onChange={(value) =>
            onPatch({
              overrides: { ...object.overrides, [param.name]: value },
            } as Partial<BimObject>)
          }
        />
      ))}
    </div>
  )
}

function ObjectProperties({ object }: { object: BimObject }) {
  const updateObject = useProjectStore((s) => s.updateObject)
  const toggleObjectLock = useProjectStore((s) => s.toggleObjectLock)

  const patch = (p: Partial<BimObject>) => updateObject(object.id, p)
  const disabled = object.locked

  return (
    <div className="space-y-2">
      {disabled && (
        <p className="rounded bg-amber-900/40 px-2 py-1 text-xs text-amber-200">
          Locked — unlock to edit properties.
        </p>
      )}
      <label className="flex cursor-pointer items-center justify-between gap-2">
        <span className="text-xs text-slate-300">Locked</span>
        <input
          type="checkbox"
          checked={object.locked}
          onChange={() => toggleObjectLock(object.id)}
        />
      </label>
      <div className="grid grid-cols-2 items-center gap-2">
        <span className="text-xs text-slate-400">Name</span>
        <input
          type="text"
          className="rounded bg-slate-800 px-2 py-1 text-xs disabled:opacity-50"
          value={object.name}
          disabled={disabled}
          onChange={(e) => patch({ name: e.target.value })}
        />
      </div>
      <fieldset disabled={disabled} className="m-0 space-y-2 border-0 p-0">
      <div className="text-xs text-slate-500">{object.category}</div>

      {canRotateObject(object) && (
        <TransformProperties
          object={object}
          onTransformChange={(transform) => patch({ transform })}
        />
      )}

      {object.category === 'Wall' && (
        <>
          <Vec2Input
            label="Start"
            value={object.params.start}
            onChange={(start) => patch({ params: { ...object.params, start } })}
          />
          <Vec2Input
            label="End"
            value={object.params.end}
            onChange={(end) => patch({ params: { ...object.params, end } })}
          />
          <NumberInput
            label="Height"
            value={object.params.height}
            onChange={(height) => patch({ params: { ...object.params, height } })}
          />
          <NumberInput
            label="Thickness"
            value={object.params.thickness}
            onChange={(thickness) => patch({ params: { ...object.params, thickness } })}
          />
        </>
      )}

      {object.category === 'Floor' && (
        <NumberInput
          label="Thickness"
          value={object.params.thickness}
          onChange={(thickness) => patch({ params: { ...object.params, thickness } })}
        />
      )}

      {object.category === 'Roof' && (
        <>
          <NumberInput
            label="Thickness"
            value={object.params.thickness}
            onChange={(thickness) => patch({ params: { ...object.params, thickness } })}
          />
          {object.params.corners.map((corner, i) => (
            <NumberInput
              key={i}
              label={`Point ${i + 1} Z`}
              value={corner.y}
              onChange={(y) => {
                const corners = object.params.corners.map((c, j) =>
                  j === i ? { ...c, y } : c,
                ) as [Vec3, Vec3, Vec3, Vec3]
                patch({
                  params: {
                    ...object.params,
                    corners,
                    slope: computeSlopeFromCorners(corners),
                  },
                })
              }}
            />
          ))}
          <p className="text-[10px] text-slate-500">
            Slope: {object.params.slope.toFixed(1)}°
          </p>
        </>
      )}

      {object.category === 'Family' && (
        <FamilyOverrides object={object} onPatch={patch} />
      )}

      {(object.category === 'Window' || object.category === 'Door') && (
        <>
          <NumberInput
            label="Width"
            value={object.params.width}
            onChange={(width) => patch({ params: { ...object.params, width } })}
          />
          <NumberInput
            label="Height"
            value={object.params.height}
            onChange={(height) => patch({ params: { ...object.params, height } })}
          />
          <NumberInput
            label="Sill Height"
            value={object.params.sillHeight}
            onChange={(sillHeight) => patch({ params: { ...object.params, sillHeight } })}
          />
          <NumberInput
            label="Offset"
            value={object.params.offset}
            onChange={(offset) => patch({ params: { ...object.params, offset } })}
          />
        </>
      )}

      {(object.category === 'Pipe' || object.category === 'Cable') && (
        <>
          <Vec2Input
            label="Start"
            value={object.params.start}
            onChange={(start) => patch({ params: { ...object.params, start } })}
          />
          <Vec2Input
            label="End"
            value={object.params.end}
            onChange={(end) => patch({ params: { ...object.params, end } })}
          />
          <NumberInput
            label="Diameter"
            value={object.params.diameter}
            onChange={(diameter) => patch({ params: { ...object.params, diameter } })}
          />
          <NumberInput
            label="Elevation"
            value={object.params.elevation}
            onChange={(elevation) => patch({ params: { ...object.params, elevation } })}
          />
          <div className="grid grid-cols-2 items-center gap-2">
            <span className="text-xs text-slate-400">Group</span>
            <input
              type="text"
              className="rounded bg-slate-800 px-2 py-1 text-xs"
              value={object.params.group}
              onChange={(e) => patch({ params: { ...object.params, group: e.target.value } })}
            />
          </div>
        </>
      )}

      {(object.category === 'PlumbingFixture' || object.category === 'ElectricalFixture') && (
        <>
          <p className="text-[10px] text-slate-500">Subtype: {object.subtype}</p>
          <NumberInput
            label="Width"
            value={object.params.width}
            onChange={(width) => patch({ params: { ...object.params, width } })}
          />
          <NumberInput
            label="Depth"
            value={object.params.depth}
            onChange={(depth) => patch({ params: { ...object.params, depth } })}
          />
          <NumberInput
            label="Height"
            value={object.params.height}
            onChange={(height) => patch({ params: { ...object.params, height } })}
          />
          <NumberInput
            label="Elevation"
            value={object.params.elevation}
            onChange={(elevation) => patch({ params: { ...object.params, elevation } })}
          />
          <div className="grid grid-cols-2 items-center gap-2">
            <span className="text-xs text-slate-400">Group</span>
            <input
              type="text"
              className="rounded bg-slate-800 px-2 py-1 text-xs"
              value={object.params.group}
              onChange={(e) => patch({ params: { ...object.params, group: e.target.value } })}
            />
          </div>
          <NumberInput
            label="Load"
            value={object.params.load}
            onChange={(load) => patch({ params: { ...object.params, load } })}
          />
        </>
      )}
      </fieldset>
    </div>
  )
}

export function PropertiesPanel() {
  const selectedIds = useProjectStore((s) => s.selectedIds)
  const objects = useProjectStore((s) => s.project.objects)

  const selected = useMemo(
    () => selectedIds.map((id) => objects[id]).filter(Boolean),
    [selectedIds, objects],
  )

  return (
    <div className="flex flex-1 flex-col overflow-hidden border-t border-slate-700">
      <div className="border-b border-slate-700 px-3 py-2 text-xs font-medium text-slate-400">
        Properties
      </div>
      <div className="overflow-y-auto p-3">
        {selected.length === 0 && (
          <p className="text-xs text-slate-500">Select an object to edit properties.</p>
        )}
        {selected.length === 1 && <ObjectProperties object={selected[0]} />}
        {selected.length > 1 && (
          <p className="text-xs text-slate-500">{selected.length} objects selected.</p>
        )}
      </div>
    </div>
  )
}
