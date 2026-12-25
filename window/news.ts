// Whether there is a newer version on GitHub. The window asks only when the person wants it: see the option `news` and page.ts.
export const LATEST = 'https://api.github.com/repos/s4LA4s/agent-office/releases/latest'
export const releaseOf = (version: string) => `https://github.com/s4LA4s/agent-office/releases/tag/v${version}`
export const EVERY = { asked: 12 * 60 * 60_000, failed: 60 * 60_000 }

// A tag such as v1.4.0. Anything else is no version.
export const versionOf = (tag: unknown): string | null => (typeof tag === 'string' ? /^v?(\d+\.\d+\.\d+)$/.exec(tag)?.[1] ?? null : null)
export function isNewer(one: string, other: string): boolean {
  const [a, b] = [one, other].map(version => version.split('.').map(Number)) as [number[], number[]]
  const at = a.findIndex((part, i) => part !== b[i])

  return at >= 0 && a[at]! > (b[at] ?? 0)
}
