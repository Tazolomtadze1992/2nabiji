import { useRef, useEffect, useState } from 'react'
import { fmt, fmt2, discount, qtyLabel, isWeighed, placeLabel } from './data'
import * as I from './icons'
import { localScale } from './scale'
import { useApp } from './ctx'

/* Horizontal rows: trackpad scroll works natively; this adds mouse drag for the laptop demo. */
export function useDragScroll() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let down = false, startX = 0, startLeft = 0, moved = false, k = 1
    const onDown = (e) => {
      if (e.pointerType !== 'mouse') return
      down = true; moved = false; startX = e.clientX; startLeft = el.scrollLeft; k = localScale(el)
    }
    const onMove = (e) => {
      if (!down) return
      const dx = (e.clientX - startX) / k
      if (Math.abs(dx) > 4) { moved = true; el.classList.add('dragging') }
      el.scrollLeft = startLeft - dx
    }
    const onUp = () => {
      if (!down) return
      down = false
      // Visual polish: a mouse drag settles on the nearest card edge (16 from the side), like the native snap on touch.
      // Snap stays off (.dragging) until the glide ends, so the browser doesn't jump it first.
      if (moved && el.closest('.v2')) {
        const r = el.getBoundingClientRect()
        const now = el.scrollLeft, max = el.scrollWidth - el.clientWidth
        // Every card edge, plus the row's end (the last cards can't reach the left edge)
        const spots = [...[...el.children].map((c) => now + (c.getBoundingClientRect().left - r.left) / k - 16), max]
          .map((t) => Math.min(max, Math.max(0, t)))
        const to = spots.reduce((a, b) => (Math.abs(b - now) < Math.abs(a - now) ? b : a))
        el.scrollTo({ left: to, behavior: 'smooth' })
        setTimeout(() => el.classList.remove('dragging'), 450)
      } else el.classList.remove('dragging')
    }
    const onClick = (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false } }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    el.addEventListener('click', onClick, true)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      el.removeEventListener('click', onClick, true)
    }
  }, [])
  return ref
}

export function Row({ children, className = '' }) {
  const ref = useDragScroll()
  return (
    <div ref={ref} className={`hrow ${className}`} onDragStart={(e) => e.preventDefault()}>
      {children}
    </div>
  )
}

export function SectionHead({ title, onAll }) {
  const { flags, secLink = 'row' } = useApp()
  // Visual polish: the whole row is one tap target (title included), so a tap on the title isn't a dead tap.
  // A shows "ყველა ›" on the right; B puts a chevron after the title. No onAll: no link at all.
  if (flags.visual) {
    if (!onAll) return <div className="sec-head"><h2>{title}</h2></div>
    return (
      <div className={`sec-head sec-link sec-${secLink}`}>
        <h2>
          <button className="sec-btn" onClick={onAll}>
            <span className="sec-text">{title}</span>
            {secLink === 'chevron'
              ? <><I.ChevronRight className="sec-chev" width="18" height="18" aria-hidden="true" /><span className="sr-only">ყველა</span></>
              : <span className="all-btn">ყველა<I.ChevronRight width="16" height="16" aria-hidden="true" /></span>}
          </button>
        </h2>
      </div>
    )
  }
  return (
    <div className="sec-head">
      <h2>{title}</h2>
      <button className="all-btn" onClick={onAll}>
        ყველა{flags.visual && <I.ChevronRight width="16" height="16" />}
      </button>
    </div>
  )
}

/* Improvement 4: "+" sits on the photo. Tapping it adds one and opens a − qty + control across the photo;
   after a pause it folds back into a badge that shows the quantity. Tapping the badge opens it again. */
const FOLD_MS = 2500
function CornerStepper({ p, qty }) {
  const { add, dec, flags } = useApp()
  const [open, setOpen] = useState(false)
  // Which way the number moved, so the new one comes from the right side: + rises from below, − drops from above
  const [prev, setPrev] = useState(qty)
  const [dir, setDir] = useState('up')
  if (qty !== prev) { setPrev(qty); setDir(qty > prev ? 'up' : 'down') }
  const timer = useRef()
  const poke = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), FOLD_MS) }
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { if (!qty) { clearTimeout(timer.current); setOpen(false) } }, [qty])
  const weighed = isWeighed(p, flags)
  const label = qtyLabel(p, qty, flags)
  const state = !qty ? 'empty' : open ? 'open' : 'folded'
  return (
    <div className={`cs cs-${state} ${weighed ? 'cs-kg' : ''}`}>
      {state === 'empty' && (
        <button className="cs-hit" onClick={() => { add(p.id); setOpen(true); poke() }} aria-label="კალათაში დამატება">
          <I.Plus />
        </button>
      )}
      {state === 'folded' && (
        <button className="cs-hit cs-num" onClick={() => { setOpen(true); poke() }} aria-label={`კალათაშია ${label}, შეცვლა`}>
          <span key={qty} className={dir}>{label}</span>
        </button>
      )}
      {state === 'open' && (
        <>
          <button className="cs-btn" onClick={() => { dec(p.id); poke() }} aria-label="მოკლება"><I.Minus /></button>
          <span className={`cs-q ${dir}`} key={qty}>{label}</span>
          <button className="cs-btn" onClick={() => { add(p.id); poke() }} aria-label="დამატება"><I.Plus /></button>
        </>
      )}
    </div>
  )
}

