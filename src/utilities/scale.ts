import { roles, type Design, type Role } from '../types/config'
export const round = (n: number) => Number(n.toFixed(4))
export function sizes(d: Design, role: Role, viewport = d.scale.vwMax) {
  const l = d.levels[role],
    s = d.scale
  const step = 7 - roles.indexOf(role)
  const value = l.size || s.base * s.ratio ** step
  const max = Math.min(s.max, Math.max(s.min, value))
  const min = Math.max(s.min, max * 0.68)
  const slope = (max - min) / (s.vwMax - s.vwMin)
  const intercept = min - slope * s.vwMin
  const fluid = role.startsWith('Heading') || role === 'Display'
  const css = l.size
    ? round(l.size) + l.unit
    : fluid && s.fluid && min !== max
      ? `clamp(${round(min / 16)}rem, ${round(intercept / 16)}rem + ${round(slope * 100)}vw, ${round(max / 16)}rem)`
      : round(value / 16) + 'rem'
  const calculated = fluid && s.fluid ? Math.min(max, Math.max(min, intercept + slope * viewport)) : value
  return {
    css,
    px: round(l.size ? l.size * { px: 1, rem: 16, em: 16, ch: 8, '%': 0.16 }[l.unit] : calculated),
    min: round(min),
    max: round(max),
  }
}
export function contrast(a: string, b: string) {
  const lum = (hex: string) =>
    [0.2126, 0.7152, 0.0722].reduce((sum, v, i) => {
      const n = parseInt(hex.slice(i * 2 + 1, i * 2 + 3), 16) / 255
      return sum + v * (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
    }, 0)
  const x = lum(a) + 0.05,
    y = lum(b) + 0.05
  return Math.max(x, y) / Math.min(x, y)
}
export const label = (n: number) => (n >= 7 ? 'AAA' : n >= 4.5 ? 'AA' : 'Fail')
export const large = (n: number) => (n >= 4.5 ? 'AAA' : n >= 3 ? 'AA' : 'Fail')
