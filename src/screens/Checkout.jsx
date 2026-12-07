import { useEffect, useRef, useState } from 'react'
import { useApp } from '../ctx'
import { products, fmt, DELIVERY_FEE, FREE_FROM, placeLabel, STORES } from '../data'
import { SectionHead } from '../components'
import { VaulSheet } from '../overlays'
import CardSheet from './CardSheet'
import * as I from '../icons'

/* ---------- Checkout (visual polish) ----------
   Built from the Wolt and Bolt checkouts, in the cart's language: bold section titles, plain icons, no grey tiles.
   Order: delivery or pickup (with price and time) → where → when → discounts → how to pay, right above the total → pay.
   The cart isn't listed again (back does that), and the phone comes from the account. Details and card are made up. */

const DETAIL = [['entrance', 'სადარბაზო'], ['floor', 'სართული'], ['apt', 'ბინა']]
const detailLine = (d) => DETAIL.filter(([k]) => d?.[k]).map(([k, l]) => `${l} ${d[k]}`).join(' · ')

const PAY = [{ id: 'apple', name: 'Apple Pay', Icon: I.Apple }] // then the saved cards (state)
// Scheduling: hourly slots, today from the next full hour after now (the status bar says 14:15), tomorrow from 9. Made up.
const DAYS = [{ id: 'today', name: 'დღეს', from: 15 }, { id: 'tomorrow', name: 'ხვალ', from: 9 }]
const LAST = 22 // the last slot ends at 22:00
const hours = (from) => Array.from({ length: LAST - from }, (_, i) => from + i)
const slotTime = (h) => `${h}:00–${h + 1}:00`
const slotLabel = (s) => `${DAYS.find((d) => d.id === s.day).name}, ${slotTime(s.h)}`
const NOTE_MAX = 200
const PROMO_OFF = 2 // any code takes 2 ₾ off: a made-up prototype rule
const PAY_BEAT = 900 // ms the pay button "processes" (Face ID / bank) before the order is placed

/* Rows that come and go with a mode (pickup hides the door and note rows, and the fee lines): the space closes on the
   segment thumb's own curve and clock (0.3 s, --ease-ios), so the control and the content move as one. Children stay
   mounted; closed, they're inert. grid-template-rows 0fr ↔ 1fr animates an unknown height. */
function Collapse({ open, children }) {
  return (
    <div className="collapse" data-open={open || undefined} inert={!open || undefined}>
      <div className="collapse-in">{children}</div>
    </div>
  )
}

/* The ✓ of a chosen card: it pops in (the address sheet's ✓: 0.25 → 1, 4px blur, 200 ms) when the choice changes,
   and is simply there on first render. */
function CardCheck({ fresh }) {
  return <I.Check className={`ck-card-on ${fresh ? 'fresh' : ''}`} width="16" height="16" aria-hidden="true" />
}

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

/* One text field in its own sheet (Wolt): the courier note and the promo code. The one thing on screen while you type,
   so the keyboard never fights the pinned total. The address sheet's head (title left, ✕ right) and its dark save
   button. ✕ or a swipe drops the draft. */
function FieldSheet({ open, title, value, placeholder, max, count, save, inputProps, onSave, onClose }) {
  const [draft, setDraft] = useState(value)
  const input = useRef(null)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) { setWasOpen(open); if (open) setDraft(value) }
  // Caret in once the sheet lands (after the 350 ms slide); the keyboard image rises with the sheet
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 360) // preventScroll: focusing must not scroll the phone frame under the sheet
    return () => clearTimeout(t)
  }, [open])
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
              <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={max} placeholder={placeholder} aria-label={title} autoComplete="off" enterKeyHint="done" {...inputProps} />
              {draft && (
                <button type="button" className="note-clear" onClick={() => setDraft('')} aria-label="გასუფთავება">
                  <I.Close width="14" height="14" aria-hidden="true" />
                </button>
              )}
            </div>
            {count && <p className="note-count" aria-live="polite">{draft.length} / {max}</p>}
          </div>
          <button className="as-save" type="submit">{save}</button>
        </form>
        {/* Apple's iOS 26 keyboard (placeholder image): it rises with the sheet, which sits on top of it */}
        <div className="ios-kb" data-vaul-no-drag aria-hidden="true"><img src="/img/ios-keyboard.png" alt="" draggable={false} /></div>
      </div>
    </VaulSheet>
  )
}

