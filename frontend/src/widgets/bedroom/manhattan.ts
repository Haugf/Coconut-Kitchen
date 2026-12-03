import type { CSSProperties } from 'react'

/*
  The Manhattan advent calendar, built as flat felt panels in CSS 3D.
  Each piece is one absolutely placed div with a transform. The 24
  drawers are windows on the four front towers; the train on the el and
  two cabs are "movers" that slide across on their own.

  Coordinates: x right, y down (ground at 0, buildings go negative), z
  toward the viewer. Everything is in px before the scene's scale.
*/

export interface Piece {
  cls: string
  style: CSSProperties
}

export interface Mover {
  anim: string
  pieces: Piece[]
}

export interface Slot {
  x: number
  y: number
  z: number
}

export interface Scene {
  pieces: Piece[]
  movers: Mover[]
  slots: Slot[]
}

// The order the numbers sit in, across the towers left to right, top to
// bottom. Mixed up like a real advent calendar.
export const ORDER = [7, 15, 1, 22, 10, 4, 18, 12, 24, 3, 9, 20, 14, 2, 17, 6, 11, 23, 5, 19, 8, 13, 21, 16]

const px = (v: number) => `${v}px`
const cls = (names: string) =>
  ['pc', ...names.split(' ').filter(Boolean)].map((n) => `bd-${n}`).join(' ')

function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16)
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))))
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')
}

