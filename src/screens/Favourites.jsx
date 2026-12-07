import { useState } from 'react'
import { useApp } from '../ctx'
import * as I from '../icons'

/* ---------- Favourites (tab) ----------
   Before: the live app as in the screenshots. A centred title under a shadow, a green-tinted segment
   (პროდუქტები / რეცეპტები), and an empty state of an outline heart, a title and one line.
   After: the polished tab root (title on the left, as the cart has it), the address sheet's segment with its sliding
   thumb, and an empty state that says what goes here and offers a way to find it. */

const TABS = [
  { id: 'products', name: 'პროდუქტები', before: 'თქვენ არ გაქვთ ფავორიტებში დამატებული პროდუქტები', after: 'შეინახე ხშირად ნაყიდი პროდუქტები', cta: 'პროდუქტების ნახვა' },
  { id: 'recipes', name: 'რეცეპტები', before: 'თქვენ არ გაქვთ ფავორიტებში დამატებული რეცეპტები', after: 'შეინახე რეცეპტები, რომ მერე მარტივად იპოვო', cta: 'რეცეპტების ნახვა' },
]

const HeartOutline = (p) => (
  <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" {...p}>
    <path d="M12 20.3 4.6 13a4.7 4.7 0 0 1 6.6-6.7l.8.8.8-.8A4.7 4.7 0 0 1 19.4 13Z" />
  </svg>
)

// Home, scrolled to its recipes row (inside the phone's scroll box, so the page around the phone stays put)
function toRecipes(setTab) {
  setTab('home')
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const el = document.getElementById('home-recipes')
    const box = el?.closest('.scroll')
    if (!box) return
    const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 8
    box.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }))
}

export default function Favourites() {
  const { flags, setTab } = useApp()
  const [tab, setFavTab] = useState('products')
  const t = TABS.find((x) => x.id === tab)

  if (!flags.visual) {
    return (
      <div className="screen fb">
        <header className="fb-head"><h1>ფავორიტები</h1></header>
        <div className="fb-seg" role="tablist" aria-label="ფავორიტები">
          {TABS.map((x) => (
            <button key={x.id} role="tab" aria-selected={tab === x.id} className={tab === x.id ? 'on' : ''} onClick={() => setFavTab(x.id)}>{x.name}</button>
          ))}
        </div>
        <div className="fb-empty">
          <HeartOutline />
          <h2>ფავორიტები</h2>
          <p>{t.before}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="screen fv">
      <div className="vc-top"><h1>ფავორიტები</h1></div>
      <div className="as-seg fv-seg" role="tablist" aria-label="ფავორიტები">
        <span className="as-thumb" style={{ transform: tab === 'recipes' ? 'translateX(100%)' : 'none' }} />
        {TABS.map((x) => (
          <button key={x.id} role="tab" aria-selected={tab === x.id} className={tab === x.id ? 'on' : ''} onClick={() => setFavTab(x.id)}>{x.name}</button>
        ))}
      </div>
      <div className="fv-body">
        <div className="fv-empty" key={tab}>
          <HeartOutline width="40" height="40" strokeWidth="2" />
          <h2>{tab === 'products' ? 'შენახული პროდუქტები აქ იქნება' : 'შენახული რეცეპტები აქ იქნება'}</h2>
          <p>{t.after}</p>
          <button className="btn-soft" onClick={() => (tab === 'recipes' ? toRecipes(setTab) : setTab('home'))}>{t.cta}</button>
        </div>
      </div>
    </div>
  )
}
