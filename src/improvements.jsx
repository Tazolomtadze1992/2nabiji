import { useEffect, useState } from 'react'
import { usePresence } from './overlays'
import * as I from './icons'
import { fmt, FREE_FROM } from './data'

/* Improvement 1a: the address mismatch stops being a blocking modal over the loading skeleton.
   Three treatments, switchable in the DialKit panel ("Location banner"):
   now    - inline strip under the header (first version)
   header - no banner; the address's own sub-line carries the warning (LocationBanner renders nothing)
   card   - quiet grey card in the card system, a question and one action */
export function LocationBanner({ open, variant = 'now', onChange, onClose }) {
  const [mounted, shown] = usePresence(open && (variant === 'now' || variant === 'card'), 260)
  if (!mounted) return null
  if (variant === 'card') {
    return (
      <div className={`loc-banner card ${shown ? 'in' : ''}`}>
        <div className="loc-inner">
          <span className="loc-ic"><I.PinRound width="20" height="20" /></span>
          <span className="loc-copy">
            <b>მიტანა ამ მისამართზე?</b>
            <span>შენ ახლა სხვა ადგილას ხარ</span>
          </span>
          <button className="loc-change" onClick={onChange}>შეცვლა</button>
        </div>
      </div>
    )
  }
  return (
    <div className={`loc-banner ${shown ? 'in' : ''}`}>
      <div className="loc-inner">
        <span className="loc-ic"><I.PinRound width="18" height="18" /></span>
        <span className="loc-text">ლოკაცია არ ემთხვევა მისამართს</span>
        <button className="loc-change" onClick={onChange}>შეცვლა</button>
        <button className="loc-x" onClick={onClose} aria-label="დახურვა"><I.Close width="16" height="16" /></button>
      </div>
    </div>
  )
}

/* Improvement 1b: the loyalty ask moves to the first add-to-cart, framed as what you'd earn.
   Non-blocking card above the tab bar; auto-hides. */
export function PointsNudge({ stamp, points, onActivate, onClose }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!stamp) { setOpen(false); return }
    setOpen(true)
    const t = setTimeout(() => setOpen(false), 7000)
    return () => clearTimeout(t)
  }, [stamp])
  const [mounted, shown] = usePresence(open, 300)
  if (!mounted) return null
  return (
    <div className={`nudge ${shown ? 'in' : ''}`} role="status">
      <img src="/img/gift_green.jpg" alt="" />
      <div className="nudge-text">
        <b>ამ შეკვეთით დააგროვებდი {points} ქულას</b>
        <span>გაიაქტიურე ლოიალური 2x2 ბარათი</span>
      </div>
      <button className="nudge-cta" onClick={onActivate}>გააქტიურება</button>
      <button className="nudge-x" onClick={() => { setOpen(false); onClose() }} aria-label="დახურვა"><I.Close width="14" height="14" /></button>
    </div>
  )
}

/* Improvement 3b: delivery cost in context. A slim bar above the tab bar turns the fee into a goal
   ("42.10₾ more and delivery is free"); tapping it opens the cart.
   Variants (DialKit "Delivery bar"): dock = A, docked to the tab bar with a real progress track and the goal;
   mini = C, docked text plus a hairline; float = the first try, a card floating over the content.
   B ("ring") has no bar at all: the progress is a ring on the cart tab (TabBar). */
export function DeliveryBar({ show, total, onOpen, variant = 'dock' }) {
  const [mounted, shown] = usePresence(show, 260)
  if (!mounted) return null
  const left = Math.max(0, FREE_FROM - total)
  const done = left < 0.005
  const progress = Math.min(1, total / FREE_FROM)
  if (variant === 'dock' || variant === 'mini') {
    return (
      <button className={`dbar dock ${variant} ${shown ? 'in' : ''} ${done ? 'done' : ''}`} onClick={onOpen}>
        <span className="dock-row">
          <span className="dock-text">
            {done ? <><I.Check width="15" height="15" /> მიტანა უფასოა</> : <>კიდევ <b>{fmt(left)}</b> და მიტანა უფასოა</>}
          </span>
          {variant === 'dock' && !done && <span className="dock-goal">{FREE_FROM}&nbsp;₾</span>}
        </span>
        <span className="dock-track"><span style={{ transform: `scaleX(${progress})` }} /></span>
      </button>
    )
  }
  return (
    <button className={`dbar ${shown ? 'in' : ''} ${done ? 'done' : ''}`} onClick={onOpen}>
      <span className="dbar-ic"><I.Scooter width="18" height="18" /></span>
      <span className="dbar-text">
        {done ? <b>მიტანა უფასოა</b> : <>კიდევ <b>{fmt(left)}</b> და მიტანა უფასოა</>}
      </span>
      <I.ChevronRight width="16" height="16" />
      <span className="dbar-track"><span style={{ transform: `scaleX(${Math.min(1, total / FREE_FROM)})` }} /></span>
    </button>
  )
}
