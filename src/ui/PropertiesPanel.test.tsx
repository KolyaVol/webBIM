import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PropertiesPanel } from './PropertiesPanel'
import { useProjectStore } from '@/state/projectStore'
import { createWall } from '@/core/objectFactory'

describe('PropertiesPanel', () => {
  it('renders empty state without crashing', () => {
    useProjectStore.getState().newProject()
    render(<PropertiesPanel />)
    expect(screen.getByText('Select an object to edit properties.')).toBeInTheDocument()
  })

  it('renders selected object properties without infinite rerender', () => {
    useProjectStore.getState().newProject()
    const levelId = useProjectStore.getState().activeLevelId
    const wall = createWall(levelId, { x: 0, z: 0 }, { x: 4, z: 0 })
    useProjectStore.getState().addObject(wall)
    useProjectStore.getState().select([wall.id])

    render(<PropertiesPanel />)

    expect(screen.getByDisplayValue('Wall 1')).toBeInTheDocument()
    expect(screen.getByText('Wall')).toBeInTheDocument()
  })
})
