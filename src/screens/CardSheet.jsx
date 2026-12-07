import { useEffect, useRef, useState } from 'react'
import { VaulSheet } from '../overlays'
import * as I from '../icons'

/* ---------- Add a card (checkout) ----------
   The note sheet's pattern: head (title, ✕), the fields, the save button, and the keyboard the fields ask for. Card
   fields ask for the iOS number pad, so that's what rises with the sheet (drawn in CSS; its keys type into the field
   that has focus). A prototype: it takes any digits and keeps only the last four. Browser autofill is off on purpose. */

const MAX = { number: 16, exp: 4, cvc: 3 }
const NEXT = { number: 'exp', exp: 'cvc' }
const PREV = { exp: 'number', cvc: 'exp' }
const digits = (v, n) => v.replace(/\D/g, '').slice(0, n)
const show = {
  number: (d) => d.replace(/(\d{4})(?=\d)/g, '$1 '), // 1234 5678 …
  exp: (d) => (d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d), // MM/YY
  cvc: (d) => d,
}
const PAD = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], null, ['0', ''], 'del']
const EMPTY = { number: '', exp: '', cvc: '' }

export default function CardSheet({ open, onSave, onClose }) {
  const [v, setV] = useState(EMPTY)
  const [activeField, setActive] = useState('number')
  const number = useRef(null)
  const exp = useRef(null)
  const cvc = useRef(null)
  const refs = { number, exp, cvc }
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) { setWasOpen(open); if (open) { setV(EMPTY); setActive('number') } }
  // Caret in once the sheet lands (after the 350 ms slide); preventScroll so the phone frame doesn't scroll under it
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => number.current?.focus({ preventScroll: true }), 360)
    return () => clearTimeout(t)
  }, [open])

  const focus = (name) => refs[name].current?.focus({ preventScroll: true })
  // A full field hands the caret to the next one, as card forms do
  const set = (name, d) => {
    setV((o) => ({ ...o, [name]: d }))
    if (d.length === MAX[name] && NEXT[name]) focus(NEXT[name])
  }
  const press = (k) => {
    // The pad types where the caret is: read it from the DOM, as a hand-off focus may not have fired onFocus yet
    const active = Object.keys(refs).find((n) => refs[n].current === document.activeElement) || activeField
    const cur = v[active]
    if (k === 'del') {
      if (!cur && PREV[active]) { const p = PREV[active]; focus(p); setV((o) => ({ ...o, [p]: o[p].slice(0, -1) })); return } // back into the previous field
      set(active, cur.slice(0, -1))
    } else set(active, digits(cur + k, MAX[active]))
  }
  const done = v.number.length === MAX.number && v.exp.length === MAX.exp && v.cvc.length === MAX.cvc
  // A press anywhere but a field keeps the caret where it is, so the pad stays up (buttons still click)
  const keepFocus = (e) => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault() }

  const field = (name, placeholder, label) => (
    <div className="ck-field">
      <input ref={refs[name]} value={show[name](v[name])} onChange={(e) => set(name, digits(e.target.value, MAX[name]))} onFocus={() => setActive(name)}
        inputMode="numeric" placeholder={placeholder} aria-label={label} autoComplete="off" spellCheck="false" />
    </div>
  )

  return (
    <VaulSheet open={open} onClose={onClose} className="note-sheet card-sheet v2s" label="ახალი ბარათი">
      <div className="note-wrap" onMouseDown={keepFocus}>
        <div className="as-head">
          <h2 className="as-title">ახალი ბარათი</h2>
          <button className="as-close" onClick={onClose} aria-label="დახურვა">
            <span><I.CloseRound width="18" height="18" strokeWidth="2.67" aria-hidden="true" /></span>
          </button>
        </div>
        <form className="as-form" onSubmit={(e) => { e.preventDefault(); if (done) onSave(v.number.slice(-4)) }}>
          <div className="note-body card-fields" data-vaul-no-drag>
            {field('number', 'ბარათის ნომერი', 'ბარათის ნომერი')}
            <div className="card-row">
              {field('exp', 'MM/YY', 'ვადა')}
              {field('cvc', 'CVC', 'CVC')}
            </div>
          </div>
          <button className="as-save" type="submit" disabled={!done}>შენახვა</button>
        </form>
        {/* The iOS number pad: grey sheet, white keys with their letters, no key behind 0's neighbours */}
        <div className="ios-pad" data-vaul-no-drag aria-hidden="true">
          {PAD.map((k, i) => k === null ? <span key={i} /> : k === 'del' ? (
            <button key={i} type="button" tabIndex={-1} className="pad-del" onClick={() => press('del')}>
              <svg width="24" height="20" viewBox="0 0 26 22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"><path d="M8.6 3.5h13.2a2.2 2.2 0 0 1 2.2 2.2v10.6a2.2 2.2 0 0 1-2.2 2.2H8.6L2 11Z" /><path d="m11.4 7.6 6.8 6.8m0-6.8-6.8 6.8" /></svg>
            </button>
          ) : (
            <button key={i} type="button" tabIndex={-1} className="pad-key" onClick={() => press(k[0])}>
              <b>{k[0]}</b>{k[1] && <small>{k[1]}</small>}
            </button>
          ))}
        </div>
      </div>
    </VaulSheet>
  )
}
