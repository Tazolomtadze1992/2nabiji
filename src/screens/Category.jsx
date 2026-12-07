import { useState, useEffect, useRef } from 'react'
import { ProductCard, RecipeCard, Row } from '../components'
import { tabsFor, catById } from '../data'
import * as I from '../icons'

/* Pushed page: back, title (with category switcher), sub-tabs, product grid. Frames 43 and 50. */
export default function Category({ catId, title, items, recipes, onBack, onAdd, onPickCategory }) {
  const tabs = catId ? tabsFor(catId) : null
  const [tab, setTab] = useState(0)
  const scrollRef = useRef(null)
  useEffect(() => { setTab(0); scrollRef.current?.scrollTo(0, 0) }, [catId])

  const name = catId ? catById(catId).name : title
  const [tabName, list] = tabs ? tabs[tab] : [null, items]

  return (
    <div className="screen">
      <header className="page-head">
        <button className="circle-ic" onClick={onBack} aria-label="უკან"><I.Back /></button>
        {catId ? (
          <button className="page-title" onClick={onPickCategory}>{name} <I.ChevronDown /></button>
        ) : (
          <div className="page-title">{name}</div>
        )}
        <span style={{ width: 33 }} />
      </header>
      {tabs && tabs.length > 1 && (
        <Row className="subtabs">
          {tabs.map(([t], i) => (
            <button key={t} className={i === tab ? 'on' : ''} onClick={() => { setTab(i); scrollRef.current?.scrollTo(0, 0) }}>{t}</button>
          ))}
        </Row>
      )}
      <div className="scroll" ref={scrollRef}>
        {tabName && <h2 className="sec-title cat-sec">{tabName}</h2>}
        {recipes ? (
          <div className="recipe-grid fade-in">
            {list.map((r) => <RecipeCard key={r.id} r={r} />)}
          </div>
        ) : list.length ? (
          <div className="grid3 cat-grid3 fade-in" key={tab}>
            {list.map((p) => <ProductCard key={p.id} p={p} onAdd={onAdd} />)}
          </div>
        ) : (
          <div className="empty small fade-in" key={'e' + tab}>
            <I.Search size={44} className="empty-ic" />
            <div className="empty-title">პროდუქტები ჯერ არ არის</div>
            <div className="empty-sub">ამ ქვეკატეგორიაში პროდუქტები მალე დაემატება</div>
          </div>
        )}
      </div>
    </div>
  )
}
