export function draftZInputDisplay(text: string | null, z: number): string {
  return text ?? String(z)
}

export function reduceDraftZInput(
  text: string | null,
  z: number,
  key: string,
): { text: string; z: number } | null {
  if (key === 'Backspace') {
    const base = text ?? String(z)
    const next = base.slice(0, -1)
    if (next === '' || next === '-') return { text: '0', z: 0 }
    return { text: next, z: parseFloat(next) || 0 }
  }

  if (/^[0-9]$/.test(key)) {
    const next = text === null ? key : text + key
    return { text: next, z: parseFloat(next) || 0 }
  }

  if (key === '.' || key === ',') {
    const base = text ?? String(z)
    if (base.includes('.')) return null
    const next = text === null ? '0.' : base + '.'
    return { text: next, z: parseFloat(next) || 0 }
  }

  if (key === '-') {
    const base = text ?? String(z)
    const next = base.startsWith('-') ? base.slice(1) || '0' : `-${base}`
    return { text: next, z: parseFloat(next) || 0 }
  }

  return null
}
