import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import * as I from './icons'
import { categories, PLACES, STORES, ADDRESS_SEARCH, placeById } from './data'
import { hasLatin, tokenize, indexOfTokens } from './translit'
import { useApp } from './ctx'
import { localScale } from './scale'
import { Drawer } from 'vaul'

/* Keep an overlay mounted long enough to play its exit animation. */
export function usePresence(open, ms = 280) {
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (open) {
      setMounted(true)
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
      return () => cancelAnimationFrame(r)
    }
    setShown(false)
    const t = setTimeout(() => setMounted(false), ms)
    return () => clearTimeout(t)
  }, [open, ms])
  return [mounted, shown]
}

export function Modal({ open, onClose, children, className = '' }) {
  const [mounted, shown] = usePresence(open, 220)
  if (!mounted) return null
  return (
    <div className={`overlay modal-layer ${shown ? 'in' : ''}`}>
      <div className="backdrop" onClick={onClose} />
      <div className={`modal ${className}`} role="dialog" aria-modal="true">{children}</div>
    </div>
  )
}

/* Polished sheet: Vaul (vaul.emilkowal.ski), Emil Kowalski's drawer. It opens with a keyframe that starts on mount,
   so every open plays the same way, and it brings the drag, flick-to-close, overlay fade, focus trap and Escape.
   Rendered inside the phone screen, not the page body. The phone is scaled on the laptop, so pointer positions are
   turned into the phone's own pixels before Vaul reads them: the sheet stays under the finger 1:1. */
const SLOP = 6 // px a press can move and still count as a tap on a row
export function VaulSheet({ open, onClose, children, className = '', label }) {
  const anchor = useRef(null)
  const [container, setContainer] = useState(null)
  useLayoutEffect(() => { setContainer(anchor.current?.closest('.screen-root') || null) }, [])
  const g = useRef({ k: 1, x: 0, y: 0, moved: false })
  // Our handlers run before Vaul's, on the same event, so Vaul sees phone pixels
  const local = (e) => { e.pageX /= g.current.k; e.pageY /= g.current.k }
  const onPointerDown = (e) => {
    g.current = { k: localScale(e.currentTarget), x: 0, y: 0, moved: false }
    local(e); g.current.x = e.pageX; g.current.y = e.pageY
  }
  const onPointerMove = (e) => {
    local(e)
    if (Math.hypot(e.pageX - g.current.x, e.pageY - g.current.y) > SLOP && e.buttons) g.current.moved = true
  }
  // A press that became a drag doesn't also pick the row it ended on
  const onClickCapture = (e) => { if (g.current.moved) { g.current.moved = false; e.stopPropagation(); e.preventDefault() } }
  return (
    <>
      <span ref={anchor} hidden />
      {container && (
        <Drawer.Root open={open} onOpenChange={(o) => { if (!o) onClose() }} container={container} noBodyStyles repositionInputs={false}>
          <Drawer.Portal container={container}>
            <Drawer.Overlay className="vsheet-overlay" />
            <Drawer.Content className={`vsheet ${className}`} aria-describedby={undefined}
              onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={local} onClickCapture={onClickCapture}>
              <Drawer.Title className="sr-only">{label}</Drawer.Title>
              <div className="sheet-grab"><span /></div>
              {children}
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>
      )}
    </>
  )
}

export function Sheet({ open, onClose, children, className = '' }) {
  const [mounted, shown] = usePresence(open, 320)
  const [dy, setDy] = useState(0)
  const drag = useRef(null)
  useEffect(() => { if (open) setDy(0) }, [open])
  if (!mounted) return null
  // Today's sheet (Before, and the category picker): drags from the grabber only
  const down = (e) => {
    drag.current = { y: e.clientY, k: localScale(e.currentTarget), t: performance.now() }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (!drag.current) return
    const d = (e.clientY - drag.current.y) / drag.current.k
    setDy(d > 0 ? d : d / 6) // resist upward drag
  }
  const up = (e) => {
    if (!drag.current) return
    const d = (e.clientY - drag.current.y) / drag.current.k
    const v = d / (performance.now() - drag.current.t)
    drag.current = null
    if (d > 110 || v > 0.6) onClose()
    else setDy(0)
  }
  const dragging = !!drag.current
  return (
    <div className={`overlay sheet-layer ${shown ? 'in' : ''}`}>
      <div className="backdrop" onClick={onClose} />
      <div
        className={`sheet ${className} ${dragging ? 'dragging' : ''}`}
        style={shown && dy ? { transform: `translateY(${dy}px)` } : undefined}
      >
        <div className="sheet-grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <span />
        </div>
        {children}
      </div>
    </div>
  )
}

