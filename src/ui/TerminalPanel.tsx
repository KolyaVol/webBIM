import { useCallback, useEffect, useRef, useState } from 'react'
import { useTerminalStore, type TerminalEntry, type TerminalLevel } from '@/state/terminalStore'

const LEVEL_STYLES: Record<TerminalLevel, string> = {
  info: 'text-slate-400',
  warn: 'text-amber-300',
  error: 'text-red-400',
}

const LEVEL_LABELS: Record<TerminalLevel, string> = {
  info: 'info',
  warn: 'warn',
  error: 'error',
}

function TerminalEntryRow({
  entry,
  expanded,
  onToggle,
}: {
  entry: TerminalEntry
  expanded: boolean
  onToggle: () => void
}) {
  return (
    <div className="border-b border-slate-800/80 last:border-b-0">
      <button
        type="button"
        className={`flex w-full items-start gap-2 px-2 py-1 text-left hover:bg-slate-800/50 ${
          expanded ? 'bg-slate-800/40' : ''
        }`}
        onClick={onToggle}
      >
        <span className={`shrink-0 uppercase ${LEVEL_STYLES[entry.level]}`}>
          {LEVEL_LABELS[entry.level]}
        </span>
        <span className="min-w-0 flex-1 truncate text-slate-200">{entry.message}</span>
        {entry.detail && (
          <span className="shrink-0 text-slate-600">{expanded ? '▾' : '▸'}</span>
        )}
      </button>
      {expanded && entry.detail && (
        <pre className="whitespace-pre-wrap px-2 pb-2 pl-10 text-[10px] leading-relaxed text-slate-400">
          {entry.detail}
        </pre>
      )}
    </div>
  )
}

function TerminalInput({
  value,
  onChange,
  onSubmit,
  onClose,
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onClose: () => void
}) {
  return (
    <div className="relative flex items-center gap-2 px-2 py-1.5 pr-7">
      <span className="shrink-0 text-slate-500">&gt;</span>
      <input
        type="text"
        className="min-w-0 flex-1 bg-transparent text-[11px] text-slate-200 outline-none placeholder:text-slate-600"
        placeholder="Type a command..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === 'Enter') {
            e.preventDefault()
            onSubmit()
          }
        }}
        onPointerDown={(e) => e.stopPropagation()}
      />
      <button
        type="button"
        className="absolute right-0.5 top-0.5 px-0.5 text-base leading-none text-slate-500 hover:text-slate-300"
        title="Close terminal input"
        aria-label="Close terminal input"
        onClick={onClose}
      >
        ×
      </button>
    </div>
  )
}

export function TerminalPanel() {
  const entries = useTerminalStore((s) => s.entries)
  const expandedEntryId = useTerminalStore((s) => s.expandedEntryId)
  const setExpandedEntryId = useTerminalStore((s) => s.setExpandedEntryId)
  const pushInfo = useTerminalStore((s) => s.pushInfo)
  const open = useTerminalStore((s) => s.open)
  const setOpen = useTerminalStore((s) => s.setOpen)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [value, setValue] = useState('')
  const hasMessages = entries.length > 0

  useEffect(() => {
    if (!hasMessages) return
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries, hasMessages])

  const handleToggle = useCallback(
    (id: string) => {
      setExpandedEntryId(expandedEntryId === id ? null : id)
    },
    [expandedEntryId, setExpandedEntryId],
  )

  const submit = useCallback(() => {
    const trimmed = value.trim()
    if (!trimmed) return
    pushInfo(`> ${trimmed}`)
    pushInfo('Unknown command. No commands are available yet.')
    setValue('')
  }, [value, pushInfo])

  if (!open && !hasMessages) return null

  return (
    <div className="w-full min-w-[280px] max-w-[420px] overflow-hidden rounded border border-slate-700/60 bg-black/75 font-mono text-[11px] backdrop-blur-sm">
      {hasMessages && (
        <div ref={scrollRef} className="max-h-[120px] overflow-y-auto border-b border-slate-800/80">
          {entries.map((entry) => (
            <TerminalEntryRow
              key={entry.id}
              entry={entry}
              expanded={expandedEntryId === entry.id}
              onToggle={() => handleToggle(entry.id)}
            />
          ))}
        </div>
      )}
      {open && (
        <TerminalInput
          value={value}
          onChange={setValue}
          onSubmit={submit}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  )
}
