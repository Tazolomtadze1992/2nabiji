import { useState } from 'react'
import '../profile.css'

export default function Zoge({ onBack }) {
  const [active, setActive] = useState(false)

  return (
    <div className="zoge-page">
      <div className="zg-hero">
        <img src="/img/zoge_hero.jpg" alt="" />
        <button type="button" className="zg-back" onClick={onBack} aria-label="უკან">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19 12H5.500M11 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="zg-sheet">
        <img className="zg-pill" src="/img/zoge_pill.jpg" alt="ზოგე+" />
        <h1 className="zg-title">
          გაიაქტიურე <span>ზოგე+</span>
          <br />
          უფასო მიტანის სერვისი
        </h1>

        <div className="zg-info">
          <img src="/img/wallet.jpg" alt="" />
          <p>ზოგე+ წევრები საშუალოდ<br />ზოგავენ <b>25 ₾</b>-ზე მეტს ყოველ თვე</p>
        </div>

        <p className="zg-trial">საცდელი პერიოდი <span>უფასოდ</span></p>

        <button
          type="button"
          className={'zg-cta' + (active ? ' zg-done' : '')}
          onClick={() => setActive(true)}
          aria-disabled={active}
        >
          {active && (
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {active ? 'ზოგე+ გააქტიურებულია' : 'გააქტიურე ზოგე+'}
        </button>
      </div>
    </div>
  )
}
