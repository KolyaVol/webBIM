import { create } from 'zustand'
import { nanoid } from 'nanoid'

export type TerminalLevel = 'info' | 'warn' | 'error'

export type TerminalEntry = {
  id: string
  level: TerminalLevel
  message: string
  detail?: string
  timestamp: number
}

const MAX_ENTRIES = 100
export const WARN_TTL_MS = 5000

const warnTimers = new Map<string, ReturnType<typeof setTimeout>>()

function clearWarnTimer(id: string) {
  const timer = warnTimers.get(id)
  if (timer) {
    clearTimeout(timer)
    warnTimers.delete(id)
  }
}

function clearAllWarnTimers() {
  for (const timer of warnTimers.values()) clearTimeout(timer)
  warnTimers.clear()
}

type TerminalState = {
  entries: TerminalEntry[]
  expandedEntryId: string | null
  open: boolean
  pushInfo: (message: string, detail?: string) => void
  pushWarn: (message: string, detail?: string) => void
  pushError: (message: string, detail?: string) => void
  clear: () => void
  setExpandedEntryId: (id: string | null) => void
  removeEntry: (id: string) => void
  setOpen: (open: boolean) => void
}

function pushEntry(
  set: (fn: (state: TerminalState) => Partial<TerminalState>) => void,
  level: TerminalLevel,
  message: string,
  detail?: string,
): string {
  const entry: TerminalEntry = {
    id: nanoid(),
    level,
    message,
    detail,
    timestamp: Date.now(),
  }
  set((state) => ({
    entries: [...state.entries, entry].slice(-MAX_ENTRIES),
  }))
  return entry.id
}

function scheduleWarnRemoval(
  set: (fn: (state: TerminalState) => Partial<TerminalState>) => void,
  id: string,
) {
  clearWarnTimer(id)
  const timer = setTimeout(() => {
    warnTimers.delete(id)
    set((state) => {
      if (!state.entries.some((e) => e.id === id)) return state
      return {
        entries: state.entries.filter((e) => e.id !== id),
        expandedEntryId: state.expandedEntryId === id ? null : state.expandedEntryId,
      }
    })
  }, WARN_TTL_MS)
  warnTimers.set(id, timer)
}

export const useTerminalStore = create<TerminalState>((set) => ({
  entries: [],
  expandedEntryId: null,
  open: true,

  pushInfo: (message, detail) => {
    pushEntry(set, 'info', message, detail)
  },
  pushWarn: (message, detail) => {
    const id = pushEntry(set, 'warn', message, detail)
    scheduleWarnRemoval(set, id)
  },
  pushError: (message, detail) => {
    pushEntry(set, 'error', message, detail)
  },

  clear: () => {
    clearAllWarnTimers()
    set({ entries: [], expandedEntryId: null })
  },

  setExpandedEntryId: (id) => set({ expandedEntryId: id }),

  removeEntry: (id) => {
    clearWarnTimer(id)
    set((state) => ({
      entries: state.entries.filter((e) => e.id !== id),
      expandedEntryId: state.expandedEntryId === id ? null : state.expandedEntryId,
    }))
  },

  setOpen: (open) => set({ open }),
}))
