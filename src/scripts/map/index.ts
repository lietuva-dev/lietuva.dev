// The hero's map: Lithuania in closed grey tiles that open from Vilnius outwards into the flag's colours, and an AI
// that then goes from one system to the next. Tiles rise under the pointer. Reduced motion draws it open, and still.
import { draw, type Scene } from '#scripts/map/draw.ts'
import { buildMap } from '#scripts/map/geometry.ts'

/** A moment when every tile is open and the AI is at a system. */
const STILL_AT = 5

export function startMap(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const started = performance.now()
  let raf = 0
  let visible = true

  const measure = () => {
    const { width, height } = canvas.getBoundingClientRect()
    const dpr = Math.min(2, devicePixelRatio || 1)
    canvas.width = width * dpr
    canvas.height = height * dpr
    const map = buildMap(ctx, width, height)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    return map
  }
  const scene: Scene = { ctx, map: measure(), t: 0, pointer: null, label: canvas.dataset.map || 'AI' }

  const frame = (now: number) => {
    scene.t = still ? STILL_AT : Math.max(0, now - started) / 1000
    draw(scene)
    if (!still && visible) raf = requestAnimationFrame(frame)
  }
  const restart = () => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(frame)
  }

  canvas.addEventListener('pointermove', (e) => {
    const box = canvas.getBoundingClientRect()
    scene.pointer = { x: e.clientX - box.left, y: e.clientY - box.top }
  })
  canvas.addEventListener('pointerleave', () => {
    scene.pointer = null
  })
  addEventListener('resize', () => {
    scene.map = measure()
    restart()
  })
  // Stop drawing while the map is off screen.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) restart()
  }).observe(canvas)
}
