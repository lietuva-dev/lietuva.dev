// Drawing one frame: closed tiles turn over and open, then the AI goes from system to system.
import type { Tile, TileMap } from '#scripts/map/geometry.ts'

const CLOSED = 'rgba(94,107,133,.17)'
const INK = '#171b22'
/** Seconds: when the first tile opens, how long one takes, when the AI appears, and its time per system. */
const OPEN_AT = 0.5
const OPENING = 0.5
const AI_AT = 3.3
const LEG = 1.75
const MOVE = 0.85

export interface Scene {
  ctx: CanvasRenderingContext2D
  map: TileMap
  /** Seconds since the map started. */
  t: number
  pointer: { x: number; y: number } | null
  /** What the AI is called in the page's language. */
  label: string
}
interface Visit {
  x: number
  y: number
  /** The system it is at, if it is at one, and the seconds since it arrived. */
  at: Tile | null
  since: number
}

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

function visit({ map, t }: Scene): Visit | null {
  if (t < AI_AT) return null
  const legs = (t - AI_AT) / LEG
  const n = Math.floor(legs)
  const from = map.stops[n % map.stops.length]
  const to = map.stops[(n + 1) % map.stops.length]
  const elapsed = (legs - n) * LEG
  const k = ease(clamp(elapsed / MOVE))
  const x = from.x + (to.x - from.x) * k
  const y = from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 26
  if (k > 0.96) return { x, y, at: to, since: Math.max(0, elapsed - MOVE) }
  return { x, y, at: k < 0.04 ? from : null, since: LEG }
}

/** How far a tile should rise: the one visited, a ring that runs out from it, and those under the pointer. */
function lifted(scene: Scene, tile: Tile, ai: Visit | null): number {
  if (ai?.at === tile) return 1
  const { pointer } = scene
  const near = pointer ? clamp(1 - Math.hypot(tile.x - pointer.x, tile.y - pointer.y) / 46) : 0
  if (!ai?.at || tile.icon) return near
  const d = Math.hypot(tile.x - ai.at.x, tile.y - ai.at.y)
  const ring = clamp(1 - Math.abs(d - ai.since * 190) / 24) * clamp(1 - ai.since / 0.7)
  return Math.max(near, ring)
}

function drawTile({ ctx, map, t }: Scene, tile: Tile) {
  const k = clamp((t - OPEN_AT - tile.delay) / OPENING)
  const turn = Math.abs(Math.cos(ease(k) * Math.PI))
  const grow = 1 + tile.lift * 0.12
  const high = (tile.size - Math.max(2.5, map.step * 0.14)) * grow
  const wide = Math.max(0.6, high * turn)
  const open = k >= 0.5
  const alpha = tile.icon ? 1 : tile.tone + tile.lift * 0.5
  ctx.save()
  ctx.translate(tile.x, tile.y)
  ctx.beginPath()
  ctx.roundRect(-wide / 2, -high / 2, wide, high, Math.min(wide / 2, map.step * (tile.icon ? 0.48 : 0.24)))
  ctx.fillStyle = open ? `rgba(${tile.color.join()},${alpha})` : CLOSED
  ctx.fill()
  if (open && tile.icon) {
    const scale = ((map.step * 1.05) / 24) * grow
    ctx.scale(scale * turn, scale)
    ctx.translate(-12, -12)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1.9
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke(tile.icon)
  }
  ctx.restore()
}

function drawAI({ ctx, map, t, label }: Scene, ai: Visit) {
  const r = map.step * 0.74
  const y = ai.y - map.step * 1.9
  ctx.save()
  ctx.globalAlpha = clamp((t - AI_AT) / 0.4)
  ctx.shadowColor = 'rgba(23,27,34,.35)'
  ctx.shadowBlur = 14
  ctx.shadowOffsetY = 5
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(ai.x, y + r * 1.45)
  ctx.lineTo(ai.x - r * 0.5, y + r * 0.8)
  ctx.lineTo(ai.x + r * 0.5, y + r * 0.8)
  ctx.closePath()
  ctx.arc(ai.x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.fillStyle = '#fff'
  ctx.font = `650 ${r * 0.88}px "Inter Variable", Inter, system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, ai.x, y + 0.5)
  ctx.restore()
}

export function draw(scene: Scene) {
  const { ctx, map } = scene
  ctx.clearRect(0, 0, map.width, map.height)
  const ai = visit(scene)
  for (const tile of map.tiles) {
    tile.lift += (lifted(scene, tile, ai) - tile.lift) * 0.2
    drawTile(scene, tile)
  }
  if (ai) drawAI(scene, ai)
}
