// A small pixel painter. A picture is plain data: a colour or nothing for each dot.
export class Pix {
  readonly dots: (string | null)[]
  constructor(readonly w: number, readonly h: number) {
    this.dots = new Array(w * h).fill(null)
  }
  get(x: number, y: number) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.dots[y * this.w + x]!
  }
  set(x: number, y: number, color: string | null) {
    x = Math.round(x); y = Math.round(y)
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.dots[y * this.w + x] = color
    return this
  }
  rect(x: number, y: number, w: number, h: number, color: string | null) {
    for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) this.set(x + i, y + j, color)
    return this
  }
  // A box with cut corners; r is how many pixels each corner loses.
  box(x: number, y: number, w: number, h: number, color: string, r = 1) {
    for (let j = 0; j < h; j += 1) {
      const edge = Math.min(j, h - 1 - j)
      const cut = edge < r ? [0, 1, 2, 4, 6][r - edge]! : 0
      this.rect(x + cut, y + j, w - 2 * cut, 1, color)
    }
    return this
  }
  oval(cx: number, cy: number, rx: number, ry: number, color: string | ((dx: number, dy: number, x: number, y: number) => string | null)) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y += 1) for (let x = Math.floor(cx - rx); x <= cx + rx; x += 1) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry
      if (dx * dx + dy * dy > 1) continue
      const c = typeof color === 'string' ? color : color(dx, dy, x, y)
      if (c) this.set(x, y, c)
    }
    return this
  }
  line(x0: number, y0: number, x1: number, y1: number, color: string) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
    for (let i = 0; i <= n; i += 1) this.set(x0 + ((x1 - x0) * i) / (n || 1), y0 + ((y1 - y0) * i) / (n || 1), color)
    return this
  }
  // Letters to colours; '.' leaves what is there.
  rows(x: number, y: number, rows: readonly string[], colors: Record<string, string>) {
    rows.forEach((row, j) => [...row].forEach((letter, i) => colors[letter] && this.set(x + i, y + j, colors[letter]!)))
    return this
  }
  put(other: Pix, x: number, y: number, isFlipped = false) {
    for (let j = 0; j < other.h; j += 1) for (let i = 0; i < other.w; i += 1) {
      const c = other.get(isFlipped ? other.w - 1 - i : i, j)
      if (c) this.set(x + i, y + j, c)
    }
    return this
  }
  // Colours only what is drawn already.
  over(x: number, y: number, w: number, h: number, change: (color: string, x: number, y: number) => string) {
    for (let j = y; j < y + h; j += 1) for (let i = x; i < x + w; i += 1) { const c = this.get(i, j); if (c) this.set(i, j, change(c, i, j)) }
    return this
  }
}

// Even noise that is the same at every start.
export const speck = (x: number, y: number, seed = 1) => { const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v) }
