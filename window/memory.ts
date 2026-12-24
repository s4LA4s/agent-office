const MOST = 300

// What this window keeps between two visits. A window that may keep nothing starts anew each time.
export function kept(name: string): string | null {
  try {
    return localStorage.getItem(name)
  } catch {
    return null
  }
}
export function keepIn(name: string, value: unknown) {
  try {
    localStorage.setItem(name, JSON.stringify(value))
  } catch {
    // See above.
  }
}

// Remembers when the person last did something with each file or room, by its key, for all sessions.
export function newMemory(name: string) {
  let times: Record<string, number> = {}
  try {
    times = Object.fromEntries(Object.entries(JSON.parse(kept(name) ?? '{}')).filter((one): one is [string, number] => typeof one[1] === 'number'))
  } catch {
    // Nothing that can be read was kept.
  }

  return {
    at: (key: string): number | undefined => times[key],
    note(key: string) {
      const { [key]: _, ...others } = times
      times = Object.fromEntries([...Object.entries(others), [key, Date.now()] as const].slice(-MOST))
      keepIn(name, times)
    },
    forget(key: string) {
      delete times[key]
      keepIn(name, times)
    },
  }
}