/* Pick a delivery or pickup slot: the address sheet's pattern. Head (title, ✕), a today/tomorrow segment (its thumb
   slides; the list enters from the side the thumb moved to), then the hours. A pick shows its ✓ by the time (pops in,
   200 ms), then the sheet closes. The list shows 5.5 rows, so the cut row says "scroll". */
function SlotSheet({ open, title, slot, onPick, onClose }) {
  const [day, setDay] = useState(slot?.day || 'today')
  const [dir, setDir] = useState(1)
  const [entered, setEntered] = useState(false)
  const [fresh, setFresh] = useState(null)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) { setWasOpen(open); if (open) { setDay(slot?.day || 'today'); setEntered(false); setFresh(null) } }
  const switchTo = (d) => { if (d === day) return; setDir(d === 'tomorrow' ? 1 : -1); setEntered(true); setDay(d) }
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const pick = (h) => { setFresh(`${day}-${h}`); timer.current = setTimeout(() => onPick({ day, h }), 260) } // let the ✓ land, then close
  return (
    <VaulSheet open={open} onClose={onClose} className="slot-sheet v2s" label={title}>
      <div className="as-head">
        <h2 className="as-title">{title}</h2>
        <button className="as-close" onClick={onClose} aria-label="დახურვა">
          <span><I.CloseRound width="18" height="18" strokeWidth="2.67" aria-hidden="true" /></span>
        </button>
      </div>
      <div className="as-seg" role="tablist" aria-label="დღე">
        <span className="as-thumb" style={{ transform: day === 'tomorrow' ? 'translateX(100%)' : 'none' }} />
        {DAYS.map((d) => (
          <button key={d.id} role="tab" aria-selected={day === d.id} className={day === d.id ? 'on' : ''} onClick={() => switchTo(d.id)}>{d.name}</button>
        ))}
      </div>
      <div className={`as-list slot-list ${entered ? 'as-enter' : ''}`} key={day} style={{ '--dir': dir }} role="radiogroup" aria-label={title}>
        {hours(DAYS.find((d) => d.id === day).from).map((h) => {
          const on = fresh ? fresh === `${day}-${h}` : slot?.day === day && slot?.h === h
          return (
            <button key={h} className={`as-row ${on ? 'on' : ''}`} role="radio" aria-checked={on} onClick={() => pick(h)}>
              <span className="as-txt"><span className="as-line"><b>{slotTime(h)}</b>{on && <I.Check className={`as-check ${fresh ? 'fresh' : ''}`} width="18" height="18" aria-hidden="true" />}</span></span>
            </button>
          )
        })}
      </div>
    </VaulSheet>
  )
}

