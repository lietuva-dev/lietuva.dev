// The hero's map as tiles: Lithuania on a square grid, with nine larger tiles for the kinds of systems AI can use.
import { LT, SPIT } from '#data/lithuania.ts'
import { ICONS, type IconName } from '#scripts/map/icons.ts'

export type RGB = readonly [number, number, number]
export interface Tile {
  x: number
  y: number
  size: number
  color: RGB
  /** Seconds before it opens: the wave runs out from Vilnius. */
  delay: number
  /** How strong a plain tile's colour is once open; they differ a little, like a mosaic. */
  tone: number
  /** 0 at rest to 1 raised, eased from frame to frame. */
  lift: number
  icon: Path2D | null
}
export interface TileMap {
  width: number
  height: number
  /** One grid step, in CSS pixels. */
  step: number
  tiles: Tile[]
  /** The icon tiles, in the order the AI visits them. */
  stops: Tile[]
}

const FLAG: RGB[] = [
  [233, 168, 0],
  [15, 122, 70],
  [200, 46, 62],
]
const LON = { from: 20.9, span: 6 }
const LAT = { to: 56.46, span: 2.6 }
const K = Math.cos((55.2 * Math.PI) / 180)
const COLUMNS = 25
const VILNIUS: [number, number] = [25.28, 54.69]

/** The icon tiles, placed for an even spread rather than where anything is, in the order the AI visits them. */
const SYSTEMS: [IconName, number, number][] = [
  ['building', 25.1, 54.75],
  ['euro', 23.75, 54.75],
  ['law', 23.6, 55.4],
  ['cart', 22.35, 55.35],
  ['ticket', 21.75, 55.95],
  ['home', 22.95, 55.95],
  ['tree', 24.35, 55.95],
  ['person', 24.9, 55.45],
  ['car', 25.95, 55.5],
]

function outline(at: (p: [number, number]) => [number, number]): Path2D {
  const path = new Path2D()
  for (const poly of [LT, SPIT]) {
    for (const [i, p] of poly.entries()) {
      if (i) path.lineTo(...at(p))
      else path.moveTo(...at(p))
    }
    path.closePath()
  }
  return path
}

export function buildMap(ctx: CanvasRenderingContext2D, width: number, height: number): TileMap {
  const scale = Math.min((width * 0.98) / (LON.span * K), (height * 0.94) / LAT.span)
  const left = (width - LON.span * K * scale) / 2
  const top = (height - LAT.span * scale) / 2
  const at = ([lon, lat]: [number, number]): [number, number] => [
    left + (lon - LON.from) * K * scale,
    top + (LAT.to - lat) * scale,
  ]
  const step = (LON.span * K * scale) / COLUMNS
  const [vx, vy] = at(VILNIUS)
  const tile = (x: number, y: number, icon: Path2D | null): Tile => ({
    x,
    y,
    size: icon ? step * 2 : step,
    color: FLAG[Math.max(0, Math.min(2, Math.floor(((y - top) / (LAT.span * scale)) * 3)))],
    delay: (Math.hypot(x - vx, y - vy) / width) * 2.1 + Math.random() * 0.25 + (icon ? 0.25 : 0),
    tone: 0.22 + Math.floor(Math.random() * 5) * 0.055,
    lift: 0,
    icon,
  })

  const taken = new Set<string>()
  const stops = SYSTEMS.map(([name, lon, lat]) => {
    const [x, y] = at([lon, lat])
    const i = Math.floor((x - left) / step)
    const j = Math.floor((y - top) / step)
    for (const cell of [`${i},${j}`, `${i + 1},${j}`, `${i},${j + 1}`, `${i + 1},${j + 1}`]) taken.add(cell)
    return tile(left + (i + 1) * step, top + (j + 1) * step, new Path2D(ICONS[name]))
  })

  // isPointInPath takes canvas pixels, and the outline is in CSS ones.
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  const land = outline(at)
  const tiles = [...stops]
  for (let j = 0; j * step < LAT.span * scale; j++) {
    for (let i = 0; i < COLUMNS; i++) {
      const x = left + (i + 0.5) * step
      const y = top + (j + 0.5) * step
      if (!taken.has(`${i},${j}`) && ctx.isPointInPath(land, x, y)) tiles.push(tile(x, y, null))
    }
  }
  return { width, height, step, tiles, stops }
}
