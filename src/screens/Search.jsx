import { useState, useRef, useMemo } from 'react'
import { SectionHead, ProductRow, ProductCard } from '../components'
import { all, popular, categories, catOfProduct } from '../data'
import * as I from '../icons'
import { localScale } from '../scale'
import { useApp } from '../ctx'
import { smartSearch } from '../translit'
import '../search.css'

/* Recent search row: swipe (or drag) left to reveal the red delete action, as in the app. */
function RecentRow({ term, onPick, onDelete }) {
  const { flags } = useApp()
  const [x, setX] = useState(0)
  const [drag, setDrag] = useState(false)
  const st = useRef(null)
  const down = (e) => { st.current = { sx: e.clientX, x0: x, moved: false, k: localScale(e.currentTarget) }; e.currentTarget.setPointerCapture(e.pointerId); setDrag(true) }
  const move = (e) => {
    if (!st.current) return
    const dx = (e.clientX - st.current.sx) / st.current.k
    if (Math.abs(dx) > 4) st.current.moved = true
    setX(Math.max(-72, Math.min(0, st.current.x0 + dx)))
  }
  const up = () => {
    if (!st.current) return
    const moved = st.current.moved
    st.current = null
    setDrag(false)
    setX((v) => (v < -36 ? -64 : 0))
    if (!moved) onPick(term)
  }
  return (
    <div className={`recent-row ${x < 0 ? 'open' : ''}`}>
      <button className="recent-del" onClick={onDelete} aria-label="წაშლა"><I.Trash /></button>
      <div
        className={`recent-fg ${drag ? '' : 'snap'}`}
        style={{ transform: `translateX(${x}px)` }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      >
        <I.Clock /> <span>{term}</span>
        {/* Visual polish: delete is visible, not swipe-only (swipe still works) */}
        {flags.visual && (
          <button className="recent-x" onPointerDown={(e) => e.stopPropagation()} onClick={onDelete} aria-label={`წაშლა: ${term}`}>
            <I.CloseRound width="18" height="18" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}

/* Category shortcut shown above results when the query names a category. */
function CatRow({ c, onOpen }) {
  const { flags } = useApp()
  return (
    <button className="sx-cat" onClick={() => onOpen({ catId: c.id })}>
      {flags.visual ? <span className="cl-ic"><img src={c.img2} alt="" draggable="false" /></span> : <img src={c.img} alt="" draggable="false" />}
      <span className="sx-cat-text">
        <span className="sx-cat-kicker">კატეგორია</span>
        <span className="sx-cat-name">{c.name}</span>
      </span>
      <I.ChevronRight />
    </button>
  )
}

/* All categories. Visual polish: the same row as the shortcut above results, a tile, the name, a chevron; no dividers. */
function CatList({ onOpen }) {
  const { flags } = useApp()
  return (
    <div className="cat-list">
      {categories.map((c) => (
        <button className="cat-li" key={c.id} onClick={() => onOpen({ catId: c.id })}>
          {flags.visual ? (
            <>
              <span className="cl-ic"><img src={c.img2} alt="" draggable="false" /></span>
              <span className="cl-name">{c.name}</span>
              <I.ChevronRight className="cl-chev" aria-hidden="true" />
            </>
          ) : (
            <><img src={c.img} alt="" draggable="false" /><span>{c.name}</span></>
          )}
        </button>
      ))}
    </div>
  )
}

/*
  Improved results (flags.search): Latin → Georgian transliteration, "did you mean",
  category shortcuts, and a no-results state that offers popular products and categories.
*/
function SmartResults({ q, r, onAdd, onOpen, onPick }) {
  const { flags } = useApp()
  // One line, the same words for a typo fix and for Latin typing: what you typed is already in the field.
  const fixed = r.corrected || r.shown
  const hint = fixed ? <p className="sx-hint">ნაჩვენებია: <b>{fixed}</b></p> : null
  // Visual polish: one or two results end in white space, so offer the category they live in.
  const more = flags.visual && r.prods.length <= 2 && !r.cats.length
    ? [...new Set(r.prods.map(catOfProduct).filter(Boolean))] : []
  const chips = r.alts.length > 0 && (
    <div className="sx-chips">
      <span>ხომ არ გულისხმობდით:</span>
      {r.alts.map((w) => <button key={w} className="sx-chip" onClick={() => onPick(w)}>{w}</button>)}
    </div>
  )

  if (r.prods.length) {
    return (
      <div className="results sx-results sx-fade">
        {hint}
        {chips}
        {r.cats.length > 0 && (
          <div className="sx-cats">{r.cats.map((c) => <CatRow key={c.id} c={c} onOpen={onOpen} />)}</div>
        )}
        <div className="grid3">
          {r.prods.map((p) => <ProductCard key={p.id} p={p} onAdd={onAdd} />)}
        </div>
        {more.length > 0 && (
          <div className="sx-more">
            <h3 className="sx-more-head">ნახე მეტი</h3>
            <div className="sx-cats">{more.map((c) => <CatRow key={c.id} c={c} onOpen={onOpen} />)}</div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="search-idle sx-none sx-fade">
      <div className="sx-msg">
        <I.Search size={26} />
        <div>
          <div className="sx-msg-title">„{r.corrected || q}“ ვერ მოიძებნა</div>
          <div className="sx-msg-sub">
            {r.cats.length ? 'ნახეთ კატეგორია ან აირჩიეთ ქვემოთ' : 'სცადეთ სხვა სიტყვა ან აირჩიეთ ქვემოთ'}
          </div>
        </div>
      </div>
      {r.cats.length > 0 && (
        <div className="sx-cats">{r.cats.map((c) => <CatRow key={c.id} c={c} onOpen={onOpen} />)}</div>
      )}
      <SectionHead title="პოპულარული პროდუქტები" onAll={() => onOpen({ title: 'პოპულარული პროდუქტები', items: popular })} />
      <ProductRow items={popular} onAdd={onAdd} />
      <h2 className="sec-title">კატეგორიები</h2>
      <CatList onOpen={onOpen} />
      <div style={{ height: 24 }} />
    </div>
  )
}

export default function Search({ onAdd, recent, setRecent, onOpen: onOpenProp }) {
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const inputRef = useRef(null)
  const app = useApp()
  const improved = !!app?.flags?.search
  const onOpen = onOpenProp || app?.openPage || (() => {})

  const query = q.trim().toLowerCase()
  const results = query ? all.filter((p) => p.name.toLowerCase().includes(query)) : []
  const smart = useMemo(() => (improved && query ? smartSearch(query, all, categories) : null), [improved, query])

  const remember = () => { const t = q.trim(); if (t) setRecent((r) => [t, ...r.filter((x) => x !== t)].slice(0, 5)) }
  const submit = (e) => {
    e.preventDefault()
    if (!query) return
    remember()
    inputRef.current?.blur()
  }
  // Improved search: using a result (add, open a category) saves the search too, since on a phone people rarely press the search key.
  // A "did you mean" chip only rewrites the query, so it doesn't count.
  const usedResult = (e) => { if (improved && query && e.target.closest('button') && !e.target.closest('.sx-chip')) remember() }

  return (
    <div className="screen">
      <form className={`search-top ${scrolled ? 'scrolled' : ''}`} onSubmit={submit}>
        <label className={`search-box ${focus ? 'focus' : ''}`}>
          <I.Search size={22} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            placeholder="მოძებნე პროდუქტი"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck="false"
          />
          {q && (
            <button type="button" className="clear" onMouseDown={(e) => e.preventDefault()} onClick={() => setQ('')}>
              <I.Close />
            </button>
          )}
        </label>
      </form>

      <div className="scroll" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)} onClickCapture={usedResult}>
        {query && improved ? (
          <SmartResults
            q={q.trim()} r={smart} onAdd={onAdd} onOpen={onOpen}
            onPick={(w) => { setQ(w); inputRef.current?.focus() }}
          />
        ) : query ? (
          results.length ? (
            <div className="results fade-in">
              <div className="grid3">
                {results.map((p) => <ProductCard key={p.id} p={p} onAdd={onAdd} />)}
              </div>
            </div>
          ) : (
            <div className="empty fade-in">
              <I.Search size={56} className="empty-ic" />
              <div className="empty-title">პროდუქტი არ მოიძებნა</div>
              <div className="empty-sub">სცადეთ სხვა საძიებო სიტყვის გამოყენება</div>
            </div>
          )
        ) : (
          <div className="search-idle fade-in">
            {recent.length > 0 && (
              <>
                <h2 className="sec-title">ბოლოს მოძებნილი</h2>
                <div className="recent">
                  {recent.map((t) => (
                    <RecentRow
                      key={t}
                      term={t}
                      onPick={(term) => { setQ(term); inputRef.current?.focus() }}
                      onDelete={() => setRecent((r) => r.filter((x) => x !== t))}
                    />
                  ))}
                </div>
              </>
            )}
            {/* Visual polish: idle is recent searches, then categories. Popular products stay in the no-results state. */}
            {!app?.flags?.visual && (
              <>
                <SectionHead title="პოპულარული პროდუქტები" onAll={() => onOpen({ title: 'პოპულარული პროდუქტები', items: popular })} />
                <ProductRow items={popular} onAdd={onAdd} />
              </>
            )}
            <h2 className="sec-title">კატეგორიები</h2>
            <CatList onOpen={onOpen} />
            <div style={{ height: 24 }} />
          </div>
        )}
      </div>
    </div>
  )
}
