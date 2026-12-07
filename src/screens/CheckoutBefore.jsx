import { useState } from 'react'
import { useApp } from '../ctx'
import { products, DELIVERY_FEE, FREE_FROM, qtyLabel } from '../data'
import { BeforeAddress, rawPrice } from './Cart'
import * as I from '../icons'

/* ---------- Before: the live app's checkout ("ყიდვა"), as in the screenshots ----------
   Three white panels on grey: delivery (address, phone, comment, company), the whole cart again (qty boxes that look
   tappable but aren't), then loyalty yes/no ("არა" is the filled one), promo, Zoge+, the totals and, last, the payment
   method. Two buttons stay pinned the whole way: a card button that looks disabled, and Apple Pay. Phone number is
   made up. */

const two = (n) => `${n.toFixed(2)}₾` // the summary prints two decimals: 35.05₾, 0.00₾
const pad = (n) => String(n).padStart(2, '0')
const clock = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`
function windowFromNow() {
  const a = new Date(Date.now() + 42 * 60000)
  a.setMinutes(Math.ceil(a.getMinutes() / 5) * 5, 0, 0)
  return `მიტანა ${clock(a)}-${clock(new Date(a.getTime() + 10 * 60000))}`
}

export default function CheckoutBefore({ onBack, onDone }) {
  const { cart, flags, place, openAddresses, openZoge, openLoyalty, cardLinked } = useApp()
  const [phone, setPhone] = useState('599123456')
  const [company, setCompany] = useState(false)
  const [asked, setAsked] = useState(cardLinked)
  const [placed, setPlaced] = useState(false)
  const [when] = useState(windowFromNow)

  const ids = Object.keys(cart).filter((id) => cart[id] > 0 && products[id])
  const subtotal = ids.reduce((s, id) => s + products[id].price * cart[id], 0)
  const free = Math.round(subtotal * 100) >= FREE_FROM * 100
  const total = subtotal + (free ? 0 : DELIVERY_FEE)
  const saved = ids.reduce((s, id) => s + ((products[id].old || products[id].price) - products[id].price) * cart[id], 0) + (free ? DELIVERY_FEE : 0)
  const points = +(total * 1.24).toFixed(1)

  if (placed) {
    return (
      <div className="screen kb">
        <header className="cb-head"><span className="cb-round" style={{ background: 'none' }} /><h1>ყიდვა</h1><span className="cb-round" style={{ background: 'none' }} /></header>
        <div className="kb-done fade-in">
          <span className="kb-done-ic"><I.Check width="32" height="32" /></span>
          <h2>შეკვეთა მიღებულია</h2>
          <p>{when}</p>
          <button className="cb-go kb-done-btn" onClick={onDone}>მთავარზე დაბრუნება</button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen kb">
      <header className="cb-head">
        <button className="cb-round" onClick={onBack} aria-label="უკან"><I.Back /></button>
        <h1>ყიდვა</h1>
        <span className="cb-round" aria-hidden="true" style={{ background: 'none' }} />
      </header>

      <div className="kb-scroll">
        <section className="kb-panel kb-first">
          <BeforeAddress place={place} onClick={openAddresses} when={place?.mode === 'pickup' ? null : when} />
          <label className="kb-label" htmlFor="kb-phone">საკონტაქტო ნომერი</label>
          <input id="kb-phone" className="kb-input" value={phone} inputMode="tel" autoComplete="off" onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))} />
          <label className="kb-comment">
            <I.ChatRound width="24" height="24" aria-hidden="true" />
            <input placeholder="კომენტარი მაღაზიას" autoComplete="off" />
          </label>
          <label className="kb-check">
            <input type="checkbox" checked={company} onChange={(e) => setCompany(e.target.checked)} />
            <span className="kb-box" aria-hidden="true">{company && <I.Check width="16" height="16" />}</span>
            შეუკვეთე როგორც კომპანიამ
          </label>
        </section>

        <section className="kb-panel">
          <div className="kb-sec">
            <h2>კალათა</h2>
            <button className="cb-all" onClick={onBack}>კალათში დაბრუნება</button>
          </div>
          {ids.map((id) => {
            const p = products[id]
            return (
              <div className="cb-item" key={id}>
                <div className="cb-img"><img src={p.img} alt="" draggable="false" /></div>
                <div className="cb-main">
                  <div className="cb-name">{p.name}{p.size && ` ${p.size}`}</div>
                  <div className="cb-price">{rawPrice(p.price)}</div>
                </div>
                <span className="kb-qty">{qtyLabel(p, cart[id], flags)}</span>
              </div>
            )
          })}
        </section>

        <section className="kb-panel">
          {!asked && (
            <div className="cb-card kb-loyal">
              <div className="kb-loyal-top">
                <span className="kb-2x2">2x2</span>
                <span>გაიაქტიურე ლოიალური ბარათი და <em>მიიღეთ {points} ქულა</em></span>
              </div>
              <div className="kb-loyal-ask">
                <span>გაქვს ლოიალური ბარათი?</span>
                <button className="kb-yes" onClick={() => { setAsked(true); openLoyalty?.() }}>დიახ</button>
                <button className="kb-no" onClick={() => setAsked(true)}>არა</button>
              </div>
            </div>
          )}

          <button className="cb-card kb-promo">
            <span className="kb-promo-ic"><I.Ticket width="28" height="28" /></span>
            <span>პრომო კოდი</span>
            <I.ChevronRight width="24" height="24" />
          </button>

          <div className="kb-zoge">
            <img src="/img/zoge_pill.jpg" alt="ზოგე+" draggable="false" />
            <span>გაიაქტიურე ზოგე+ უფასო მიტანის სერვისი <em>გაიგე მეტი</em></span>
            <button className="kb-switch" role="switch" aria-checked="false" aria-label="ზოგე+" onClick={openZoge}><span /></button>
          </div>

          <p className="kb-fees">როგორ მუშაობს საკომისიოები
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="10" cy="10" r="8.2" /><path d="M10 9v5" strokeLinecap="round" /><circle cx="10" cy="6.2" r=".6" fill="currentColor" /></svg>
          </p>
          <div className="kb-row"><span>პროდუქტი</span><span>{two(subtotal)}</span></div>
          <div className="kb-row"><span>მიტანის საფასური</span>
            {free ? <span><s>{two(DELIVERY_FEE)}</s> <b>{two(0)}</b></span> : <span>{two(DELIVERY_FEE)}</span>}
          </div>
          <div className="kb-row kb-total"><span>ჯამი</span><span>{two(total)}</span></div>
          {saved > 0.004 && (
            <div className="kb-saved">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 12.6V4.8c0-.7.6-1.3 1.3-1.3h7.8l8 8a1.3 1.3 0 0 1 0 1.8l-7.4 7.4a1.3 1.3 0 0 1-1.8 0Z" /><circle cx="8" cy="8" r="1.4" /></svg>
              <span>დანაზოგი ამ შეკვეთაზე {rawPrice(saved)}</span>
              <I.ChevronRight width="20" height="20" />
            </div>
          )}
          <h2 className="kb-paytitle">გადახდის მეთოდი</h2>
        </section>
      </div>

      <div className="kb-pay">
        <button className="kb-card" aria-disabled="true">ბარათით გადახდა <I.CardIc width="24" height="24" /></button>
        <button className="kb-apple" onClick={() => setPlaced(true)} aria-label="Apple Pay"><I.Apple width="24" height="24" /> Pay</button>
      </div>
    </div>
  )
}
