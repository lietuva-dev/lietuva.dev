// The hero's map: Lithuania as a field of dots in the flag's bands, tilted in 3D. Cities rise as towers,
// each streams up to one AI node above the country, and a pulse rings out from Vilnius every few seconds.
// The cursor scatters the dots; a click sends a wave from that spot and a new link up to the node.
// Scrolling turns the camera top-down and settles the towers. Reduced motion draws one still frame.
import { draw, type Scene } from '#scripts/map/draw.ts'
import { buildDots, CITIES, type Dot, project } from '#scripts/map/geometry.ts'

function nearestDot(scene: Scene, x: number, y: number): Dot | null {
  let best: Dot | null = null
  let bestD = 3600
  for (const d of scene.dots) {
    const [px, py] = project(scene.view, [d.u, 0, d.v])
    const dd = (px - x) ** 2 + (py - y) ** 2
    if (dd < bestD) {
      bestD = dd
      best = d
    }
  }
  return best
}

function resize(scene: Scene, canvas: HTMLCanvasElement) {
  const r = canvas.getBoundingClientRect()
  const dpr = Math.min(2, devicePixelRatio || 1)
  canvas.width = r.width * dpr
  canvas.height = r.height * dpr
  scene.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  Object.assign(scene.view, {
    w: r.width,
    h: r.height,
    s: Math.min(r.width * 0.46, r.height * 0.72),
    cx: r.width * 0.5,
    cy: r.height * 0.56,
  })
  scene.dots = buildDots(scene.view, scene.still)
}

/** Hero copy drifts up slower than the page and fades as the registry slides over it. */
function parallax(hero: HTMLElement | null | undefined) {
  if (!hero) return
  hero.style.transform = `translateY(${scrollY * 0.45}px)`
  hero.style.opacity = String(Math.max(0, 1 - scrollY / (innerHeight * 0.45)))
}

export function startMap(canvas: HTMLCanvasElement, hero?: HTMLElement | null): () => void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const t0 = performance.now()
  const aim = { x: 0, y: 0 }
  const scene: Scene = {
    ctx,
    view: { w: 0, h: 0, s: 0, cx: 0, cy: 0, yaw: 0, pitch: 0 },
    dots: [],
    bursts: [],
    arcs: CITIES.map((k) => ({ k, t: Math.random() })),
    t: 0,
    scroll: 0,
    still: matchMedia('(prefers-reduced-motion: reduce)').matches,
    mouse: { x: -1e4, y: -1e4 },
  }
  let raf = 0
  let visible = true

  const frame = (now: number) => {
    scene.t = (now - t0) / 1000
    scene.scroll = Math.min(1, scrollY / (innerHeight * 0.8))
    canvas.style.opacity = String(1 - scene.scroll * 0.85)
    if (!scene.still) parallax(hero)
    scene.view.yaw += (-0.28 + aim.x * 0.35 - scene.view.yaw) * 0.04
    scene.view.pitch += (aim.y * 0.18 + scene.scroll * 0.5 - scene.view.pitch) * 0.06
    draw(scene)
    if (!scene.still && visible) raf = requestAnimationFrame(frame)
  }
  const redrawStill = () => {
    if (scene.still) raf = requestAnimationFrame(frame)
  }

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    scene.mouse = { x: e.clientX - r.left, y: e.clientY - r.top }
    aim.x = e.clientX / innerWidth - 0.5
    aim.y = e.clientY / innerHeight - 0.5
  }
  const onLeave = () => {
    scene.mouse = { x: -1e4, y: -1e4 }
    aim.x = 0
    aim.y = 0
  }
  const onDown = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    const d = nearestDot(scene, e.clientX - r.left, e.clientY - r.top)
    if (!d) return
    scene.bursts.push({ u: d.u, v: d.v, t: (performance.now() - t0) / 1000 })
    if (scene.bursts.length > 6) scene.bursts.shift()
    redrawStill()
  }
  const onResize = () => {
    resize(scene, canvas)
    redrawStill()
  }
  // Stop drawing while the map is off screen.
  const io = new IntersectionObserver(([entry]) => {
    const was = visible
    visible = entry.isIntersecting
    if (visible && !was && !scene.still) raf = requestAnimationFrame(frame)
  })

  resize(scene, canvas)
  addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('pointerdown', onDown)
  addEventListener('resize', onResize)
  io.observe(canvas)
  raf = requestAnimationFrame(frame)

  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
    canvas.removeEventListener('pointerdown', onDown)
    removeEventListener('resize', onResize)
  }
}
