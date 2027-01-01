export type Face = {
  url: string
  subset: string
  range?: string
  style: string
  weight: string
  file: string
}
export type Family = {
  id: string
  name: string
  category: string
  license: string
  source: string
  faces: Face[]
  variable: boolean
  local?: boolean
  data?: ArrayBuffer
}
export type Axis = { min: number; max: number; default: number; name: string }
export type Info = { axes: Record<string, Axis>; features: string[]; glyphs: Set<number> }
