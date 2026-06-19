import { describe, expect, it, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TerminalPanel } from './TerminalPanel'
import { useTerminalStore } from '@/state/terminalStore'

describe('TerminalPanel', () => {
  beforeEach(() => {
    useTerminalStore.getState().clear()
  })

  it('renders command input only when there are no messages', () => {
    render(<TerminalPanel />)
    expect(screen.getByPlaceholderText('Type a command...')).toBeInTheDocument()
    expect(screen.queryByText('warn')).not.toBeInTheDocument()
  })

  it('renders entries and expands detail on click', () => {
    useTerminalStore.getState().pushWarn('Cannot delete "Wall 1"', 'Object: Wall 1\nID: abc')

    render(<TerminalPanel />)

    expect(screen.getByText('Cannot delete "Wall 1"')).toBeInTheDocument()
    expect(screen.queryByText(/Object: Wall 1/)).not.toBeInTheDocument()

    fireEvent.click(screen.getByText('Cannot delete "Wall 1"'))
    expect(screen.getByText(/Object: Wall 1/)).toBeInTheDocument()
  })

  it('submits unknown command on enter', () => {
    render(<TerminalPanel />)

    const input = screen.getByPlaceholderText('Type a command...')
    fireEvent.change(input, { target: { value: 'help' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    const entries = useTerminalStore.getState().entries
    expect(entries).toHaveLength(2)
    expect(entries[0].message).toBe('> help')
    expect(entries[1].message).toBe('Unknown command. No commands are available yet.')
  })

  it('closes input only and keeps messages visible', () => {
    useTerminalStore.getState().pushWarn('Cannot delete "Wall 1"')
    render(<TerminalPanel />)

    fireEvent.click(screen.getByLabelText('Close terminal input'))

    expect(useTerminalStore.getState().open).toBe(false)
    expect(screen.getByText('Cannot delete "Wall 1"')).toBeInTheDocument()
    expect(screen.queryByPlaceholderText('Type a command...')).not.toBeInTheDocument()
  })
})
