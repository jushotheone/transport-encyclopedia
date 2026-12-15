// The company (manufacturer) database: the Manufacturers tab, plus every company already named on a vehicle.
// Pure functions, shared by the server and the Creator Hub.
import { slugify } from '@/lib/utils'

const text = (v) => (v ?? '').toString().replace(/\s+/g, ' ').trim()

// "Airbus", " airbus " and "AIRBUS" are the same company.
export const makerKey = (name) => text(name).toLowerCase()

export function parseMaker(raw) {
  const cell = (i) => text(raw[i])
  const name = cell(0)
  if (!name) return null
  return {
    name,
    slug: cell(1) || slugify(name),
    systems: cell(2).toLowerCase().split(/[,|/]+/).map((s) => s.trim()).filter(Boolean),
    image: cell(3),
    description: cell(4),
    funFact: cell(5),
  }
}

// One list of every company: rows from the tab first (they have the details), then any company only named on a vehicle.
export function mergeMakers(tabRows, vehicles) {
  const map = new Map()
  for (const m of tabRows) {
    if (!m) continue
    const k = makerKey(m.name)
    if (!map.has(k)) map.set(k, { ...m, systems: [...m.systems], vehicles: [], inSheet: true })
  }
  for (const v of vehicles) {
    for (const name of v.manufacturers || []) {
      const k = makerKey(name)
      if (!k) continue
      if (!map.has(k)) map.set(k, { name: text(name), slug: slugify(name), systems: [], image: '', description: '', funFact: '', vehicles: [], inSheet: false })
      const m = map.get(k)
      if (!m.vehicles.some((x) => x.slug === v.slug)) m.vehicles.push({ slug: v.slug, name: v.name })
      if (v.system && !m.systems.includes(v.system)) m.systems.push(v.system)
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
}

// Companies Zion typed on a vehicle that the database does not have yet (first spelling wins).
export function newMakers(names, knownKeys) {
  const seen = new Set(knownKeys)
  const out = []
  for (const n of names) {
    const k = makerKey(n)
    if (k && !seen.has(k)) {
      seen.add(k)
      out.push(text(n))
    }
  }
  return out
}