/* ---------- Launch popups ---------- */

export function MismatchModal({ open, onChange, onContinue }) {
  return (
    <Modal open={open} onClose={onContinue} className="mismatch">
      <div className="mm-ic"><I.Pin /></div>
      <h3>მისამართი არ ემთხვევა</h3>
      <p>თქვენი ამჟამინდელი ლოკაცია განსხვავდება არჩეული მისამართისგან. დარწმუნებული ხართ, რომ გსურთ გაგრძელება?</p>
      <button className="btn-primary" onClick={onChange}>მისამართის შეცვლა</button>
      <button className="btn-outline" onClick={onContinue}>გაგრძელება</button>
    </Modal>
  )
}

export function LoyaltyModal({ open, onYes, onNo, onClose }) {
  return (
    <Modal open={open} onClose={onClose} className="loyalty">
      <div className="ly-hero">
        <img src="/img/loyalty_hero.jpg" alt="" draggable="false" />
        <button className="ly-close" onClick={onClose} aria-label="დახურვა"><I.Close width="16" height="16" /></button>
      </div>
      <div className="ly-body">
        <h3>გაიაქტიურე<br />ლოიალური 2x2 ბარათი</h3>
        <p>დააგროვე ქულები და მიიღე უფრო მეტი ფასდაკლება</p>
        <div className="ly-q">გაქვს ლოიალური ბარათი?</div>
        <button className="btn-primary" onClick={onYes}>კი</button>
        <button className="btn-outline" onClick={onNo}>არა</button>
      </div>
    </Modal>
  )
}

/* ---------- Address sheet ---------- */

/* Visual polish: one green (the ✓), aligned 40pt icon slots, inset hairlines, a left title with a close button, text-only segments.
   The grabber stays: the sheet still drags down to close.
   Both tabs: tabs, then a search field, then the list (Bolt's pattern: adding an address is searching for one).
   Delivery leads with where the phone is now, which answers the header's "you're elsewhere" warning.
   Pickup lists stores nearest first; with dozens of stores the search finds one by street.
   The list fits its rows (no blank space under them); past 3.5 rows it scrolls, and the cut-off row shows that. */
