import { useEffect, useRef, useState } from 'react'
import { useApp } from '../ctx'
import { products, fmt, DELIVERY_FEE, FREE_FROM, placeLabel, STORES } from '../data'
import { SectionHead } from '../components'
import { VaulSheet } from '../overlays'
import * as I from '../icons'

/* ---------- Checkout (visual polish) ----------
   Built from the Wolt and Bolt checkouts, in the cart's language: bold section titles, plain icons, no grey tiles.
   Order: delivery or pickup (with price and time) → where → when → discounts → how to pay, right above the total → pay.
   The cart isn't listed again (back does that), and the phone comes from the account. Details and card are made up. */

const DETAIL = [['entrance', 'სადარბაზო'], ['floor', 'სართული'], ['apt', 'ბინა']]
const detailLine = (d) => DETAIL.filter(([k]) => d?.[k]).map(([k, l]) => `${l} ${d[k]}`).join(' · ')

const PAY = [
  { id: 'apple', name: 'Apple Pay', Icon: I.Apple },
  { id: 'card', name: '•••• 4242', Icon: I.CardIc },
]
const SLOT = 'დღეს, 18:00–19:00'
const NOTE_MAX = 200

/* A value that changes in place: the old one fades out as the new one fades in, in the same grid cell, so nothing
   around it moves (Emil: the user made the change; only the changed value shows motion). `k` names the value. */
function Swap({ k, align = 'end', children }) {
  const [cur, setCur] = useState({ k, node: children })
  const [prev, setPrev] = useState(null)
  if (k !== cur.k) { setPrev(cur); setCur({ k, node: children }) }
  // The fade-out's end clears the old value; the timer backs it up where animations don't run (a hidden tab)
  useEffect(() => { if (!prev) return; const t = setTimeout(() => setPrev(null), 250); return () => clearTimeout(t) }, [prev])
  return (
    <span className="swap" data-align={align}>
      {prev && <span key={`out-${String(prev.k)}`} className="swap-out" aria-hidden="true" onAnimationEnd={() => setPrev(null)}>{prev.node}</span>}
      <span key={`in-${String(k)}`} className={prev ? 'swap-in' : undefined}>{children}</span>
    </span>
  )
}

/* The courier note, in its own sheet (Wolt): the one thing on screen while you type, so the keyboard never fights the
   pinned total. The address sheet's head (title left, ✕ right) and its dark save button. ✕ or a swipe drops the draft. */
