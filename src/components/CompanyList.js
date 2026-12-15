/* eslint-disable @next/next/no-img-element -- logos are links Zion pastes from anywhere, so next/image cannot be configured for them */
'use client'
import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Icon from '@/components/Icon'
import VoiceInput from '@/components/VoiceInput'
import { divisions, getDivision } from '@/lib/divisions'
import { safeUrl } from '@/lib/utils'
import { confetti } from '@/lib/confetti'
import { play } from '@/lib/sound'
import { toast } from '@/lib/toast'
import { saveMaker } from '@/app/creator/actions'

const box = 'mt-1 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-lg font-bold text-zts-midnight outline-none focus:border-zts-blue'
const lbl = 'block text-sm font-extrabold uppercase text-zts-graphite/70'
const filled = (m) => [m.image, m.description, m.funFact].filter(Boolean).length

function Editor({ maker, isNew, canPublish, onDone, known = [] }) {
  const router = useRouter()
  const [m, setM] = useState({ name: maker?.name || '', systems: maker?.systems || [], image: maker?.image || '', description: maker?.description || '', funFact: maker?.funFact || '' })
  const [errors, setErrors] = useState([])
  const [pending, start] = useTransition()
  const set = (k) => (val) => setM((x) => ({ ...x, [k]: typeof val === 'string' ? val : val.target.value }))
  const logo = safeUrl(m.image)
  const dup = isNew && known.some((k) => k.name.trim().toLowerCase() === m.name.trim().toLowerCase())

  function save() {
    setErrors([])
    start(async () => {
      const r = await saveMaker(m, isNew)
      if (!r.ok) {
        play('bad')
        return setErrors(r.errors)
      }
      play('win')
      confetti({ count: 70, y: 0.4 })
      toast(isNew ? `${m.name.trim()} is in your company list!` : `${m.name} saved!`, 'factory')
      router.refresh()
      onDone()
    })
  }

  return (
    <div className="space-y-4 rounded-3xl bg-sky-50 p-4 shadow-inner">
      <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow">
          {logo ? <img src={logo} alt="" className="h-full w-full object-contain" /> : <Icon name="factory" className="h-7 w-7 text-zts-midnight/50" />}
        </span>
        {isNew ? (
          <div className="flex-1">
            <label htmlFor="co-name" className={lbl}>Company name</label>
            <input id="co-name" className={box} value={m.name} onChange={set('name')} placeholder="Rolls-Royce" autoComplete="off" />
            {dup && <p className="mt-1 text-sm font-bold text-amber-700">That one is already in your list. Search for it below and tap it to add details.</p>}
          </div>
        ) : (
          <p className="text-2xl font-extrabold text-zts-midnight">{m.name}</p>
        )}
      </div>
      <div>
        <p className={lbl}>Which divisions do they build for?</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {divisions.map((d) => {
            const on = m.systems.includes(d.slug)
            return (
              <button key={d.slug} type="button" aria-pressed={on} onClick={() => { play('tap'); setM((x) => ({ ...x, systems: on ? x.systems.filter((s) => s !== d.slug) : [...x.systems, d.slug] })) }}
                className={`rounded-full px-3 py-1.5 text-sm font-extrabold shadow-sm ${on ? 'text-white' : 'bg-white text-zts-midnight'}`} style={on ? { background: d.accent } : undefined}>
                {d.name.replace(' Transport', '')}
              </button>
            )
          })}
        </div>
      </div>
      <div>
        <label htmlFor="co-desc" className={lbl}>What do they make?</label>
        <VoiceInput id="co-desc" rows={2} value={m.description} onChange={set('description')} placeholder="They make jet engines for planes." />
      </div>
      <div>
        <label htmlFor="co-fact" className={lbl}>A wow fact about them (optional)</label>
        <VoiceInput id="co-fact" rows={2} value={m.funFact} onChange={set('funFact')} />
      </div>
      <div>
        <label htmlFor="co-logo" className={lbl}>Logo link (optional, a grown-up can help)</label>
        <input id="co-logo" className={box} value={m.image} onChange={set('image')} placeholder="https://…" />
      </div>
      {errors.length > 0 && <ul role="alert" className="rounded-2xl bg-red-50 p-3 font-bold text-red-700">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
      <div className="flex gap-3">
        <button type="button" onClick={onDone} className="rounded-full bg-slate-200 px-5 py-3 font-extrabold text-zts-midnight hover:bg-slate-300">Cancel</button>
        <button type="button" onClick={save} disabled={!canPublish || pending || dup || m.name.trim().length < 2} className="ml-auto rounded-full bg-green-600 px-6 py-3 text-lg font-extrabold text-white shadow hover:brightness-110 disabled:opacity-40">
          <Icon name="ok" className="mr-1.5 h-5 w-5" />{pending ? 'Saving…' : isNew ? 'Add to my list' : 'Save'}
        </button>
      </div>
      {!canPublish && <p className="text-sm text-zts-graphite/70">Saving is switched off until a grown-up finishes the setup.</p>}
    </div>
  )
}

// Every company in Zion's database: the Manufacturers tab plus any company named on a vehicle.
export default function CompanyList({ makers, canPublish }) {
  const [q, setQ] = useState('')
  const [div, setDiv] = useState('all')
  const [open, setOpen] = useState(null) // a company name, or "new"

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    return makers.filter((m) => (div === 'all' || m.systems.includes(div)) && (!t || m.name.toLowerCase().includes(t)))
  }, [makers, q, div])

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-zts-midnight p-4 text-white shadow">
        <p className="text-sm font-extrabold uppercase tracking-wide text-white/70">Your company list</p>
        <p className="text-3xl font-extrabold">{makers.length} companies</p>
        <p className="mt-1 text-white/80">Every company you add to a vehicle is saved here automatically. Tap one to give it a logo or a wow fact.</p>
      </div>

      {open === 'new' ? (
        <Editor isNew known={makers} canPublish={canPublish} onDone={() => setOpen(null)} />
      ) : (
        <button type="button" onClick={() => setOpen('new')} className="rounded-full bg-green-600 px-5 py-3 font-extrabold text-white shadow hover:brightness-110">
          <Icon name="plus" className="mr-1.5 h-4 w-4" />Add a company
        </button>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="co-search" className={lbl}>Search</label>
          <input id="co-search" className={box} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a name" autoComplete="off" />
        </div>
        <div>
          <label htmlFor="co-div" className={lbl}>Division</label>
          <select id="co-div" className={box} value={div} onChange={(e) => setDiv(e.target.value)}>
            <option value="all">All divisions</option>
            {divisions.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
          </select>
        </div>
      </div>

      <ul className="space-y-2">
        {shown.map((m) => (
          <li key={m.name}>
            {open === m.name ? (
              <Editor maker={m} canPublish={canPublish} onDone={() => setOpen(null)} />
            ) : (
              <button type="button" onClick={() => setOpen(m.name)} className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow hover:shadow-md">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                  {safeUrl(m.image) ? <img src={safeUrl(m.image)} alt="" className="h-full w-full object-contain" /> : <Icon name="factory" className="h-6 w-6 text-zts-midnight/40" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lg font-extrabold text-zts-midnight">{m.name}</span>
                  <span className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-zts-graphite/70">
                    {m.systems.map((s) => <span key={s} className="h-2.5 w-2.5 rounded-full" style={{ background: getDivision(s)?.accent || '#999' }} title={getDivision(s)?.name} />)}
                    {m.vehicles.length ? `${m.vehicles.length} vehicle${m.vehicles.length === 1 ? '' : 's'}` : 'No vehicles yet'}
                  </span>
                </span>
                <span className="text-sm font-extrabold text-zts-graphite/60" aria-label={`${filled(m)} of 3 details`}>{filled(m)}/3</span>
              </button>
            )}
            {open === m.name && m.vehicles.length > 0 && (
              <p className="mt-1 px-2 text-sm text-zts-graphite/70">
                Builds: {m.vehicles.map((v, i) => <span key={v.slug}>{i ? ', ' : ''}<Link href={`/vehicles/${v.slug}`} className="underline">{v.name}</Link></span>)}
              </p>
            )}
          </li>
        ))}
        {shown.length === 0 && <li className="font-bold text-zts-graphite/70">No companies match.</li>}
      </ul>
    </div>
  )
}
