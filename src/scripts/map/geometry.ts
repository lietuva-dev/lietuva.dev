// Where things are: Lithuania's dots, its cities, the AI node, and the camera that projects them to the canvas.
import { LT, SPIT } from '#data/lithuania.ts'

export type RGB = readonly [number, number, number]
export type Vec3 = [number, number, number]
export interface Dot {
  u: number
  v: number
  h: number
  c: RGB
  ox: number
  oy: number
  vx: number
  vy: number
}
export interface City {
  u: number
  v: number
  w: number
}
/** Canvas size and the camera: S is the map's scale, (cx, cy) its centre, yaw and pitch its tilt. */
export interface View {
  w: number
  h: number
  s: number
  cx: number
  cy: number
  yaw: number
  pitch: number
}

const BANDS: RGB[] = [
  [214, 150, 0],
  [22, 140, 80],
  [205, 40, 60],
]
const K = Math.cos((55.2 * Math.PI) / 180)
const LON0 = 20.9
const LON1 = 26.9
const LAT0 = 53.86
const LAT1 = 56.46
const MW = (LON1 - LON0) * K
const MH = LAT1 - LAT0
const nu = (lon: number) => ((lon - LON0) * K - MW / 2) / (MW / 2)
const nv = (lat: number) => (lat - LAT0 - MH / 2) / (MW / 2)

// Vilnius first: the pulse starts there.
export const CITIES: City[] = (
  [
    [25.28, 54.69, 1],
    [23.9, 54.9, 0.8],
    [21.13, 55.71, 0.7],
    [23.32, 55.93, 0.55],
    [24.36, 55.73, 0.5],
    [24.05, 54.4, 0.32],
    [23.35, 54.56, 0.3],
    [25.6, 55.5, 0.28],
    [22.25, 55.25, 0.22],
  ] as const
).map(([lon, lat, w]) => ({ u: nu(lon), v: nv(lat), w }))

export const NODE: Vec3 = [0.05, 0.74, 0.15]

export function bez(a: Vec3, c: Vec3, t: number): Vec3 {
  const m = 1 - t
  return [0, 1, 2].map((i) => m * m * a[i] + 2 * m * t * c[i] + t * t * NODE[i]) as Vec3
}

/** World (u east, y up, v north) to screen: [x, y, depth, perspective]. */
export function project(view: View, p: Vec3): [number, number, number, number] {
  const [u, y, v] = p
  const X = u * Math.cos(view.yaw) - v * Math.sin(view.yaw)
  const Z = u * Math.sin(view.yaw) + v * Math.cos(view.yaw)
  const tilt = 1.02 + view.pitch
  const Y2 = y * Math.cos(tilt) + Z * Math.sin(tilt)
  const Z2 = Z * Math.cos(tilt) - y * Math.sin(tilt)
  const f = 3.2 / (3.2 + Z2)
  return [view.cx + X * view.s * f, view.cy - Y2 * view.s * f, Z2, f]
}

function heightAt(u: number, v: number): number {
  let h = 0
  for (const k of CITIES) h += k.w * Math.exp(-((u - k.u) ** 2 + (v - k.v) ** 2) / 0.0035)
  return Math.min(h, 1.1) * 0.42
}

function rasterize(size: number): Uint8ClampedArray {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return new Uint8ClampedArray()
  ctx.fillStyle = '#fff'
  const toPx = ([lon, lat]: [number, number]) => [((nu(lon) + 1) / 2) * size, (1 - (nv(lat) + 1) / 2) * size]
  for (const poly of [LT, SPIT]) {
    ctx.beginPath()
    poly.forEach((p, i) => {
      const [x, y] = toPx(p)
      if (i) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
    })
    ctx.closePath()
    ctx.fill()
  }
  return ctx.getImageData(0, 0, size, size).data
}

/** One dot per grid cell inside Lithuania. Dots start scattered unless the map should hold still. */
export function buildDots(view: View, still: boolean): Dot[] {
  const G = 420
  const px = rasterize(G)
  const step = view.w > 600 ? 5 : 7
  const vTop = nv(LAT1)
  const vBot = nv(LAT0)
  const dots: Dot[] = []
  for (let j = 0; j < G; j += step) {
    for (let i = 0; i < G; i += step) {
      if (px[(j * G + i) * 4 + 3] < 128) continue
      const u = (i / G) * 2 - 1
      const v = 1 - (j / G) * 2
      const band = Math.min(2, Math.max(0, Math.floor(((vTop - v) / (vTop - vBot)) * 3)))
      const spread = still ? 0 : 1.4
      dots.push({
        u,
        v,
        h: heightAt(u, v),
        c: BANDS[band],
        ox: (Math.random() - 0.5) * view.w * spread,
        oy: (Math.random() - 0.5) * view.h * spread,
        vx: 0,
        vy: 0,
      })
    }
  }
  return dots
}
