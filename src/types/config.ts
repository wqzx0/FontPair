import { z } from 'zod'
import { samples } from '../utilities/samples'
z.config({ jitless: true })
export const roles = [
  'Display',
  'Heading 1',
  'Heading 2',
  'Heading 3',
  'Heading 4',
  'Heading 5',
  'Heading 6',
  'Body',
  'Small',
  'Caption',
  'Button',
  'Link',
  'Inline code',
  'Code block',
] as const
export type Role = (typeof roles)[number]
export const groups = ['Heading', 'Body', 'Monospace'] as const
export type Group = (typeof groups)[number]
export const group = (r: Role): Group =>
  roles.indexOf(r) < 7 ? 'Heading' : r === 'Code block' || r === 'Inline code' ? 'Monospace' : 'Body'
export const templates = [
  'SaaS Landing Page',
  'Developer Portfolio',
  'Blog Article',
  'Documentation',
  'Dashboard',
  'E-commerce',
  'Editorial Magazine',
  'Authentication Page',
  'Mobile Application',
  'Pricing Page',
  'Typography Specimen',
  'Terminal & Tools',
] as const
export const units = ['px', 'rem', 'em', 'ch', '%'] as const
export const colors = [
  'Background',
  'Heading',
  'Body',
  'Secondary',
  'Link',
  'Button',
  'Accent',
  'Border',
  'Code background',
  'Code text',
] as const
export type Color = (typeof colors)[number]
export const ratios = {
  'Minor Second': 1.067,
  'Major Second': 1.125,
  'Minor Third': 1.2,
  'Major Third': 1.25,
  'Perfect Fourth': 1.333,
  'Augmented Fourth': 1.414,
  'Perfect Fifth': 1.5,
  'Golden Ratio': 1.618,
}
export const styles = [
  'Minimalist',
  'Professional',
  'Corporate',
  'Editorial',
  'Luxury',
  'Modern',
  'Technology',
  'Developer',
  'Brutalist',
  'Creative',
  'Startup',
  'Portfolio',
  'Academic',
  'E-commerce',
] as const
export const strategies = [
  'Curated',
  'Serif + sans',
  'Sans + serif',
  'Display + neutral',
  'Geometric + humanist',
  'Mono + modern',
  'Single family',
  'High contrast',
  'Minimalist',
  'Editorial',
  'Developer',
  'Random',
] as const
export const categories = [
  'All',
  'sans-serif',
  'serif',
  'monospace',
  'display',
  'handwriting',
  'custom',
] as const
const num = (min: number, max: number) => z.number().min(min).max(max)
const hex = z.string().regex(/^#[a-f0-9]{6}$/i)
const font = z.string().regex(/^[a-z0-9-]{1,80}$/)
const text = z.string().max(4000)
const level = z.object({
  family: font.or(z.literal('')),
  size: num(0, 300),
  unit: z.enum(units),
  weight: num(1, 1000),
  style: z.enum(['normal', 'italic']),
  height: num(0.5, 4),
  spacing: num(-10, 30),
  word: num(-10, 60),
  align: z.enum(['left', 'center', 'right', 'justify']),
  transform: z.enum(['none', 'uppercase', 'lowercase', 'capitalize']),
  decoration: z.enum(['none', 'underline', 'line-through', 'overline']),
  color: hex.or(z.literal('')),
  width: num(0, 2000),
  widthUnit: z.enum(units),
  paragraph: num(0, 100),
  axes: z.record(z.string().regex(/^[a-zA-Z0-9 ]{4}$/), num(-10000, 10000)),
  features: z.record(z.string().regex(/^(liga|calt|tnum|smcp|ss(0[1-9]|1\d|20))$/), z.boolean()),
})
export const config = z
  .object({
    name: z.string().trim().min(1).max(80),
    fonts: z.record(z.enum(groups), font),
    levels: z.record(z.enum(roles), level),
    colors: z.record(z.enum(colors), hex),
    scale: z.object({
      base: num(8, 40),
      ratio: num(1, 2),
      fluid: z.boolean(),
      vwMin: num(240, 1800),
      vwMax: num(241, 3840),
      min: num(8, 120),
      max: num(9, 300),
    }),
    template: z.enum(templates),
    copy: z.record(z.string().regex(/^[a-z0-9-]{1,60}$/), text),
    language: z.string().refine((value) => Object.hasOwn(samples, value)),
  })
  .refine(
    (c) => c.scale.vwMax > c.scale.vwMin && c.scale.max > c.scale.min && Object.keys(c.copy).length <= 300,
  )
export type Design = z.infer<typeof config>
export type Level = z.infer<typeof level>
export const saved = z.object({
  id: z.string().max(80),
  collection: z.string().max(60),
  favorite: z.boolean(),
  design: config,
})
export type Saved = z.infer<typeof saved>
export const uid = () => crypto.randomUUID()
export function validate(data: unknown, ids: string[]) {
  const d = config.parse(data)
  if (
    [...Object.values(d.fonts), ...Object.values(d.levels).map((l) => l.family)].some(
      (id) => id && !ids.includes(id),
    )
  )
    throw Error('This configuration uses an unavailable font. Import the original font first.')
  return d
}
