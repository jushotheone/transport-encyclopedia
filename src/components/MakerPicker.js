'use client'
import { useMemo, useState } from 'react'
import Icon from '@/components/Icon'
import { getDivision } from '@/lib/divisions'
import { makerKey } from '@/lib/makers'
import { play } from '@/lib/sound'

const MAX = 6
const chip = (on) => `rounded-full px-4 py-2 text-base font-extrabold shadow-sm transition ${on ? 'bg-zts-blue text-white' : 'bg-white text-zts-midnight hover:bg-sky-50'}`

// Pick companies from Zion's company list instead of typing them again. New names are remembered when the vehicle is saved.
export default function MakerPicker({ makers, value, onChange, system }) {
  const [q, setQ] = useState('')
  const [all, setAll] = useState(false)
  const chosen = new Set(value.map(makerKey))
  const division = getDivision(system)

  const { here, rest } = useMemo(() => {
    const byUse = [...makers].sort((a, b) => b.vehicles.length - a.vehicles.length || a.name.localeCompare(b.name))
    return { here: byUse.filter((m) => m.systems.includes(system)), rest: byUse.filter((m) => !m.systems.includes(system)) }
  }, [makers, system])

  const query = q.trim()
  const found = query ? makers.filter((m) => m.name.toLowerCase().includes(query.toLowerCase())).slice(0, 30) : null
  const exact = query && makers.some((m) => makerKey(m.name) === makerKey(query))
  const full = value.length >= MAX

  function toggle(name) {
    play('tap')
    const k = makerKey(name)
    if (chosen.has(k)) onChange(value.filter((x) => makerKey(x) !== k))
    else if (!full) onChange([...value, name])
  }
  function addNew() {
    if (!query || full) return
    if (!chosen.has(makerKey(query))) onChange([...value, query])
    play('good')
    setQ('')
  }

  const list = (items) => (
    <div className="flex flex-wrap gap-2">
      {items.map((m) => (
        <button key={m.name} type="button" aria-pressed={chosen.has(makerKey(m.name))} className={chip(chosen.has(makerKey(m.name)))} onClick={() => toggle(m.name)}>
          {chosen.has(makerKey(m.name)) && <Icon name="ok" className="mr-1 h-4 w-4" />}{m.name}
        </button>
      ))}
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white p-3 shadow">
        <p className="text-sm font-extrabold uppercase text-zts-graphite/70">Builders of this vehicle</p>
        {value.length ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {value.map((n) => (
              <button key={n} type="button" onClick={() => toggle(n)} aria-label={`Remove ${n}`} className="rounded-full bg-zts-midnight px-4 py-2 font-extrabold text-white">
                {n}<Icon name="close" className="ml-1.5 h-4 w-4" />
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-1 font-bold text-zts-graphite/60">None yet. Tap a company below.</p>
        )}
        {full && <p className="mt-2 text-sm font-bold text-amber-700">That is the most one vehicle can have ({MAX}).</p>}
      </div>

      <div>
        <label htmlFor="maker-search" className="block text-sm font-extrabold uppercase text-zts-graphite/70">Find a company</label>
        <input id="maker-search" className="mt-1 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-lg font-bold text-zts-midnight outline-none focus:border-zts-blue" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (found?.length === 1) { toggle(found[0].name); setQ('') } else if (!exact) addNew() } }} placeholder="Start typing, like Boe…" autoComplete="off" />
      </div>

      {found ? (
        <div className="space-y-3">
          {found.length > 0 ? list(found) : <p className="font-bold text-zts-graphite/70">Not in your list yet.</p>}
          {!exact && (
            <button type="button" onClick={addNew} disabled={full} className="rounded-full bg-green-600 px-5 py-3 font-extrabold text-white shadow hover:brightness-110 disabled:opacity-40">
              <Icon name="plus" className="mr-1.5 h-4 w-4" />Add “{query}” as a new company
            </button>
          )}
          {!exact && <p className="text-sm text-zts-graphite/70">New companies are saved to your company list, so next time they are one tap away.</p>}
        </div>
      ) : (
        <div className="space-y-4">
          {here.length > 0 && (
            <div>
              <p className="mb-2 font-extrabold text-zts-midnight">Already in {division?.name || 'this division'}</p>
              {list(here)}
            </div>
          )}
          {rest.length > 0 && (
            <div>
              <p className="mb-2 font-extrabold text-zts-midnight">All your other companies ({rest.length})</p>
              {list(all ? rest : rest.slice(0, 12))}
              {rest.length > 12 && (
                <button type="button" onClick={() => setAll(!all)} className="mt-2 text-sm font-extrabold text-zts-blue underline">{all ? 'Show fewer' : `Show all ${rest.length}`}</button>
              )}
            </div>
          )}
          {makers.length === 0 && <p className="font-bold text-zts-graphite/70">Your company list is empty. Type a company above to start it.</p>}
        </div>
      )}
    </div>
  )
}
