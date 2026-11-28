// Drawing one frame: the dots and towers, the links to the AI node, click bursts, and the node itself.
import { bez, CITIES, type City, type Dot, NODE, project, type Vec3, type View } from '#scripts/map/geometry.ts'

const LINK = '15,107,63'

export interface Burst {
  u: number
  v: number
  t: number
}
export interface Scene {
  ctx: CanvasRenderingContext2D
  view: View
  dots: Dot[]
  bursts: Burst[]
  arcs: { k: City; t: number }[]
  /** Seconds since the map started, and scroll progress from 0 (top) to 1. */
  t: number
  scroll: number
  still: boolean
  mouse: { x: number; y: number }
}

interface Row {
  z: number
  d: Dot
  x: number
  y: number
  f: number
  h: number
  glow: number
}

/** The cursor pushes dots away; a spring pulls them home. */
function settle(d: Dot, at: { x: number; y: number }, mouse: Scene['mouse']) {
  const dx = at.x + d.ox - mouse.x
  const dy = at.y + d.oy - mouse.y
  const dd = dx * dx + dy * dy
  if (dd < 12000) {
    const k = ((12000 - dd) / 12000) * 2.6
    const n = Math.sqrt(dd + 1)
    d.vx += (dx / n) * k
    d.vy += (dy / n) * k
  }
  d.vx = (d.vx - d.ox * 0.03) * 0.85
  d.vy = (d.vy - d.oy * 0.03) * 0.85
  d.ox += d.vx
  d.oy += d.vy
}

/** How lit a dot is by the Vilnius pulse and by click waves. */
function glowAt(scene: Scene, d: Dot): { pulse: number; wave: number } {
  const { t, still, bursts } = scene
  const ring = (((t - 3.2) % 4.5) / 4.5) * 2.6
  const vil = CITIES[0]
  const pulse = still || t < 3.2 ? 0 : Math.max(0, 1 - Math.abs(Math.hypot(d.u - vil.u, d.v - vil.v) - ring) / 0.07)
  let wave = 0
  for (const b of bursts) {
    const e = t - b.t
    if (e >= 1.6) continue
    wave += Math.max(0, 1 - Math.abs(Math.hypot(d.u - b.u, d.v - b.v) - e * 0.9) / 0.06) * (1 - e / 1.6)
  }
  return { pulse, wave }
}

function rows(scene: Scene): Row[] {
  const rise = scene.still ? 1 : Math.min(1, Math.max(0, (scene.t - 1.6) / 1.6))
  const eased = 1 - (1 - rise) ** 3
  const out: Row[] = []
  for (const d of scene.dots) {
    const [x, y, z, f] = project(scene.view, [d.u, 0, d.v])
    settle(d, { x, y }, scene.mouse)
    const { pulse, wave } = glowAt(scene, d)
    const h = d.h * eased * (1 - scene.scroll) + pulse * 0.05 + wave * 0.16
    out.push({ z, d, x: x + d.ox, y: y + d.oy, f, h, glow: Math.max(pulse, wave) })
  }
  return out.sort((a, b) => b.z - a.z)
}

function drawRow(scene: Scene, r: Row) {
  const { ctx } = scene
  const [red, green, blue] = r.d.c
  const a = 0.45 + (1 - r.z) * 0.25 + r.glow * 0.4
  const size = 1.9 * r.f
  if (r.h <= 0.012) {
    ctx.fillStyle = r.glow > 0.4 ? `rgba(${LINK},${0.4 + r.glow * 0.6})` : `rgba(${red},${green},${blue},${a})`
    ctx.fillRect(r.x - size / 2, r.y - size / 2, size, size)
    return
  }
  const top = project(scene.view, [r.d.u, r.h, r.d.v])[1] + r.d.oy
  const grad = ctx.createLinearGradient(0, r.y, 0, top)
  grad.addColorStop(0, `rgba(${red},${green},${blue},${a * 0.25})`)
  grad.addColorStop(1, `rgba(${red},${green},${blue},${Math.min(1, a + 0.3)})`)
  ctx.strokeStyle = grad
  ctx.lineWidth = size
  ctx.beginPath()
  ctx.moveTo(r.x, r.y)
  ctx.lineTo(r.x, top)
  ctx.stroke()
  ctx.fillStyle = `rgba(${(red * 0.7) | 0},${(green * 0.7) | 0},${(blue * 0.7) | 0},${0.7 + r.glow * 0.3})`
  ctx.fillRect(r.x - size / 2, top - size / 2, size, size)
}

function curve(scene: Scene, from: { base: Vec3; ctl: Vec3 }, upTo: number) {
  const { ctx } = scene
  ctx.beginPath()
  for (let i = 0; i <= 40; i++) {
    const [x, y] = project(scene.view, bez(from.base, from.ctl, (i / 40) * upTo))
    if (i) ctx.lineTo(x, y)
    else ctx.moveTo(x, y)
  }
  ctx.stroke()
}