export function buildManhattan(): Scene {
  const pieces: Piece[] = []
  const movers: Mover[] = []
  const slots: Slot[] = []
  let target = pieces

  const F = (names: string, style: CSSProperties) => target.push({ cls: cls(names), style })
  const mover = (anim: string, fn: () => void) => {
    const arr: Piece[] = []
    target = arr
    fn()
    target = pieces
    movers.push({ anim, pieces: arr })
  }

  /** A box standing on y0: front, back, two sides and a top (cotton snow unless roof is given). */
  const box = (x: number, y0: number, z: number, w: number, h: number, d: number, c: string, o: { stitch?: boolean; roof?: string } = {}) => {
    const top = y0 - h
    F('felt' + (o.stitch ? ' stitch' : ''), { left: px(-w / 2), top: px(top), width: px(w), height: px(h), backgroundColor: c, transform: `translate3d(${x}px,0,${z + d / 2}px)` })
    F('felt', { left: px(-w / 2), top: px(top), width: px(w), height: px(h), backgroundColor: shade(c, 0.7), transform: `translate3d(${x}px,0,${z - d / 2}px) rotateY(180deg)` })
    for (const s of [-1, 1]) {
      F('felt', { left: px(-d / 2), top: px(top), width: px(d), height: px(h), backgroundColor: shade(c, 0.82), transform: `translate3d(${x + (s * w) / 2}px,0,${z}px) rotateY(90deg)` })
    }
    const lid: CSSProperties = { left: px(-w / 2), top: px(-d / 2), width: px(w), height: px(d), transform: `translate3d(${x}px,${top}px,${z}px) rotateX(90deg)` }
    if (o.roof) F('felt', { ...lid, backgroundColor: o.roof })
    else F('cotton', lid)
  }
  /** A flat panel centred on (x, y, z), facing the viewer unless rot turns it. */
  const flat = (names: string, x: number, y: number, z: number, w: number, h: number, st: CSSProperties, rot = '') =>
    F(names, { left: px(-w / 2), top: px(-h / 2), width: px(w), height: px(h), transform: `translate3d(${x}px,${y}px,${z}px)${rot}`, ...st })
  /** n panels crossed around a vertical axis: trees, spires, water tanks. */
  const cross = (names: string, x: number, y0: number, z: number, w: number, h: number, st: CSSProperties, n = 2) => {
    for (let i = 0; i < n; i++) F(names, { left: px(-w / 2), top: px(y0 - h), width: px(w), height: px(h), transform: `translate3d(${x}px,0,${z}px) rotateY(${(i * 180) / n}deg)`, ...st })
  }
  const STAR = 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)'
  const tree = (x: number, z: number, s: number) => {
    cross('felt ftree', x, 0, z, 92 * s, 150 * s, { backgroundColor: '#2E7A4A' })
    flat('', x, -158 * s, z, 18 * s, 18 * s, { background: '#FFD36E', clipPath: STAR })
  }
  const lamp = (x: number, z: number) => {
    cross('', x, 0, z, 6, 120, { background: '#24242C' })
    flat('', x, -126, z, 20, 20, { borderRadius: '50%', background: '#FFE29A', boxShadow: '0 0 24px 10px rgba(255,211,110,.45)' })
  }
  const win = (x: number, y: number, z: number) => slots.push({ x, y, z })
  const wp = (x: number, y: number, z: number, w: number, h: number) => flat('winpat', x, y, z, w, h, {})
  const sides = (x: number, w: number, h: number, d: number, z: number) => {
    for (const s of [-1, 1]) F('winpat', { left: px(-d / 2 + 8), top: px(-h + 14), width: px(d - 16), height: px(h - 34), transform: `translate3d(${x + s * (w / 2 + 0.6)}px,0,${z}px) rotateY(90deg)` })
  }
  const lobby = (x: number, w: number, zf: number) =>
    flat('', x, -15, zf + 0.8, w - 18, 26, { background: 'repeating-linear-gradient(90deg,#3A2A1A 0 3px,transparent 3px 16px),linear-gradient(#FFE6A6,#E3A64C)', borderRadius: '3px 3px 0 0' })
  const ledge = (x: number, y: number, z: number, w: number, d: number, c: string) => box(x, y, z, w + 10, 7, d + 10, c, { roof: shade(c, 1.1) })
  const wtower = (x: number, y: number, z: number, s = 1) => {
    cross('', x, y, z, 40 * s, 18 * s, { background: 'repeating-linear-gradient(90deg,#3A2418 0 4px,transparent 4px 16px)' })
    cross('felt', x, y - 18 * s, z, 46 * s, 46 * s, { backgroundColor: '#8A5A2E', backgroundImage: 'linear-gradient(transparent 30%,#3A2418 30% 36%,transparent 36% 68%,#3A2418 68% 74%,transparent 74%)' }, 3)
    cross('tri', x, y - 64 * s, z, 52 * s, 28 * s, { background: '#5A3A22' }, 3)
  }

  // The street.
  flat('felt', 0, -1, 255, 900, 110, { backgroundColor: '#3A3A46' }, ' rotateX(90deg)')

  // Far skyline, flat and dim.
  for (const [x, w, h] of [[-480, 80, 200], [-400, 70, 290], [-325, 90, 230], [-245, 70, 340], [-165, 80, 260], [-85, 90, 380], [5, 70, 310], [85, 80, 410], [165, 90, 290], [245, 70, 350], [325, 90, 250], [405, 80, 310], [480, 70, 210]]) {
    flat('felt', x, -h / 2, -430, w, h, { backgroundColor: '#1D2645' })
    flat('winpat', x, -h / 2 - 6, -429, w - 16, h - 30, { opacity: 0.45 })
  }

  // Back row, with rooftop character.
  const back: [number, number, number, string][] = [[-445, 92, 290, 'wt'], [-335, 100, 410, 'step'], [-225, 82, 340, ''], [-120, 96, 480, 'ant'], [100, 100, 390, 'step'], [205, 92, 510, 'slant'], [315, 100, 340, 'wt'], [425, 90, 280, 'ant']]
  back.forEach(([x, w, h, top], i) => {
    const c = ['#2E3A5C', '#35416A', '#2A3456'][i % 3]
    box(x, 0, -235, w, h, 90, c)
    wp(x, -h / 2 - 4, -189, w - 20, h - 40)
    sides(x, w, h, 90, -235)
    ledge(x, -h, -235, w, 90, '#46527A')
    if (top === 'step') box(x, -h - 7, -235, w * 0.66, 56, 60, shade(c, 1.15))
    if (top === 'ant') cross('', x, -h - 7, -235, 4, 70, { background: '#C9CED8' })
    if (top === 'wt') wtower(x + 18, -h - 7, -250, 0.8)
    if (top === 'slant') F('felt', { left: px(-w / 2), top: px(-h - 71), width: px(w), height: '64px', backgroundColor: '#C9CED8', clipPath: 'polygon(0 100%,100% 0,100% 100%)', transform: `translate3d(${x}px,0,-189px)` })
  })

  // Red-brick walk-up: cornice, fire escape, water tower. Drawers 1-4.
  box(-340, 0, 0, 110, 250, 100, '#9A4E3C', { stitch: true })
  wp(-340, -128, 50.6, 90, 200)
  sides(-340, 110, 250, 100, 0)
  box(-340, -250, 4, 124, 14, 112, '#4A3226', { roof: '#5A4234' })
  for (const y of [-219, -161, -103]) {
    flat('', -340, y, 62, 96, 4, { background: '#1E1E24' })
    flat('', -340, y - 9, 62, 96, 14, { background: 'repeating-linear-gradient(90deg,#1E1E24 0 2px,transparent 2px 10px)' })
  }
  lobby(-340, 110, 50)
  for (const y of [-190, -132]) for (const dx of [-24, 24]) win(-340 + dx, y, 50)
  wtower(-318, -264, -20)

  // Chrysler: white brick, a dark band, sunburst arches and the needle.
  box(-185, 0, 0, 120, 360, 110, '#DAD3C4', { stitch: true })
  wp(-185, -190, 55.6, 100, 300)
  sides(-185, 120, 360, 110, 0)
  flat('', -185, -344, 55.8, 120, 10, { background: '#4E5664' })
  ledge(-185, -360, 0, 120, 110, '#B9B2A4')
  box(-185, -367, 0, 92, 28, 84, '#E2DCCF')
  for (const [w, y0] of [[104, -395], [78, -438], [52, -476]]) {
    cross('arch', -185, y0, 0, w, 56, { background: 'repeating-conic-gradient(from 180deg at 50% 100%,#F2F4F8 0 6deg,#8E97A6 6deg 12deg)' })
  }
  cross('tri', -185, -520, 0, 12, 104, { background: '#F2F4F8' })
  lobby(-185, 120, 55)
  for (const y of [-312, -254, -196]) for (const dx of [-24, 24]) win(-185 + dx, y, 55)

  // Empire State: limestone piers, stepped setbacks, the mast and its red light.
  box(0, 0, 0, 150, 360, 130, '#CDB98F', { stitch: true })
  flat('', 0, -186, 65.6, 150, 330, { background: 'repeating-linear-gradient(90deg,rgba(255,255,255,.2) 0 5px,transparent 5px 20px)' })
  wp(0, -186, 65.4, 130, 300)
  sides(0, 150, 360, 130, 0)
  ledge(0, -360, 0, 150, 130, '#B8A47A')
  box(0, -367, 0, 120, 70, 108, '#D3BF95')
  wp(0, -402, 54.6, 100, 50)
  ledge(0, -437, 0, 120, 108, '#BFAB82')
  box(0, -444, 0, 88, 62, 80, '#DAC69D')
  wp(0, -475, 40.6, 70, 42)
  box(0, -506, 0, 58, 36, 54, '#E1CFA8')
  box(0, -542, 0, 32, 30, 32, '#E7D8B6')
  cross('', 0, -572, 0, 6, 84, { background: '#E6E9EF' })
  flat('glow', 0, -660, 0, 10, 10, { borderRadius: '50%', background: '#FF6B5A', boxShadow: '0 0 12px 4px rgba(255,107,90,.7)' })
  lobby(0, 150, 65)
  for (const y of [-324, -266, -208, -150]) for (const dx of [-26, 26]) win(dx, y, 65)

  // One World Trade: faceted blue glass, tapering, the long spire.
  box(185, 0, 0, 120, 340, 110, '#5F8EA8', { stitch: true })
  flat('', 185, -170, 55.6, 120, 340, { background: 'linear-gradient(135deg,rgba(255,255,255,.22),transparent 45%,rgba(0,0,0,.15))' })
  wp(185, -180, 55.4, 100, 290)
  sides(185, 120, 340, 110, 0)
  box(185, -340, 0, 94, 110, 88, '#6E9DB6')
  wp(185, -395, 44.6, 76, 90)
  box(185, -450, 0, 64, 72, 60, '#7DACC4')
  box(185, -522, 0, 40, 10, 40, '#C9D6E2', { roof: '#C9D6E2' })
  cross('', 185, -532, 0, 4, 130, { background: '#E6E9EF' })
  lobby(185, 120, 55)
  for (const y of [-300, -242, -184]) for (const dx of [-24, 24]) win(185 + dx, y, 55)

  // Flatiron, tucked back on the right, its point toward you.
  const fx = 360, fz = 30, fl = 125, fh = 210
  for (const [a, c] of [[115, '#D8C7A8'], [65, '#C4B190']] as const) {
    const face = { left: '0px', top: px(-fh), width: px(fl), height: px(fh), transformOrigin: 'left', transform: `translate3d(${fx}px,0,${fz}px) rotateY(${a}deg)` }
    F('felt', { ...face, backgroundColor: c })
    F('winpat', { ...face, top: px(-fh + 22), height: px(fh - 50), transform: `${face.transform} translateZ(1px)` })
    F('', { ...face, height: '14px', background: '#A8977A', transform: `${face.transform} translateZ(1.5px)` })
  }
  const bw = 2 * fl * Math.sin((25 * Math.PI) / 180)
  const bz = fz - fl * Math.cos((25 * Math.PI) / 180)
  flat('felt', fx, -fh / 2, bz, bw, fh, { backgroundColor: '#A8977A' }, ' rotateY(180deg)')
  F('cotton', { left: px(-bw / 2), top: '0px', width: px(bw), height: px(fz - bz), clipPath: 'polygon(0 0,100% 0,50% 100%)', transform: `translate3d(${fx}px,${-fh}px,${bz}px) rotateX(90deg)` })

  // The el, its pillars, and the train that runs on it.
  box(0, -24, 190, 1300, 10, 34, '#3B4A3A', { roof: '#4A5A48' })
  flat('', 0, -30, 207.5, 1300, 6, { background: 'repeating-linear-gradient(90deg,#2A3529 0 3px,transparent 3px 24px)' })
  for (const x of [-500, -250, 0, 250, 500]) cross('', x, 0, 190, 10, 24, { background: '#3B4A3A' })
  mover('bd-ride 16s linear infinite', () => {
    for (const x of [-132, 0, 132]) {
      box(x, -34, 190, 124, 34, 26, '#AEB6C2', { roof: '#C3CAD4' })
      flat('', x, -54, 203.6, 106, 12, { background: 'repeating-linear-gradient(90deg,#FFE29A 0 14px,#5A6270 14px 20px)' })
      flat('', x, -40, 203.6, 106, 4, { background: '#7A3FA0' })
    }
    flat('glow', 199, -48, 191, 8, 8, { borderRadius: '50%', background: '#FFF1C1', boxShadow: '0 0 14px 6px rgba(255,241,193,.6)' }, ' rotateY(90deg)')
  })
  const cab = () => {
    box(0, 0, 255, 74, 22, 36, '#F2C230', { roof: '#F2C230' })
    box(4, -22, 255, 42, 16, 32, '#F2C230', { roof: '#E0B020' })
    flat('', 4, -46, 255, 18, 8, { background: '#FFF1C1', borderRadius: '3px' })
    flat('', 0, -10, 273.6, 74, 5, { background: 'repeating-linear-gradient(90deg,#1E1E24 0 6px,#F7F4EE 6px 12px)' })
  }
  mover('bd-rideBack 11s linear infinite', cab)
  mover('bd-rideBack 11s linear -5.5s infinite', cab)

  tree(-450, 120, 0.75)
  tree(455, 130, 0.75)
  lamp(-265, 225)
  lamp(270, 225)

  return { pieces, movers, slots }
}

/**
 * Which advent day it is: 1 to 24 in December, 25 once Christmas comes
 * (every window open, none new), 0 the rest of the year (all asleep).
 */
export function adventDay(now: Date): number {
  if (now.getMonth() !== 11) return 0
  return Math.min(now.getDate(), 25)
}