function NoteSheet({ open, note, onSave, onClose }) {
  const [draft, setDraft] = useState(note)
  const input = useRef(null)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) { setWasOpen(open); if (open) setDraft(note) }
  // Caret in once the sheet lands (after the 350 ms slide); the keyboard image rises with the sheet
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 360) // preventScroll: focusing must not scroll the phone frame under the sheet
    return () => clearTimeout(t)
  }, [open])
  const title = 'კომენტარი კურიერისთვის'
  // A press anywhere but the field keeps its focus, so the keyboard stays up as on iOS (buttons still click)
  const keepFocus = (e) => { if (e.target !== input.current) e.preventDefault() }
  return (
    <VaulSheet open={open} onClose={onClose} className="note-sheet v2s" label={title}>
      <div className="note-wrap" onMouseDown={keepFocus}>
        <div className="as-head">
          <h2 className="as-title">{title}</h2>
          <button className="as-close" onClick={onClose} aria-label="დახურვა">
            <span><I.CloseRound width="18" height="18" strokeWidth="2.67" aria-hidden="true" /></span>
          </button>
        </div>
        <form className="as-form" onSubmit={(e) => { e.preventDefault(); onSave(draft.trim()) }}>
          <div className="note-body" data-vaul-no-drag>
            <div className="ck-field">
              <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={NOTE_MAX} placeholder="მაგ. დარეკე მისვლისას" aria-label={title} autoComplete="off" enterKeyHint="done" />
              {draft && (
                <button type="button" className="note-clear" onClick={() => setDraft('')} aria-label="გასუფთავება">
                  <I.Close width="14" height="14" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="note-count" aria-live="polite">{draft.length} / {NOTE_MAX}</p>
          </div>
          <button className="as-save" type="submit">შენახვა</button>
        </form>
        {/* Apple's iOS 26 keyboard (local placeholder image): it rises with the sheet, which sits on top of it */}
        <div className="ios-kb" data-vaul-no-drag aria-hidden="true"><img src="/img/ios-keyboard.png" alt="" draggable={false} /></div>
      </div>
    </VaulSheet>
  )
}

export default function Checkout({ onBack, onDone }) {
  const { cart, place, setPlace, addrDetails, openAddresses, openLoyalty } = useApp()
  const pickup = place?.mode === 'pickup'
  const label = placeLabel(place)
  const store = pickup && (STORES.find((s) => s.id === place.id) || STORES[0])
  const details = !pickup && addrDetails[place.id]

  const ids = Object.keys(cart).filter((id) => cart[id] > 0 && products[id])
  const subtotal = ids.reduce((s, id) => s + products[id].price * cart[id], 0)
  const before = ids.reduce((s, id) => s + (products[id].old || products[id].price) * cart[id], 0)
  const freeDelivery = Math.round(subtotal * 100) >= FREE_FROM * 100

  const [zoge, setZoge] = useState(false)
  const [door, setDoor] = useState(false)
  const [when, setWhen] = useState('now')
  const [pay, setPay] = useState('apple')
  const [placed, setPlaced] = useState(false)
  const [note, setNote] = useState(details?.note || '')
  const [noteOpen, setNoteOpen] = useState(false)

  const feeWaived = freeDelivery || zoge
  const fee = pickup || feeWaived ? 0 : DELIVERY_FEE
  const total = subtotal + fee
  const points = Math.round(total * 10)

  // Switching to pickup and back keeps the address you had.
  const lastDelivery = useRef(pickup ? 'home' : place.id)
  const setMode = (m) => {
    if (m === place.mode) return
    if (m === 'pickup') { lastDelivery.current = place.id; setPlace({ mode: 'pickup', id: STORES[0].id }) }
    else setPlace({ mode: 'delivery', id: lastDelivery.current })
  }

  const eta = pickup ? '15 წუთში' : label.detail.replace('წუთი', 'წუთში')

  if (placed) {
    return (
      <div className="screen ck">
        <div className="ck-done fade-in">
          <span className="ck-done-ic"><I.Check width="40" height="40" /></span>
          <h2>შეკვეთა მიღებულია</h2>
          <p>{when === 'later' ? `${pickup ? 'წასაღებად' : 'მოგიტანთ'}: ${SLOT}` : pickup ? `მზად იქნება ${eta}: ${store.street}` : `მოგიტანთ ${eta}`}</p>
          <button className="btn-soft" onClick={onDone}>მთავარზე დაბრუნება</button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen ck">
      <header className="ck-top">
        <button className="ck-back" onClick={onBack} aria-label="უკან"><I.Back width="24" height="24" /></button>
        {/* Same words as the cart button that opens it */}
        <h1>შეკვეთის გაფორმება</h1>
      </header>

      <div className="scroll ck-scroll">
        {/* Delivery or pickup: the address sheet's control as it is. Time lives under როდის?, price in the total (Wolt). */}
        <div className="as-seg ck-seg" role="tablist" aria-label="მიღების გზა">
          <span className="as-thumb" style={{ transform: pickup ? 'translateX(100%)' : 'none' }} />
          <button role="tab" aria-selected={!pickup} className={!pickup ? 'on' : ''} onClick={() => setMode('delivery')}>მიტანა</button>
          <button role="tab" aria-selected={pickup} className={pickup ? 'on' : ''} onClick={() => setMode('pickup')}>ჩემით წაღება</button>
        </div>

        {/* Where: the full address the courier needs (Wolt), or the store */}
        <button className="as-row ck-row" onClick={openAddresses}>
          <span className="ck-ic">{pickup ? <I.StoreLine /> : <I.PinRound width="24" height="24" />}</span>
          <span className="as-txt">
            <span className="as-line"><b>{pickup ? store.street : label.street}</b></span>
            <span className="as-sub">{pickup ? `${store.dist} · ${store.hours}` : detailLine(details) || 'დაამატე სადარბაზო, სართული, ბინა'}</span>
          </span>
          <I.ChevronRight className="ck-chev" width="20" height="20" aria-hidden="true" />
        </button>
        {!pickup && (
          <>
            <label className="as-row as-static ck-row">
              <span className="ck-ic"><I.Door /></span>
              <span className="as-txt"><span className="as-line"><b>კართან დატოვება</b></span></span>
              <input type="checkbox" className="ck-switch" checked={door} onChange={(e) => setDoor(e.target.checked)} />
            </label>
            {/* Note: a row that opens its own sheet (Wolt). Once written, the row shows it. */}
            <button className="as-row ck-row" onClick={() => setNoteOpen(true)}>
              <span className="ck-ic"><I.ChatRound /></span>
              <span className="as-txt">
                <span className="as-line"><b>კომენტარი კურიერისთვის</b></span>
                {note && <span className="as-sub">{note}</span>}
              </span>
              <I.ChevronRight className="ck-chev" width="20" height="20" aria-hidden="true" />
            </button>
          </>
        )}

        {/* When (Wolt): now is the default, schedule is the override */}
        <SectionHead title="როდის?" />
        <div className="ck-cards" role="radiogroup" aria-label="როდის?">
          {[['now', 'ახლავე', pickup ? `მზად იქნება ${eta}` : eta], ['later', 'დაგეგმვა', when === 'later' ? SLOT : 'აირჩიე დრო']].map(([id, name, sub]) => (
            <button key={id} role="radio" aria-checked={when === id} className={`ck-card ${when === id ? 'on' : ''}`} onClick={() => setWhen(id)}>
              <b>{name}</b><span>{sub}</span>
              {when === id && <I.Check className="ck-card-on" width="16" height="16" aria-hidden="true" />}
            </button>
          ))}
        </div>

        {/* Benefits (Wolt's "Offers and savings"): 2x2 points and promo. Zoge+ sits by the fee it removes, below. */}
        <SectionHead title="შეღავათები" />
        {/* 2x2: led by the green card people carry (cropped from the brand art, local only) */}
        <button className="as-row ck-row" onClick={openLoyalty}>
          <span className="ck-ic"><img className="ck-brand" src="/img/2x2_card.png" alt="" draggable="false" /></span>
          <span className="as-txt">
            <span className="as-line"><b>2x2 ბარათი</b></span>
            <span className="as-sub">+{points} ქულა ამ შეკვეთით</span>
          </span>
          <I.ChevronRight className="ck-chev" width="20" height="20" aria-hidden="true" />
        </button>
        <button className="as-row ck-row">
          <span className="ck-ic"><I.Ticket /></span>
          <span className="as-txt"><span className="as-line"><b>პრომო კოდი</b></span></span>
          <I.ChevronRight className="ck-chev" width="20" height="20" aria-hidden="true" />
        </button>

        {/* How to pay, right above the total and the button (Bolt). Adding a card is an action, so it looks like one. */}
        <SectionHead title="გადახდა" />
        <div className="ck-cards three" role="radiogroup" aria-label="გადახდა">
          {PAY.map(({ id, name, Icon }) => (
            <button key={id} role="radio" aria-checked={pay === id} className={`ck-card ${pay === id ? 'on' : ''}`} onClick={() => setPay(id)}>
              <Icon width="24" height="24" aria-hidden="true" /><b>{name}</b>
              {pay === id && <I.Check className="ck-card-on" width="16" height="16" aria-hidden="true" />}
            </button>
          ))}
          <button className="ck-card ck-card-new"><I.Plus width="24" height="24" aria-hidden="true" /><b>ბარათი</b></button>
        </div>

        {/* The breakdown. The total itself is pinned above the button. */}
        <div className="vc-sum ck-sum">
          <div className="vc-sum-row">
            <span>პროდუქტები</span>
            <span className="ck-fee">
              {before - subtotal > 0.004 && <s className="num">{fmt(before)}</s>}
              <span className="num">{fmt(subtotal)}</span>
            </span>
          </div>
          {!pickup && (
            <>
              <div className="vc-sum-row">
                <span>მიტანა</span>
                <Swap k={feeWaived}>
                  <span className="ck-fee">
                    {feeWaived && <s className="num">{fmt(DELIVERY_FEE)}</s>}
                    <span className={`num ${feeWaived ? 'free' : ''}`}>{feeWaived ? 'უფასო' : fmt(fee)}</span>
                  </span>
                </Swap>
              </div>
              {/* Zoge+ right under the fee it waives: flip it and only the values change, nothing moves. No "add X ₾ more"
                  line here: the cart already said it, and two offers for the same 0 ₾ compete. */}
              {!freeDelivery && (
                <label className="ck-zoge">
                  <img className="ck-brand pill" src="/img/zoge_pill.jpg" alt="" draggable="false" />
                  <Swap k={zoge} align="start">{zoge ? 'ზოგე+ · პირველი თვე 0 ₾' : 'ზოგე+-ით მიტანა 0 ₾'}</Swap>
                  <input type="checkbox" className="ck-switch" checked={zoge} onChange={(e) => setZoge(e.target.checked)} aria-label="ზოგე+" />
                </label>
              )}
            </>
          )}
        </div>
      </div>

      {/* Pinned: the total, always on screen, then the one button (Wolt) */}
      <div className="ck-cta">
        <div className="ck-total"><span>სულ</span><Swap k={fmt(total)}><span className="num">{fmt(total)}</span></Swap></div>
        {pay === 'apple' ? (
          <button className="btn-solid ck-pay apple" onClick={() => setPlaced(true)} aria-label={`Apple Pay, ${fmt(total)}`}>
            <I.Apple width="20" height="20" /> Pay
          </button>
        ) : (
          <button className="btn-solid ck-pay card" onClick={() => setPlaced(true)} aria-label={`გადახდა, ${fmt(total)}`}>გადახდა</button>
        )}
      </div>

      <NoteSheet open={noteOpen} note={note} onClose={() => setNoteOpen(false)} onSave={(n) => { setNote(n); setNoteOpen(false) }} />
    </div>
  )
}