// One row. State sits by the name (the ✓); the right-hand slot is only for an action (edit).
function PlaceRow({ icon, title, sub, on, fresh, onClick, onEdit }) {
  return (
    <div className={`as-item ${onEdit ? 'has-edit' : ''}`}>
      <button className={`as-row ${on ? 'on' : ''}`} onClick={onClick} aria-pressed={on}>
        <span className="as-ic">{icon}</span>
        <span className="as-txt">
          <span className="as-line"><b>{title}</b>{on && <I.Check className={`as-check ${fresh ? 'fresh' : ''}`} width="18" height="18" aria-hidden="true" />}</span>
          {sub && <span className="as-sub">{sub}</span>}
        </span>
      </button>
      {onEdit && (
        <button className="as-edit" onClick={onEdit} aria-label={`${title}: რედაქტირება`}>
          <I.EditRound aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

// Courier details for a saved address, shown under it once filled: "სადარბაზო 2 · სართული 5 · ბინა 18".
const FIELDS = [['entrance', 'სადარბაზო'], ['floor', 'სართული'], ['apt', 'ბინა']]
const detailLine = (d) => FIELDS.filter(([k]) => d?.[k]).map(([k, l]) => `${l} ${d[k]}`).join(' · ')

function AddressDetails({ place, initial, onSave }) {
  const [d, setD] = useState(initial || {})
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value })
  return (
    <form className="as-form" onSubmit={(e) => { e.preventDefault(); onSave(d) }}>
      <div className="as-item">
        <div className="as-row as-static">
          <span className="as-ic"><I.PinRound width="20" height="20" /></span>
          <span className="as-txt"><span className="as-line"><b>{place.street}</b></span><span className="as-sub">{place.city}</span></span>
        </div>
      </div>
      <div className="as-fields" data-vaul-no-drag>
        {FIELDS.map(([k, l]) => (
          <label className="as-field" key={k}>
            <span>{l}</span>
            <input value={d[k] || ''} onChange={set(k)} inputMode={k === 'entrance' ? 'text' : 'numeric'} autoComplete="off" />
          </label>
        ))}
        <label className="as-field wide">
          <span>კომენტარი კურიერისთვის</span>
          <input value={d.note || ''} onChange={set('note')} placeholder="მაგ. დარეკე მისვლისას" autoComplete="off" />
        </label>
      </div>
      <button className="as-save" type="submit">შენახვა</button>
    </form>
  )
}

// Latin or Georgian: "kostava", "Kostava" and "კოსტავა" all find Merab Kostava St.
const matches = (place, q) => {
  const t = q.trim().toLowerCase()
  if (!t) return true
  return place.street.toLowerCase().includes(t) || place.ka.includes(t) || (hasLatin(t) && indexOfTokens(place.ka, tokenize(t)) >= 0)
}

// Pickup has two groups under headings, so the order explains itself: up to two stores you've used (yours with its ✓),
// then the rest nearest first. History is seeded so the demo opens as a returning shopper would.
const RECENT_KEY = '2nabiji-recent-stores'
const SEED_RECENT = ['s6', 's9']
const loadRecent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || SEED_RECENT } catch { return SEED_RECENT } }
const saveRecent = (id) => localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...loadRecent().filter((x) => x !== id)].slice(0, 3)))
const storeGroups = (chosen) => {
  const ids = [chosen, ...loadRecent().filter((id) => id !== chosen)].filter(Boolean).slice(0, 2)
  return { recent: ids.map((id) => STORES.find((st) => st.id === id)).filter(Boolean), nearby: STORES.filter((st) => !ids.includes(st.id)) }
}

/* The sheet's height follows its content. It animates only when the view changes (tab or step), so typing in search
   resizes instantly: high-frequency changes get no motion. Same 300 ms iOS curve as the slide, so the sheet moves as one piece. */