function drawLinks(scene: Scene, show: number) {
  const { ctx } = scene
  for (const a of scene.arcs) {
    const k = a.k
    const path = {
      base: [k.u, k.w * 0.42 * (1 - scene.scroll), k.v] as Vec3,
      ctl: [k.u * 0.45 + NODE[0] * 0.55, 1.15, k.v * 0.45 + NODE[2] * 0.55] as Vec3,
    }
    ctx.strokeStyle = `rgba(${LINK},${0.22 * show})`
    ctx.lineWidth = 1
    curve(scene, path, show)
    if (show < 1 || scene.still) continue
    for (let n = 0; n < 3; n++) {
      const tt = (a.t + scene.t * 0.22 * (0.6 + k.w * 0.6) + n / 3) % 1
      const [x, y] = project(scene.view, bez(path.base, path.ctl, tt))
      ctx.fillStyle = `rgba(${LINK},${Math.sin(tt * Math.PI) * 0.95})`
      ctx.beginPath()
      ctx.arc(x, y, 1.6 + k.w, 0, 7)
      ctx.fill()
    }
  }
}

function drawBursts(scene: Scene, node: [number, number]) {
  const { ctx } = scene
  for (const b of scene.bursts) {
    const e = scene.t - b.t
    if (e > 2.4) continue
    const path = {
      base: [b.u, 0, b.v] as Vec3,
      ctl: [b.u * 0.4 + NODE[0] * 0.6, 1.2, b.v * 0.4 + NODE[2] * 0.6] as Vec3,
    }
    const k = Math.min(1, e / 0.7)
    ctx.strokeStyle = `rgba(${LINK},${0.8 * (1 - e / 2.4)})`
    ctx.lineWidth = 1.6
    curve(scene, path, k)
    const [hx, hy] = project(scene.view, bez(path.base, path.ctl, k))
    ctx.fillStyle = `rgb(${LINK})`
    ctx.beginPath()
    ctx.arc(hx, hy, 3.2, 0, 7)
    ctx.fill()
    if (e > 0.7 && e < 1.3) {
      const rr = (e - 0.7) * 160
      ctx.strokeStyle = `rgba(${LINK},${1 - (e - 0.7) / 0.6})`
      ctx.beginPath()
      ctx.ellipse(node[0], node[1], rr, rr * 0.32, 0, 0, 7)
      ctx.stroke()
    }
  }
}

function drawNode(scene: Scene, node: [number, number], show: number) {
  const { ctx, t } = scene
  const [nx, ny] = node
  const halo = ctx.createRadialGradient(nx, ny, 0, nx, ny, 90)
  halo.addColorStop(0, `rgba(${LINK},${0.2 * show})`)
  halo.addColorStop(1, `rgba(${LINK},0)`)
  ctx.fillStyle = halo
  ctx.fillRect(nx - 90, ny - 90, 180, 180)
  ctx.lineWidth = 1.2
  for (const [rr, speed, alpha] of [
    [34, 0.5, 0.5],
    [52, -0.32, 0.28],
  ] as const) {
    const tilt = t * speed * 0.2
    const an = t * speed * 2
    ctx.strokeStyle = `rgba(${LINK},${alpha * show})`
    ctx.beginPath()
    ctx.ellipse(nx, ny, rr, rr * 0.32, tilt, 0, 7)
    ctx.stroke()
    const ex = Math.cos(an) * rr
    const ey = Math.sin(an) * rr * 0.32
    ctx.fillStyle = `rgba(${LINK},${show})`
    ctx.beginPath()
    ctx.arc(nx + ex * Math.cos(tilt) - ey * Math.sin(tilt), ny + ex * Math.sin(tilt) + ey * Math.cos(tilt), 2, 0, 7)
    ctx.fill()
  }
  ctx.fillStyle = `rgba(${LINK},${show})`
  ctx.beginPath()
  ctx.arc(nx, ny, 7, 0, 7)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(nx, ny, 2.6, 0, 7)
  ctx.fill()
  ctx.font = '600 13px "Inter Variable", Inter, system-ui'
  ctx.textAlign = 'center'
  ctx.fillStyle = `rgba(23,27,34,${0.85 * show})`
  ctx.fillText('AI', nx, ny - 22)
}

export function draw(scene: Scene) {
  scene.ctx.clearRect(0, 0, scene.view.w, scene.view.h)
  for (const r of rows(scene)) drawRow(scene, r)
  const show = scene.still ? 1 : Math.min(1, Math.max(0, (scene.t - 2.6) / 1.2))
  if (show <= 0) return
  const [nx, ny] = project(scene.view, NODE)
  drawLinks(scene, show)
  drawBursts(scene, [nx, ny])
  drawNode(scene, [nx, ny], show)
}
