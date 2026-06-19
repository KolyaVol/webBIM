import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest'
import { useTerminalStore, WARN_TTL_MS } from './terminalStore'

describe('terminalStore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useTerminalStore.getState().clear()
    useTerminalStore.getState().setOpen(true)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('pushes info, warn, and error entries', () => {
    useTerminalStore.getState().pushInfo('hello')
    useTerminalStore.getState().pushWarn('careful', 'more info')
    useTerminalStore.getState().pushError('failed')

    const entries = useTerminalStore.getState().entries
    expect(entries).toHaveLength(3)
    expect(entries[0].level).toBe('info')
    expect(entries[0].message).toBe('hello')
    expect(entries[1].level).toBe('warn')
    expect(entries[1].detail).toBe('more info')
    expect(entries[2].level).toBe('error')
  })

  it('caps entries at 100', () => {
    for (let i = 0; i < 105; i++) {
      useTerminalStore.getState().pushInfo(`msg-${i}`)
    }
    const entries = useTerminalStore.getState().entries
    expect(entries).toHaveLength(100)
    expect(entries[0].message).toBe('msg-5')
    expect(entries[99].message).toBe('msg-104')
  })

  it('tracks expanded entry id', () => {
    useTerminalStore.getState().pushInfo('one')
    const id = useTerminalStore.getState().entries[0].id
    useTerminalStore.getState().setExpandedEntryId(id)
    expect(useTerminalStore.getState().expandedEntryId).toBe(id)
    useTerminalStore.getState().setExpandedEntryId(null)
    expect(useTerminalStore.getState().expandedEntryId).toBeNull()
  })

  it('clears entries and expanded id', () => {
    useTerminalStore.getState().pushWarn('warn')
    const id = useTerminalStore.getState().entries[0].id
    useTerminalStore.getState().setExpandedEntryId(id)
    useTerminalStore.getState().clear()
    expect(useTerminalStore.getState().entries).toEqual([])
    expect(useTerminalStore.getState().expandedEntryId).toBeNull()
  })

  it('removes warn entries after 5 seconds', () => {
    useTerminalStore.getState().pushInfo('hello')
    useTerminalStore.getState().pushWarn('careful')
    useTerminalStore.getState().pushError('failed')

    expect(useTerminalStore.getState().entries).toHaveLength(3)

    vi.advanceTimersByTime(WARN_TTL_MS)

    const entries = useTerminalStore.getState().entries
    expect(entries).toHaveLength(2)
    expect(entries.map((e) => e.level)).toEqual(['info', 'error'])
  })

  it('clears expanded id when warn entry expires', () => {
    useTerminalStore.getState().pushWarn('careful')
    const id = useTerminalStore.getState().entries[0].id
    useTerminalStore.getState().setExpandedEntryId(id)

    vi.advanceTimersByTime(WARN_TTL_MS)

    expect(useTerminalStore.getState().entries).toHaveLength(0)
    expect(useTerminalStore.getState().expandedEntryId).toBeNull()
  })

  it('tracks terminal open state', () => {
    expect(useTerminalStore.getState().open).toBe(true)
    useTerminalStore.getState().setOpen(false)
    expect(useTerminalStore.getState().open).toBe(false)
    useTerminalStore.getState().setOpen(true)
    expect(useTerminalStore.getState().open).toBe(true)
  })
})