function AutoHeight({ viewKey, children }) {
  const inner = useRef(null)
  const [h, setH] = useState(null)
  const [anim, setAnim] = useState(false)
  const [prevKey, setPrevKey] = useState(viewKey)
  if (viewKey !== prevKey) { setPrevKey(viewKey); setAnim(true) }
  useEffect(() => {
    if (!anim) return
    const t = setTimeout(() => setAnim(false), 320)
    return () => clearTimeout(t)
  }, [anim, viewKey])
  useLayoutEffect(() => {
    const el = inner.current
    setH(el.offsetHeight) // before the first paint, so the first view change already has a height to animate from
    const ro = new ResizeObserver(() => setH(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className={`as-body ${anim ? 'anim' : ''}`} style={h == null ? undefined : { height: h }}>
      <div ref={inner}>{children}</div>
    </div>
  )
}

export function AddressSheetV2({ open, onClose }) {
  const { place, setPlace, addrDetails: details, setAddrDetails: setDetails } = useApp()
  const [mode, setMode] = useState(place.mode)
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null) // id of the saved address being edited
  // The store order is fixed when the sheet opens, so a pick doesn't reshuffle the list under the ✓.
  const [groups, setGroups] = useState(() => storeGroups(place.mode === 'pickup' && place.id))
  // Motion state: which way new content enters (1 = from the right), what changed (tab or step), the ✓ just picked.
  const [dir, setDir] = useState(1)
  const [enter, setEnter] = useState(null)
  const [fresh, setFresh] = useState(null)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) { setGroups(storeGroups(place.mode === 'pickup' && place.id)); setEnter(null); setFresh(null) }
  }
  const pick = (m, id) => { if (m === 'pickup') saveRecent(id); setPlace({ mode: m, id }); setFresh(id); setQ(''); setTimeout(onClose, 260) } // let the ✓ land (200 ms), then close
  const is = (m, id) => place.mode === m && place.id === id
  const switchTo = (m) => { if (m === mode) return; setDir(m === 'pickup' ? 1 : -1); setEnter('tab'); setMode(m); setQ('') }
  const openEdit = (id) => { setDir(1); setEnter('step'); setEditing(id) } // forward: in from the right
  const back = () => { setDir(-1); setEnter('step'); setEditing(null) } // back: in from the left
  const close = () => { setEditing(null); onClose() }
  const searching = q.trim() !== ''
  // A picked search result becomes a saved address under home.
  const saved = [PLACES.home, PLACES.work, ...(place.mode === 'delivery' && !PLACES[place.id] ? [placeById(place.id)] : [])]
  const found = mode === 'delivery' ? ADDRESS_SEARCH.filter((a) => matches(a, q)) : STORES.filter((st) => matches(st, q))
  const addrRow = (a) => (
    <PlaceRow key={a.id} icon={<I.PinRound width="20" height="20" />} title={a.street} sub={detailLine(details[a.id]) || a.city}
      on={is('delivery', a.id)} onClick={() => pick('delivery', a.id)} onEdit={() => openEdit(a.id)} fresh={fresh === a.id} />
  )

  let rows
  if (mode === 'pickup') {
    const storeRow = (st) => (
      <PlaceRow key={st.id} icon={<I.StoreLine />} title={st.street} sub={`${st.dist} · ${st.hours}`}
        on={is('pickup', st.id)} fresh={fresh === st.id} onClick={() => pick('pickup', st.id)} />
    )
    // Searching shows one flat list by distance; otherwise the two headed groups.
    rows = searching || !groups.recent.length ? found.map(storeRow) : [
      <h3 key="h-recent" className="as-group">ბოლოს გამოყენებული</h3>, ...groups.recent.map(storeRow),
      <h3 key="h-near" className="as-group">ახლოს</h3>, ...groups.nearby.map(storeRow),
    ]
  } else if (searching) {
    rows = found.map((a) => (
      <PlaceRow key={a.id} icon={<I.PinRound width="20" height="20" />} title={a.street} sub={a.city}
        on={is('delivery', a.id)} fresh={fresh === a.id} onClick={() => pick('delivery', a.id)} />
    ))
  } else {
    rows = [
      <PlaceRow key="here" icon={<I.Navigate />} title="მიმდინარე მდებარეობა" sub={[PLACES.here.street, detailLine(details.here)].filter(Boolean).join(' · ')}
        on={is('delivery', 'here')} onClick={() => pick('delivery', 'here')} onEdit={() => openEdit('here')} fresh={fresh === 'here'} />,
      ...saved.map(addrRow),
    ]
  }

  const title = editing ? 'მისამართის დეტალები' : mode === 'delivery' ? 'მიტანის მისამართი' : 'მაღაზია'
  return (
    <VaulSheet open={open} onClose={close} className="addr-sheet v2s" label={title}>
      <div className="as-head">
        <h2 className="as-title" key={editing ? 'edit' : mode}>{title}</h2>
        {/* On the details step the X steps back to the list (Credo's tray rule) */}
        <button className="as-close" onClick={editing ? back : close} aria-label={editing ? 'უკან' : 'დახურვა'}>
          <span><I.CloseRound width="18" height="18" strokeWidth="2.67" aria-hidden="true" /></span>
        </button>
      </div>
      <AutoHeight viewKey={editing ? 'edit' : mode}>
      {editing ? (
        <div className={`as-view ${enter === 'step' ? 'as-enter' : ''}`} key="edit" style={{ '--dir': dir }}>
          <AddressDetails key={editing} place={placeById(editing)} initial={details[editing]}
            onSave={(d) => { setDetails({ ...details, [editing]: d }); back() }} />
        </div>
      ) : (
        <div className={`as-view ${enter === 'step' ? 'as-enter' : ''}`} key="list" style={{ '--dir': dir }}>
          <div className="as-seg" role="tablist">
            <span className="as-thumb" style={{ transform: mode === 'pickup' ? 'translateX(100%)' : 'none' }} />
            <button role="tab" aria-selected={mode === 'delivery'} className={mode === 'delivery' ? 'on' : ''} onClick={() => switchTo('delivery')}>მიტანა</button>
            <button role="tab" aria-selected={mode === 'pickup'} className={mode === 'pickup' ? 'on' : ''} onClick={() => switchTo('pickup')}>ჩემით წაღება</button>
          </div>
          <label className="as-search" data-vaul-no-drag>
            <I.Search size={18} aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={mode === 'delivery' ? 'მოძებნე ახალი მისამართი' : 'მოძებნე მაღაზია'}
              aria-label={mode === 'delivery' ? 'მოძებნე ახალი მისამართი' : 'მოძებნე მაღაზია'} enterKeyHint="search" autoComplete="off" spellCheck="false" />
            {q && (
              <button type="button" className="as-clear" onMouseDown={(e) => e.preventDefault()} onClick={() => setQ('')} aria-label="გასუფთავება">
                <I.Close width="14" height="14" aria-hidden="true" />
              </button>
            )}
          </label>
          <div className={`as-list ${mode} ${enter === 'tab' ? 'as-enter' : ''}`} key={mode} style={{ '--dir': dir }}>
            {rows.length ? rows : <p className="as-empty">„{q.trim()}“ ვერ მოიძებნა</p>}
          </div>
        </div>
      )}
      </AutoHeight>
    </VaulSheet>
  )
}

