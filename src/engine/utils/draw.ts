// Helpers for a controller's draw hook, which paints its sprite on the canvas

export const gameFont = '"Snowstorm", sans-serif'

// How many of the screen's pixels one of the scene's is, as the canvas is set up right now. A canvas
// shadow's offset and blur are in the screen's pixels whatever the transform, so they're scaled by this
export function pixelScale(ctx: CanvasRenderingContext2D) {
  const { a, b } = ctx.getTransform()
  return Math.hypot(a, b)
}

export function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2))
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

// A shadow as CSS would cast it: its offset and blur in the scene's pixels
export function setShadow(ctx: CanvasRenderingContext2D, color: string, blur: number, x = 0, y = 0) {
  const scale = pixelScale(ctx)
  ctx.shadowColor = color
  ctx.shadowBlur = blur * scale
  ctx.shadowOffsetX = x * scale
  ctx.shadowOffsetY = y * scale
}

export function clearShadow(ctx: CanvasRenderingContext2D) {
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 0
}

// An image blurred into a canvas of its own, to draw as often as you like without blurring it again.
// It's `margin` bigger than width × height on every side, for the blur to spread into.
// Safari's canvas has no blur filter, so there it's shrunk and stretched back instead, which is close
// enough for something already soft
export function blurredImage(image: CanvasImageSource, width: number, height: number, blur: number) {
  const margin = blur * 3
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width + margin * 2)
  canvas.height = Math.ceil(height + margin * 2)
  const ctx = canvas.getContext('2d')!
  if ('filter' in ctx) {
    ctx.filter = `blur(${blur}px)`
    ctx.drawImage(image, margin, margin, width, height)
  } else {
    const shrink = Math.max(1, blur / 2)
    const small = document.createElement('canvas')
    small.width = Math.ceil(canvas.width / shrink)
    small.height = Math.ceil(canvas.height / shrink)
    const smallCtx = small.getContext('2d')!
    smallCtx.imageSmoothingQuality = 'high'
    smallCtx.drawImage(image, margin / shrink, margin / shrink, width / shrink, height / shrink)
    const drawn = ctx as CanvasRenderingContext2D
    drawn.imageSmoothingQuality = 'high'
    drawn.drawImage(small, 0, 0, canvas.width, canvas.height)
  }
  return { canvas, margin }
}

// An image's shape filled with one colour, as `filter: brightness(0)` makes a silhouette
const silhouettes = new WeakMap<object, Map<string, HTMLCanvasElement>>()
export function silhouette(image: CanvasImageSource & { width: number, height: number }, color = '#000') {
  let byColor = silhouettes.get(image)
  if (!byColor) silhouettes.set(image, byColor = new Map())
  let canvas = byColor.get(color)
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(image, 0, 0)
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = color
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    byColor.set(color, canvas)
  }
  return canvas
}
