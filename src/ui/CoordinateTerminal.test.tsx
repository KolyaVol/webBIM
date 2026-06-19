import { describe, expect, it, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CoordinateTerminal } from './CoordinateTerminal'
import { TopBar } from './TopBar'
import { useProjectStore } from '@/state/projectStore'
import { useTerminalStore } from '@/state/terminalStore'

describe('CoordinateTerminal visibility', () => {
  beforeEach(() => {
    useTerminalStore.getState().clear()
    useTerminalStore.getState().setOpen(true)
    useProjectStore.getState().newProject()
  })

  it('keeps coordinate bar visible when input is closed', () => {
    useTerminalStore.getState().setOpen(false)
    render(<CoordinateTerminal />)
    expect(screen.getByText(/^X$/)).toBeInTheDocument()
    expect(screen.queryByPlaceholderText('Type a command...')).not.toBeInTheDocument()
  })

  it('closes input from the close button', () => {
    render(<CoordinateTerminal />)
    fireEvent.click(screen.getByLabelText('Close terminal input'))
    expect(useTerminalStore.getState().open).toBe(false)
    expect(screen.getByText(/^X$/)).toBeInTheDocument()
  })

  it('shows messages when input is closed', () => {
    useTerminalStore.getState().pushWarn('Cannot delete "Wall 1"')
    useTerminalStore.getState().setOpen(false)
    render(<CoordinateTerminal />)
    expect(screen.getByText('Cannot delete "Wall 1"')).toBeInTheDocument()
    expect(screen.queryByPlaceholderText('Type a command...')).not.toBeInTheDocument()
  })
})

describe('TopBar terminal toggle', () => {
  beforeEach(() => {
    useTerminalStore.getState().clear()
    useProjectStore.getState().newProject()
  })

  it('shows Terminal button when input is closed', () => {
    useTerminalStore.getState().setOpen(false)
    render(<TopBar />)
    expect(screen.getByRole('button', { name: 'Terminal' })).toBeInTheDocument()
  })

  it('opens input from TopBar', () => {
    useTerminalStore.getState().setOpen(false)
    render(<TopBar />)
    fireEvent.click(screen.getByRole('button', { name: 'Terminal' }))
    expect(useTerminalStore.getState().open).toBe(true)
  })

  it('hides Terminal button when input is open', () => {
    useTerminalStore.getState().setOpen(true)
    render(<TopBar />)
    expect(screen.queryByRole('button', { name: 'Terminal' })).not.toBeInTheDocument()
  })
})
