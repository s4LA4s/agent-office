// Colour in HSL, so a shade turns cooler and a light turns warmer in place of going grey.
type Hsl = [h: number, s: number, l: number]
export function hsl(hex: string): Hsl {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min
  if (d === 0) return [0, 0, l]
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s, l]
}
export function hex([h, s, l]: Hsl): string {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l))
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }
  return `#${f(0)}${f(8)}${f(4)}`
}
const toward = (h: number, goal: number, by: number) => { const gap = ((goal - h + 540) % 360) - 180; return h + Math.sign(gap) * Math.min(Math.abs(gap), by) }
export type Tone = { deep: string; shade: string; base: string; light: string; glint: string }
export function tone(color: string, step = 1): Tone {
  const [h, s, l] = hsl(color)
  return {
    deep: hex([toward(h, 260, 20), Math.min(1, s * 1.02), l - 0.24 * step]),
    shade: hex([toward(h, 260, 10), s, l - 0.115 * step]),
    base: color,
    light: hex([toward(h, 55, 8), Math.min(1, s * 1.04), l + 0.1 * step]),
    glint: hex([toward(h, 55, 12), s, l + 0.19 * step]),
  }
}
export const lineOf = (color: string) => { const [h, s] = hsl(color); return hex([toward(h, 275, 22), Math.min(0.5, s * 0.75), 0.2]) }
