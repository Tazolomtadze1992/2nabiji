import { useEffect, useState } from 'react'

export const IMPROVEMENTS = [
  {
    key: 'launch',
    go: 'launch',
    title: 'Launch without interruptions',
    effort: 'Low',
    problem: 'Splash → skeleton → blocking "address mismatch" modal → loyalty popup. Two decisions before the user sees a product.',
    idea: 'Mismatch becomes an inline banner under the address. The loyalty ask moves to the first add-to-cart, as "you\'d earn X points on this order".',
    build: 'Client only: reuse the existing mismatch check and loyalty endpoint, change where they render. ~2–3 dev days.',
    tryIt: 'Replays the launch. In "after", add any product to see the points card.',
  },
  {
    key: 'search',
    go: 'search',
    title: "Search that doesn't dead-end",
    effort: 'Low → Medium',
    problem: '"dd" or "puri" → empty "not found". Many people type Georgian in Latin letters.',
    idea: 'Latin → Georgian transliteration (banani → ბანანი), "did you mean" for typos, and a no-results state with popular items and categories.',
    build: 'Transliteration is client-side (low, ~2 days). Fuzzy matching belongs in the search backend (medium, ~1–2 weeks).',
    tryIt: 'Try: banani, kvercxi, rdze, karaqi, kvrcxi (typo), dd.',
  },
  {
    key: 'zoge',
    go: 'cart',
    title: 'Delivery cost in context',
    effort: 'Low → Medium',
    problem: 'The delivery fee only shows up at checkout, and Zoge+ (free delivery) lives on a separate screen under Profile.',
    idea: 'While shopping, a slim bar counts down to free delivery ("42.10₾ more and delivery is free"). In the cart, next to the fee: "With Zoge+ this delivery would be free → try free".',
    build: 'Cart UI + existing subscription flow; needs the delivery rule and fee in the cart API. ~4–6 dev days for both.',
    tryIt: 'Add something on home to see the bar, then open the cart.',
  },
  {
    key: 'stepper',
    go: 'home',
    title: 'Add-to-cart on the photo',
    effort: 'Low',
    problem: '"+" is a full-width bar under every card and adds silently; the only feedback is the number in the tab badge. Loose produce can only be bought by the kilo.',
    idea: '"+" sits on the photo. A tap opens − qty + across the photo, which folds back into a badge showing the quantity. Bananas and potatoes go up in 0.5 kg steps. The cart badge bumps.',
    build: 'Client only, cart state already exists; weight steps need a per-product step from the catalogue. ~3–4 dev days.',
    tryIt: 'Tap "+" on bananas, wait 2.5 s, tap the badge again.',
  },
  {
    key: 'visual',
    go: 'home',
    title: 'Visual polish (home)',
    effort: 'Low',
    problem: 'About nine type sizes, all 2–3 pt smaller than Bolt Food and Wolt; a border on every card; a filled button on every section; solid green on the loyalty pill as well as the cart. Nothing leads.',
    idea: 'Four sizes (title 17, price 15, name 13, labels 12); titles, price and "ყველა" in bold, so the price leads each card, as in Bolt Food. Cards without borders: photo on a light background, then price, then name. Solid green kept for the cart, quiet "ყველა" links, 32px between sections.',
    build: 'Styles only: tokens and component CSS, no API work. ~2–3 dev days including design QA.',
    tryIt: 'Opens home. Flip Before/After and compare the rows and section spacing.',
  },
]

const KEY = '2nabiji-flags-v2' // v2: the default became All after, so older saved states don't override it
const allOff = { launch: false, search: false, zoge: false, stepper: false, visual: false }
const allOn = { launch: true, search: true, zoge: true, stepper: true, visual: true }

/* Flags persist across reloads; #before / #after in the URL set all of them. */
export function useFlags() {
  const read = () => {
    const h = location.hash.replace('#', '')
    if (h === 'after') return { ...allOn }
    if (h === 'before') return { ...allOff }
    try { return { ...allOn, ...JSON.parse(localStorage.getItem(KEY)) } } catch { return { ...allOn } } // first visit: All after
  }
  const [flags, setFlags] = useState(read)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(flags)) }, [flags])
  useEffect(() => {
    const on = () => setFlags(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return [flags, setFlags]
}

function Seg({ value, onChange }) {
  return (
    <div className="dp-seg" role="radiogroup">
      <span className="dp-thumb" style={{ transform: value ? 'translateX(100%)' : 'none' }} />
      <button role="radio" aria-checked={!value} className={!value ? 'on' : ''} onClick={() => onChange(false)}>Before</button>
      <button role="radio" aria-checked={value} className={value ? 'on' : ''} onClick={() => onChange(true)}>After</button>
    </div>
  )
}

export default function DemoPanel({ flags, setFlags, onReplay, onGo }) {
  const [openKey, setOpenKey] = useState('launch')
  const allOn = Object.values(flags).every(Boolean)
  const setAll = (v) => setFlags({ launch: v, search: v, zoge: v, stepper: v, visual: v })
  return (
    <aside className="demo-panel">
      <div className="dp-head">
        <div>
          <div className="dp-kicker">2 Nabiji · prototype</div>
          <div className="dp-title">Before / after</div>
        </div>
        <Seg value={allOn} onChange={setAll} />
      </div>

      <div className="dp-list">
        {IMPROVEMENTS.map((m, i) => {
          const open = openKey === m.key
          return (
            <section key={m.key} className={`dp-item ${open ? 'open' : ''}`}>
              <div className="dp-row">
                <button className="dp-name" onClick={() => setOpenKey(open ? null : m.key)} aria-expanded={open}>
                  <span className="dp-num">{i + 1}</span>
                  <span>{m.title}</span>
                </button>
                <Seg value={flags[m.key]} onChange={(v) => setFlags((f) => ({ ...f, [m.key]: v }))} />
              </div>
              <div className="dp-body">
                <div className="dp-body-inner">
                  <p><b>Problem</b>{m.problem}</p>
                  <p><b>Idea</b>{m.idea}</p>
                  <p><b>Effort · {m.effort}</b>{m.build}</p>
                  <div className="dp-try">
                    <span>{m.tryIt}</span>
                    <button onClick={() => onGo(m.go)}>{m.go === 'launch' ? 'Replay launch' : 'Show me'}</button>
                  </div>
                </div>
              </div>
            </section>
          )
        })}
      </div>

      <div className="dp-foot">
        <button onClick={onReplay}>↻ Replay launch</button>
        <span>Tip: add <code>#before</code> or <code>#after</code> to the URL</span>
      </div>
    </aside>
  )
}