export function AddressSheet(props) {
  const { flags } = useApp()
  return flags.visual ? <AddressSheetV2 {...props} /> : <AddressSheetToday {...props} />
}

function AddressSheetToday({ open, onClose }) {
  const [mode, setMode] = useState('delivery')
  return (
    <Sheet open={open} onClose={onClose} className="addr-sheet">
      <div className="seg">
        <span className="seg-thumb" style={{ transform: mode === 'pickup' ? 'translateX(100%)' : 'none' }} />
        <button className={mode === 'delivery' ? 'on' : ''} onClick={() => setMode('delivery')}>
          <I.Scooter width="22" height="22" /> მიტანა
        </button>
        <button className={mode === 'pickup' ? 'on' : ''} onClick={() => setMode('pickup')}>
          <I.Store /> ჩემით წაღება
        </button>
      </div>
      {mode === 'delivery' ? (
        <div className="addr-list" key="d">
          <button className="addr-item" onClick={onClose}>
            <span className="addr-pin"><I.Pin /></span>
            <span>
              <b>8 Zurab Avalishvili St</b>
              <span>T'bilisi, Georgia</span>
            </span>
          </button>
          <button className="addr-add"><I.Plus width="22" height="22" /> ახალი მისამართის დამატება</button>
        </div>
      ) : (
        <div className="addr-list" key="p">
          <div className="addr-empty">
            <img src="/img/addr_empty.jpg" alt="" />
            <b>მისამართები</b>
            <span>თქვენი მისამართების სია ცარიელია</span>
          </div>
          <button className="addr-add"><I.Plus width="22" height="22" /> ახალი მაღაზიის დამატება</button>
        </div>
      )}
    </Sheet>
  )
}

/* ---------- Category picker (from the category title chevron, frame 51) ---------- */

export function CategoryPicker({ open, onClose, onPick }) {
  return (
    <Sheet open={open} onClose={onClose} className="cat-sheet">
      <div className="cat-sheet-scroll">
        <button className="sale-banner" onClick={() => onPick('c1')}>
          <img src="/img/sale_banner.jpg" alt="ფასდაკლებები" />
        </button>
        <h2 className="sec-title">კატეგორიები</h2>
        <div className="cat-list">
          {categories.filter((c) => c.id !== 'c1').map((c) => (
            <button className="cat-li" key={c.id} onClick={() => onPick(c.id)}>
              <img src={c.img} alt="" draggable="false" />
              <span>{c.name}</span>
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  )
}
