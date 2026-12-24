import type { Pix } from '../hooks/people/kit'

type Ctx = CanvasRenderingContext2D
type Make = () => Pix

// Pictures have two dots for each unit of the office.
export const DOTS = 2
const MOST = 450

const stage = { zoom: 0, left: 0, top: 0 }
// Two generations of pictures. When the younger one is full it becomes the older one, and what nobody used since then goes.
let kept = new Map<string, HTMLCanvasElement>()
let older = new Map<string, HTMLCanvasElement>()

// Where the office begins in the window, in device pixels. Every picture is scaled once for a zoom, then drawn as it is.
export function setStage(ctx: Ctx, zoom: number, left: number, top: number) {
  if (zoom !== stage.zoom) forget()
  Object.assign(stage, { zoom, left, top })
  ctx.setTransform(zoom, 0, 0, zoom, left, top)
}

export const canvasOf = (width: number, height: number) => Object.assign(document.createElement('canvas'), { width, height })

function drawn(pix: Pix): HTMLCanvasElement {
  const picture = canvasOf(pix.w, pix.h)
  const ctx = picture.getContext('2d')!
  const image = ctx.createImageData(pix.w, pix.h)
  pix.dots.forEach((color, i) => {
    if (color === null) return
    const dot = parseInt(color.slice(1, 7), 16)
    image.data.set([dot >> 16, (dot >> 8) & 255, dot & 255, 255], i * 4)
  })
  ctx.putImageData(image, 0, 0)

  return picture
}

// At a zoom that does not give whole dots, go up to whole ones first and come down softly: the dots stay even.
function scaled(picture: HTMLCanvasElement, by: number): HTMLCanvasElement {
  const up = Math.max(1, Math.ceil(by))
  const large = canvasOf(picture.width * up, picture.height * up)
  const first = large.getContext('2d')!
  first.imageSmoothingEnabled = false
  first.drawImage(picture, 0, 0, large.width, large.height)
  if (up === by) return large
  const small = canvasOf(Math.ceil(picture.width * by), Math.ceil(picture.height * by))
  const second = small.getContext('2d')!
  second.imageSmoothingQuality = 'high'
  second.drawImage(large, 0, 0, picture.width * by, picture.height * by)

  return small
}

// Pictures are kept by name. When everybody changes clothes, the names stay and the pictures must go.
export function forget() {
  kept = new Map()
  older = new Map()
}

// A picture of its own for a panel of the page.
export const nodeOf = (pix: Pix, by: number): HTMLCanvasElement => scaled(drawn(pix), by)

function pictureOf(name: string, make: Make): HTMLCanvasElement {
  const known = kept.get(name)
  if (known) return known
  const picture = older.get(name) ?? scaled(drawn(make()), stage.zoom / DOTS)
  if (kept.size >= MOST) {
    older = kept
    kept = new Map()
  }
  kept.set(name, picture)

  return picture
}

// A picture of the size of the whole canvas that stays as it is until its key changes. draw must fill all of it.
export function newLayer() {
  const canvas = canvasOf(1, 1)
  const on = canvas.getContext('2d')!
  let drawn = ''

  return (ctx: Ctx, key: string, draw: (on: Ctx) => void) => {
    const { width, height } = ctx.canvas
    const whole = `${width}x${height} ${key}`
    if (whole !== drawn) {
      if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height })
      on.imageSmoothingEnabled = false
      draw(on)
      drawn = whole
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(canvas, 0, 0)
  }
}

let aside = 0
// Draws something a bit to the side of its place.
export function nudged(by: number, draw: () => void) {
  aside = by
  draw()
  aside = 0
}
const across = (x: number) => stage.left + Math.round((x + aside) * stage.zoom)
const down = (y: number) => stage.top + Math.round(y * stage.zoom)

function inDevicePixels(ctx: Ctx, draw: () => void) {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  draw()
  ctx.setTransform(stage.zoom, 0, 0, stage.zoom, stage.left, stage.top)
}

// x, y: the upper left corner, in units of the office.
export function stamp(ctx: Ctx, name: string, make: Make, x: number, y: number, isFlipped = false) {
  const picture = pictureOf(name, make)
  inDevicePixels(ctx, () => {
    if (isFlipped) {
      ctx.setTransform(-1, 0, 0, 1, across(x) + picture.width, down(y))
      ctx.drawImage(picture, 0, 0)
    } else ctx.drawImage(picture, across(x), down(y))
  })
}

// Fills an area with a picture that repeats; its corner stands at 0, y0 of the office.
export function tile(ctx: Ctx, name: string, make: Make, y0: number, from: number, to: number, top: number, bottom: number) {
  const picture = pictureOf(name, make)
  const { width, height } = picture
  const [left, right, start, end] = [across(from), across(to), down(top), down(bottom)]
  const [originX, originY] = [across(0), down(y0)]
  inDevicePixels(ctx, () => {
    for (let y = originY + Math.floor((start - originY) / height) * height; y < end; y += height) {
      for (let x = originX + Math.floor((left - originX) / width) * width; x < right; x += width) ctx.drawImage(picture, x, y)
    }
  })
}

// A long picture cut to a width: its last `post` dots always end it.
export function stretch(ctx: Ctx, name: string, make: Make, post: number, x: number, y: number, w: number) {
  const picture = pictureOf(name, make)
  const cap = Math.ceil((post * stage.zoom) / DOTS)
  const [left, right] = [across(x), across(x + w)]
  if (right - left <= cap * 2) return
  inDevicePixels(ctx, () => {
    ctx.drawImage(picture, 0, 0, right - left - cap, picture.height, left, down(y), right - left - cap, picture.height)
    ctx.drawImage(picture, picture.width - cap, 0, cap, picture.height, right - cap, down(y), cap, picture.height)
  })
}