export function ProductCard({ p }) {
  const { cart, add, flags } = useApp()
  const d = discount(p)
  const qty = cart[p.id] || 0
  const corner = flags.stepper && !p.oos
  return (
    <div className={`pcard ${p.oos ? 'oos' : ''} ${flags.stepper ? 'corner' : ''}`}>
      {p.oos ? <span className="badge gray">მარაგში არ არის</span> : d > 0 && <span className="badge">-{d}%</span>}
      <div className="pimg">
        <img src={p.img} alt="" draggable="false" />
        {corner && <CornerStepper p={p} qty={qty} />}
      </div>
      {/* Size stays part of the name, as in the live app (ბანანი 1 კგ). */}
      <div className="pname">{p.name}{p.size && ` ${p.size}`}</div>
      <div className="pprice">
        <span className={p.old ? 'now red' : 'now'}>{fmt(p.price)}</span>
        {p.old && <span className="old">{fmt(p.old)}</span>}
      </div>
      {!flags.stepper && (
        <button className="add" disabled={p.oos} onClick={() => add(p.id)} aria-label="კალათაში დამატება">
          <I.Plus />
        </button>
      )}
    </div>
  )
}

export function RecipeCard({ r }) {
  const { flags } = useApp()
  return (
    <div className="recipe">
      <span className="r-img"><img src={flags.visual ? r.img2 : r.img} alt="" draggable="false" /></span>
      <div className="r-body">
        <div className="r-cat">{r.cat}</div>
        <div className="r-name">{r.name}</div>
        <div className="r-time"><I.Clock width="16" height="16" /> {r.mins} წუთი</div>
      </div>
    </div>
  )
}

export function ProductRow({ items }) {
  return (
    <Row>
      {items.map((p) => <ProductCard key={p.id} p={p} />)}
    </Row>
  )
}

// mismatch: location-banner variant "header" puts the warning on the address itself instead of a banner.
export function Header({ onAddress, mismatch }) {
  const { place, flags } = useApp()
  const label = placeLabel(place) // the address sheet's choice: street, delivery or pickup
  return (
    <header className="app-header">
      <button className="addr" onClick={onAddress}>
        <span className="circle-ic green"><I.Scooter /></span>
        <span className="addr-text">
          <span className="addr-line"><span className="ellip">{label.street}</span> <I.ChevronDown /></span>
          {mismatch
            ? <span className="addr-sub warn"><I.Alert width="13" height="13" /> შენ სხვა ადგილას ხარ</span>
            : <span className="addr-sub">{label.kind} - <b>{label.detail}</b></span>}
        </span>
      </button>
      <button className="circle-ic" aria-label="ჩატი">{flags?.visual ? <I.ChatRound width="22" height="22" aria-hidden="true" /> : <I.Chat />}</button>
      <button className="pill-2x2">2x2</button>
    </header>
  )
}

const tabs = [
  ['home', 'მთავარი', I.Home, I.HomeSolid],
  ['search', 'ძიება', I.Search, I.SearchSolid],
  ['cart', 'კალათა', I.Cart, I.CartSolid],
  ['fav', 'ფავორიტები', I.Heart, I.HeartSolid],
  ['profile', 'პროფილი', I.User, I.UserSolid],
]

// progress (0..1): delivery-bar variant B, free-delivery progress as a ring around the cart icon.
export function TabBar({ tab, setTab, total, bump, progress }) {
  return (
    <nav className="tabbar">
      {/* Bubble tab bar: one shared indicator that slides to the active tab (hidden in the other styles) */}
      {tabs.some(([id]) => id === tab) && (
        <span className="tab-bubble" aria-hidden="true" style={{ '--i': tabs.findIndex(([id]) => id === tab) }} />
      )}
      {tabs.map(([id, label, Icon, Solid]) => (
        <button key={id} className={`tab ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}>
          <span className="tab-ic">
            {id === 'cart' && progress != null && (
              <svg className={`cart-ring ${progress >= 1 ? 'done' : ''}`} viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r="16" pathLength="100" />
                <circle cx="18" cy="18" r="16" pathLength="100" style={{ strokeDasharray: `${progress * 100} 100` }} />
              </svg>
            )}
            <Icon className="ic-line" active={tab === id} />
            {/* Bubble tab bar swaps to the solid set in CSS, so Flat and Before keep their outline icons */}
            <Solid className="ic-solid" aria-hidden="true" />
            {id === 'cart' && total > 0 && <span className={`cart-badge ${bump ? 'bump' : ''}`} key={total}>{fmt2(total)}</span>}
          </span>
          <span className="tab-label">{label}</span>
        </button>
      ))}
    </nav>
  )
}

export function StatusBar({ dark }) {
  return (
    <div className={`statusbar ${dark ? 'dark' : ''}`}>
      <span className="sb-time">14:15</span>
      <I.StatusIcons color={dark ? '#fff' : '#000'} />
    </div>
  )
}