export default function Checkout({ onBack, onDone }) {
  const { cart, place, setPlace, addrDetails, openAddresses, openLoyalty, cardLinked } = useApp()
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
  const [sheet, setSheet] = useState(null) // 'note' | 'promo' | 'slot'
  const [cards, setCards] = useState([{ id: 'card', name: '•••• 4242', Icon: I.CardIc }]) // saved cards; the add-card sheet adds to them
  const [slot, setSlot] = useState(null) // { day, h } once one is picked; kept when you go back to now
  const [promo, setPromo] = useState('')
  const [paying, setPaying] = useState(false)
  const [picked, setPicked] = useState(false) // a card was chosen this visit: its ✓ pops in
  const [scrolled, setScrolled] = useState(false) // header shadow once content slides under it (cart, search)

  const feeWaived = freeDelivery || zoge
  const fee = pickup || feeWaived ? 0 : DELIVERY_FEE
  const off = promo ? Math.min(PROMO_OFF, subtotal) : 0
  const total = subtotal + fee - off
  const points = Math.round(total * 10)

  // Switching to pickup and back keeps the address you had.
  const lastDelivery = useRef(pickup ? 'home' : place.id)
  const setMode = (m) => {
    if (m === place.mode) return
    if (m === 'pickup') { lastDelivery.current = place.id; setPlace({ mode: 'pickup', id: STORES[0].id }) }
    else setPlace({ mode: 'delivery', id: lastDelivery.current })
  }

  const eta = pickup ? '15 წუთში' : label.detail.replace('წუთი', 'წუთში')

  // Pay: the button holds a short processing beat (a spinner where its label was), then the order is placed.
  // Taps during the beat do nothing.
  const payTimer = useRef(0)
  useEffect(() => () => clearTimeout(payTimer.current), [])
  const payNow = () => {
    if (paying) return
    setPaying(true)
    payTimer.current = setTimeout(() => setPlaced(true), PAY_BEAT)
  }
  const choose = (set) => (id) => { setPicked(true); set(id) }
  const linkedAtOpen = useRef(cardLinked) // the ✓ pops only when the card is linked during this visit

  if (placed) {
    return (
      <div className="screen ck">
        {/* A rare moment, so it gets a staged entrance: circle, then the ✓ draws, then title, text, receipt and button 100 ms apart */}
        <div className="ck-done">
          <span className="ck-done-ic">
            <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <h2>შეკვეთა მიღებულია</h2>
          <p>{when === 'later' ? `${pickup ? 'წასაღებად' : 'მოგიტანთ'}: ${slotLabel(slot)}` : pickup ? `მზად იქნება ${eta}` : `მოგიტანთ ${eta}`}</p>
          {/* What just happened, the summary's way: labels in the secondary colour, values in text; the amount is the one bold.
              Where (with the courier details or the store's hours), how it was paid, the total, and the points if linked. */}
          <dl className="ck-receipt">
            <div>
              <dt>{pickup ? 'მაღაზია' : 'მისამართი'}</dt>
              <dd>{pickup ? store.street : label.street}<small>{pickup ? store.hours : detailLine(details)}</small></dd>
            </div>
            <div><dt>გადახდა</dt><dd>{pay === 'apple' ? 'Apple Pay' : cards.find((c) => c.id === pay)?.name}</dd></div>
            <div><dt>გადახდილია</dt><dd className="amount">{fmt(total)}</dd></div>
            {cardLinked && <div><dt>2x2 ბარათი</dt><dd className="points">+{points} ქულა</dd></div>}
          </dl>
          <button className="btn-soft" onClick={onDone}>მთავარზე დაბრუნება</button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen ck">
      <header className={`ck-top ${scrolled ? 'scrolled' : ''}`}>
        <button className="ck-back" onClick={onBack} aria-label="უკან"><I.Back width="24" height="24" /></button>
        {/* Same words as the cart button that opens it */}
        <h1>შეკვეთის გაფორმება</h1>
      </header>

      <div className="scroll ck-scroll" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}>
        {/* Delivery or pickup: the address sheet's control as it is. Time lives under როდის?, price in the total (Wolt). */}
        <div className="as-seg ck-seg" role="tablist" aria-label="მიღების გზა">
          <span className="as-thumb" style={{ transform: pickup ? 'translateX(100%)' : 'none' }} />
          <button role="tab" aria-selected={!pickup} className={!pickup ? 'on' : ''} onClick={() => setMode('delivery')}>მიტანა</button>
          <button role="tab" aria-selected={pickup} className={pickup ? 'on' : ''} onClick={() => setMode('pickup')}>ჩემით წაღება</button>
        </div>

        {/* Where: the full address the courier needs (Wolt), or the store */}
        <button className="as-row ck-row" onClick={openAddresses}>
          <span className="ck-ic"><Swap k={pickup} align="start">{pickup ? <I.StoreLine /> : <I.PinRound width="24" height="24" />}</Swap></span>
          <Swap k={pickup ? 'store' : place.id} align="start">
            <span className="as-txt">
              <span className="as-line"><b>{pickup ? store.street : label.street}</b></span>
              <span className="as-sub">{pickup ? `${store.dist} · ${store.hours}` : detailLine(details) || 'დაამატე სადარბაზო, სართული, ბინა'}</span>
            </span>
          </Swap>
          <I.ChevronRight className="ck-chev" width="20" height="20" aria-hidden="true" />
        </button>
        <Collapse open={!pickup}>
            <label className="as-row as-static ck-row">
              <span className="ck-ic"><I.Door /></span>
              <span className="as-txt"><span className="as-line"><b>კართან დატოვება</b></span></span>
              <input type="checkbox" className="ck-switch" checked={door} onChange={(e) => setDoor(e.target.checked)} />
            </label>
            {/* Note: a row that opens its own sheet (Wolt). Once written, the row shows it. */}
            <button className="as-row ck-row" onClick={() => setSheet('note')}>
              <span className="ck-ic"><I.ChatRound /></span>
              <span className="as-txt">
                <span className="as-line"><b>კომენტარი კურიერისთვის</b></span>
                {note && <span className="as-sub">{note}</span>}
              </span>
              <I.ChevronRight className="ck-chev" width="20" height="20" aria-hidden="true" />
            </button>
        </Collapse>

        {/* When (Wolt): now is the default, schedule is the override. Scheduling opens the slot sheet; a pick selects it. */}
        <SectionHead title="როდის?" />
        <div className="ck-cards" role="radiogroup" aria-label="როდის?">
          {[['now', 'ახლავე', pickup ? `მზად იქნება ${eta}` : eta], ['later', 'დაგეგმვა', slot ? slotLabel(slot) : 'აირჩიე დრო']].map(([id, name, sub]) => (
            <button key={id} role="radio" aria-checked={when === id} className={`ck-card ${when === id ? 'on' : ''}`} onClick={() => (id === 'later' ? setSheet('slot') : choose(setWhen)(id))}>
              <b>{name}</b><Swap k={sub} align="start"><span>{sub}</span></Swap>
              {when === id && <CardCheck fresh={picked} />}
            </button>
          ))}
        </div>

        {/* Benefits (Wolt's "Offers and savings"): 2x2 points and promo. Zoge+ sits by the fee it removes, below. */}
        <SectionHead title="შეღავათები" />
        {/* 2x2, led by the green card people carry. Two states:
            not linked: the action is named, "გააქტიურე", and opens the loyalty prompt (კი links the card);
            linked: the points this order earns, and a ✓ by the name (the address sheet's rule: state by the name, the right
            slot only for an action). No chevron: this row doesn't open a page. Row height stays, so nothing moves. */}
        <div className="as-row as-static ck-row ck-info">
          <span className="ck-ic"><img className="ck-brand" src="/img/2x2_card.png" alt="" draggable="false" /></span>
          <span className="as-txt">
            <span className="as-line">
              <b>2x2 ბარათი</b>
              {cardLinked && <I.Check className={`as-check ${linkedAtOpen.current ? '' : 'fresh'}`} width="16" height="16" aria-label="დაკავშირებულია" />}
            </span>
            <Swap k={`${cardLinked}-${points}`} align="start">
              <span className="as-sub">{cardLinked ? `+${points} ქულა ამ შეკვეთით` : `მიიღე +${points} ქულა`}</span>
            </Swap>
          </span>
          <Swap k={cardLinked}>
            {cardLinked ? <span /> : <button className="ck-activate" onClick={openLoyalty}>გააქტიურე</button>}
          </Swap>
        </div>
        <button className="as-row ck-row" onClick={() => setSheet('promo')}>
          <span className="ck-ic"><I.Ticket /></span>
          <span className="as-txt">
            <span className="as-line"><b>პრომო კოდი</b></span>
            {promo && <span className="as-sub">{promo} · −{fmt(off)}</span>}
          </span>
          <I.ChevronRight className="ck-chev" width="20" height="20" aria-hidden="true" />
        </button>

        {/* How to pay, right above the total and the button (Bolt). Adding a card is an action, so it looks like one. */}
        <SectionHead title="გადახდა" />
        {/* Three tiles fit one row; a fourth (an added card) makes it two per row. Every tile is 72 high. */}
        <div className={`ck-cards pay ${cards.length === 1 ? 'three' : ''}`} role="radiogroup" aria-label="გადახდა">
          {[PAY[0], ...cards].map(({ id, name, Icon }) => (
            <button key={id} role="radio" aria-checked={pay === id} className={`ck-card ${pay === id ? 'on' : ''}`} onClick={() => choose(setPay)(id)}>
              <Icon width="24" height="24" aria-hidden="true" /><b>{name}</b>
              {pay === id && <CardCheck fresh={picked} />}
            </button>
          ))}
          <button className="ck-card ck-card-new" onClick={() => setSheet('card')}><I.Plus width="24" height="24" aria-hidden="true" /><b>ბარათი</b></button>
        </div>

        {/* The breakdown, its own section so it doesn't read as part of payment. The total itself is pinned above the button. */}
        <SectionHead title="ჯამი" />
        <div className="vc-sum ck-sum">
          <div className="vc-sum-row">
            <span>{ids.length} პროდუქტი</span>
            <span className="ck-fee">
              {before - subtotal > 0.004 && <s className="num">{fmt(before)}</s>}
              <span className="num">{fmt(subtotal)}</span>
            </span>
          </div>
          <Collapse open={!!promo}>
            <div className="vc-sum-row">
              <span>პრომო კოდი</span>
              <span className="num free">−{fmt(off || PROMO_OFF)}</span>
            </div>
          </Collapse>
          <Collapse open={!pickup}>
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
          </Collapse>
        </div>
      </div>

      {/* Pinned: the total, always on screen, then the one button (Wolt) */}
      <div className="ck-cta">
        <div className="ck-total"><span className="ck-total-label">სულ</span><Swap k={fmt(total)}><span className="num">{fmt(total)}</span></Swap></div>
        {/* One button: switching the card crossfades its colour and label instead of swapping buttons */}
        <button className={`btn-solid ck-pay ${pay === 'apple' ? 'apple' : 'card'}`} onClick={payNow} aria-busy={paying || undefined}
          aria-label={paying ? 'მუშავდება' : pay === 'apple' ? `Apple Pay, ${fmt(total)}` : `გადახდა, ${fmt(total)}`}>
          <Swap k={paying ? 'busy' : pay === 'apple' ? 'apple' : 'card'} align="center">
            {paying ? <span className="ck-spin" /> : pay === 'apple' ? <span className="ck-pay-apple"><I.Apple width="20" height="20" /> Pay</span> : <span>გადახდა</span>}
          </Swap>
        </button>
      </div>

      <SlotSheet open={sheet === 'slot'} title={pickup ? 'წაღების დრო' : 'მიტანის დრო'} slot={slot} onClose={() => setSheet(null)}
        onPick={(s) => { setSlot(s); setPicked(true); setWhen('later'); setSheet(null) }} />
      <FieldSheet open={sheet === 'note'} title="კომენტარი კურიერისთვის" value={note} placeholder="მაგ. დარეკე მისვლისას" max={NOTE_MAX} count save="შენახვა"
        onClose={() => setSheet(null)} onSave={(v) => { setNote(v); setSheet(null) }} />
      <CardSheet open={sheet === 'card'} onClose={() => setSheet(null)} onSave={(last4) => {
        const id = `card-${last4}`
        setCards((c) => (c.some((x) => x.id === id) ? c : [...c, { id, name: `•••• ${last4}`, Icon: I.CardIc }]))
        setPicked(true); setPay(id); setSheet(null)
      }} />
      <FieldSheet open={sheet === 'promo'} title="პრომო კოდი" value={promo} placeholder="მაგ. NABIJI" max={20} save="გამოყენება"
        inputProps={{ autoCapitalize: 'characters', spellCheck: false }}
        onClose={() => setSheet(null)} onSave={(v) => { setPromo(v.toUpperCase()); setSheet(null) }} />
    </div>
  )
}
