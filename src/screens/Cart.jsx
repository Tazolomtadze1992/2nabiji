import { useEffect, useRef, useState } from 'react'
import { useApp } from '../ctx'
import { products, all, fmt, fmt2, DELIVERY_FEE, FREE_FROM, qtyLabel, stepOf } from '../data'
import { ProductRow, SectionHead } from '../components'
import * as I from '../icons'
import '../cart.css'

const EXIT_MS = 220

function Line({ id, qty, leaving, add, dec, flags }) {
  const p = products[id]
  const last = qty <= stepOf(p, flags)
  return (
    <div className={`ci ${leaving ? 'out' : ''}`} aria-hidden={leaving || undefined}>
      <div className="ci-in">
        <div className="ci-row">
          <div className="ci-img"><img src={p.img} alt="" draggable="false" /></div>
          <div className="ci-main">
            <div className="ci-name">{p.name}{p.size && ` ${p.size}`}</div>
            <div className="ci-unit">
              <span className={p.old ? 'now red' : 'now'}>{fmt(p.price)}</span>
              {p.old && <span className="old">{fmt(p.old)}</span>}
            </div>
          </div>
          <div className="ci-side">
            <div className="ci-total">{fmt2(p.price * qty)}</div>
            <div className="ci-step">
              <button onClick={() => dec(id)} disabled={leaving} aria-label={last ? 'წაშლა' : 'მოკლება'}>
                {last ? <I.Trash width="17" height="17" /> : <I.Minus />}
              </button>
              <span className="ci-qty">{qtyLabel(p, qty, flags)}</span>
              <button onClick={() => add(id)} disabled={leaving} aria-label="დამატება"><I.Plus /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* List, exits, suggestions and totals: shared by both carts. */
function useCart(cart, flags, pool = 6) {
  const ids = Object.keys(cart).filter((id) => cart[id] > 0 && products[id])

  // Keep removed rows mounted for the exit transition.
  const [shown, setShown] = useState(ids)
  const lastQty = useRef({})
  ids.forEach((id) => { lastQty.current[id] = cart[id] })
  const list = [...shown, ...ids.filter((id) => !shown.includes(id))]
  const hasGone = list.some((id) => !cart[id])

  useEffect(() => {
    setShown((prev) => {
      const next = [...prev, ...ids.filter((id) => !prev.includes(id))]
      return next.length === prev.length ? prev : next
    })
    if (!hasGone) return
    const t = setTimeout(() => setShown((s) => s.filter((id) => cart[id] > 0)), EXIT_MS + 20)
    return () => clearTimeout(t)
  }, [cart]) // eslint-disable-line react-hooks/exhaustive-deps

  // Suggestions are fixed for the visit so the row doesn't reshuffle while adding.
  const [suggest] = useState(() =>
    all.filter((p) => !cart[p.id] && !p.oos).sort((a, b) => (b.old ? 1 : 0) - (a.old ? 1 : 0)).slice(0, pool)
  )

  const subtotal = ids.reduce((s, id) => s + products[id].price * cart[id], 0)
  const freeDelivery = Math.round(subtotal * 100) >= FREE_FROM * 100
  const fee = freeDelivery ? 0 : DELIVERY_FEE
  const total = subtotal + fee
  const zoge = !!flags?.zoge && !freeDelivery
  return { ids, list, lastQty, suggest, subtotal, freeDelivery, fee, total, zoge }
}

export default function Cart() {
  const { flags } = useApp()
  return flags.visual ? <CartV2 /> : <CartBefore />
}

function CartBefore() {
  const { cart, add, dec, flags, openZoge, setTab } = useApp()
  const { ids, list, lastQty, suggest, subtotal, freeDelivery, fee, total, zoge } = useCart(cart, flags)

  if (list.length === 0) {
    return (
      <div className="screen cart">
        <div className="cart-title">კალათა</div>
        <div className="scroll">
          <div className="empty cart-empty fade-in">
            <span className="cart-empty-ic"><I.Cart width="40" height="40" /></span>
            <div className="empty-title">კალათა ცარიელია</div>
            <div className="empty-sub">დაამატე პროდუქტები</div>
            <button className="cart-btn" onClick={() => setTab('home')}>პროდუქტების ნახვა</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="screen cart">
      <div className="cart-title">კალათა</div>
      <div className="scroll cart-scroll">
        <div className="cart-delivery">
          <span className="circle-ic green"><I.Scooter /></span>
          <span className="addr-text">
            <span className="addr-line"><span className="ellip">8 Zurab Avalishvili St</span></span>
            <span className="addr-sub">მიტანა - <b>34 წუთი</b></span>
          </span>
        </div>

        <div className="cart-card cart-items">
          {list.map((id) => (
            <Line key={id} id={id} qty={cart[id] || lastQty.current[id] || 1} leaving={!cart[id]} add={add} dec={dec} flags={flags} />
          ))}
        </div>

        <div className={`zoge-wrap ${zoge ? 'on' : ''}`} aria-hidden={!zoge}>
          <div className="zoge-clip">
            <div className="zoge-up">
              <div className="zoge-top">
                <img className="zoge-pill" src="/img/zoge_pill.jpg" alt="ზოგე+" draggable="false" />
                <div className="zoge-text">
                  <div className="zoge-h">ზოგე+-ით ეს მიტანა <b>უფასო</b> იქნებოდა</div>
                  <div className="zoge-s">დაზოგე {fmt2(DELIVERY_FEE)} ამ შეკვეთაზე · პირველი თვე უფასოდ</div>
                </div>
              </div>
              <button className="zoge-cta" onClick={openZoge} tabIndex={zoge ? 0 : -1}>
                სცადე უფასოდ <I.ChevronRight width="15" height="15" />
              </button>
            </div>
          </div>
        </div>

        <div className="cart-card cart-sum">
          <div className="sum-row">
            <span>პროდუქტები</span>
            <span className="num">{fmt2(subtotal)}</span>
          </div>
          <div className="sum-row">
            <span>მიტანის საფასური</span>
            <span className="sum-fee">
              <span className={`zoge-hint ${zoge ? 'on' : ''}`} aria-hidden={!zoge}>ზოგე+-ით 0&nbsp;₾</span>
              <span className={`num ${freeDelivery ? 'free' : ''}`}>{freeDelivery ? 'უფასო' : fmt2(fee)}</span>
            </span>
          </div>
          <div className="sum-row sum-total">
            <span>სულ</span>
            <span className="num">{fmt2(total)}</span>
          </div>
        </div>

        {suggest.length > 0 && (
          <>
            <h2 className="sec-title">შეიძლება მოგეწონოს</h2>
            <ProductRow items={suggest} />
          </>
        )}
      </div>

      <div className="cart-cta">
        <button className="cart-btn" disabled={ids.length === 0}>
          შეკვეთის გაფორმება · <span className="num">{fmt2(total)}</span>
        </button>
      </div>
    </div>
  )
}

/* ---------- Polished cart (visual polish on) ----------
   One white surface: rows instead of bordered cards, photos on grey tiles, sizes and colours from the .v2 tokens.
   Each row shows one price, the line total, so there's no extra grey line; the stepper shows the quantity. */

const UNDO_MS = 5000

function LineV2({ id, qty, leaving, add, dec, flags }) {
  const p = products[id]
  const last = qty <= stepOf(p, flags)
  return (
    <div className={`ci ${leaving ? 'out' : ''}`} aria-hidden={leaving || undefined}>
      <div className="ci-in">
        <div className="vc-row">
          <span className="vc-tile"><img src={p.img} alt="" draggable="false" /></span>
          <div className="vc-main">
            <div className="vc-name">{p.name}{p.size && ` ${p.size}`}</div>
            <div className="vc-price">
              <span className={p.old ? 'now red' : 'now'}>{fmt(p.price * qty)}</span>
              {p.old && <span className="old">{fmt(p.old * qty)}</span>}
            </div>
          </div>
          <div className="vc-step">
            <button onClick={() => dec(id)} disabled={leaving} aria-label={last ? 'წაშლა' : 'მოკლება'}>
              {last ? <I.Trash width="18" height="18" /> : <I.Minus />}
            </button>
            <span className="vc-qty">{qtyLabel(p, qty, flags)}</span>
            <button onClick={() => add(id)} disabled={leaving} aria-label="დამატება"><I.Plus /></button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* One line docked above the checkout button, one amount: how much more until delivery is free (Bolt), on the
   same track as the bar on Home. The fee itself first shows at checkout, so the button matches the tab's badge. */
function DeliveryLine({ subtotal, done }) {
  const left = Math.max(0, FREE_FROM - subtotal)
  return (
    <div className={`vc-dock ${done ? 'done' : ''}`}>
      <div className="vc-dock-text">
        {done
          ? <><I.Check width="16" height="16" /> მიტანა უფასოა</>
          : <>კიდევ <b>{fmt(left)}</b> და მიტანა უფასოა</>}
      </div>
      {!done && <span className="vc-track"><span style={{ transform: `scaleX(${Math.min(1, subtotal / FREE_FROM)})` }} /></span>}
    </div>
  )
}

function CartV2() {
  const { cart, add, dec, flags, setTab, openPage, replaceCart, openCheckout } = useApp()
  const { ids, list, lastQty, suggest, subtotal, freeDelivery } = useCart(cart, flags, 12)
  // Header shadow only once the list scrolls under it, as on Search.
  const [scrolled, setScrolled] = useState(false)

  // Clear is rare and can't be taken back by hand, so it's quiet, and it leaves an undo for a few seconds.
  const [undo, setUndo] = useState(null) // the cart before clearing
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  const clear = () => {
    setUndo(cart); replaceCart({})
    clearTimeout(timer.current); timer.current = setTimeout(() => setUndo(null), UNDO_MS)
  }
  const restore = () => { clearTimeout(timer.current); replaceCart(undo); setUndo(null) }

  // What the sale prices save on this order: the button shows the products' total before them, struck through (Wolt).
  // Products only, like the tab's badge; delivery is added at checkout.
  const saved = ids.reduce((s, id) => s + ((products[id].old || products[id].price) - products[id].price) * cart[id], 0)

  const empty = list.length === 0
  const forgot = 'რამე ხომ არ გავიწყდება?'

  return (
    <div className="screen cart vc">
      <div className={`vc-top ${scrolled && !empty ? 'scrolled' : ''}`}>
        <h1>კალათა</h1>
        {!empty && <button className="vc-clear" onClick={clear} aria-label="კალათის გასუფთავება"><I.Trash width="24" height="24" /></button>}
      </div>

      {empty ? (
        <div className="scroll">
          <div className="vc-empty fade-in">
            <span className="vc-empty-ic"><I.Cart width="40" height="40" /></span>
            <h2>კალათა ცარიელია</h2>
            <p>დაამატე პროდუქტები</p>
            <button className="btn-soft" onClick={() => setTab('home')}>პროდუქტების ნახვა</button>
          </div>
        </div>
      ) : (
        <div className="scroll vc-scroll" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}>
          <div className="vc-items">
            {list.map((id) => (
              <LineV2 key={id} id={id} qty={cart[id] || lastQty.current[id] || 1} leaving={!cart[id]} add={add} dec={dec} flags={flags} />
            ))}
          </div>

          {/* Suggestions sit right under the items, while people are still shopping (Wolt, Bolt) */}
          {suggest.length > 0 && (
            <section className="vc-sec">
              <SectionHead title={forgot} onAll={() => openPage({ title: forgot, items: suggest })} />
              <ProductRow items={suggest.slice(0, 6)} />
            </section>
          )}

        </div>
      )}

      {!empty && (
        <div className="vc-cta">
          {flags.zoge && <DeliveryLine subtotal={subtotal} done={freeDelivery} />}
          <button className="btn-solid vc-go" onClick={openCheckout}>
            <span>შეკვეთის გაფორმება</span>
            <span className="vc-go-sum">
              {saved > 0.004 && <s className="num">{fmt(subtotal + saved)}</s>}
              <span className="num">{fmt(subtotal)}</span>
            </span>
          </button>
        </div>
      )}

      {undo && (
        <div className="vc-toast" role="status">
          <span>კალათა გასუფთავდა</span>
          <button onClick={restore}>დაბრუნება</button>
        </div>
      )}
    </div>
  )
}
