import { useState, useRef, useEffect } from 'react'
import { Header, Row, SectionHead, ProductRow, RecipeCard } from '../components'
import { promos, popular, sale, dairy, drinks, banners, categories, recipes } from '../data'
import { useApp } from '../ctx'

export function HomeSkeleton() {
  return (
    <div className="skeleton">
      <div className="sk-row">
        <div className="sk sk-tile" /><div className="sk sk-tile" /><div className="sk sk-tile" />
      </div>
      <div className="sk-gap">
        <div className="sk sk-bar" />
        <div className="sk-row">
          <div className="sk sk-card" /><div className="sk sk-card" /><div className="sk sk-card" />
        </div>
      </div>
      <div className="sk sk-big" />
    </div>
  )
}

function Banner() {
  const [i, setI] = useState(0)
  const ref = useRef(null)
  // Three slides of the same creative so the dots and swipe behave like the real carousel
  const slides = [banners[0], banners[0], banners[0], banners[0]]
  useEffect(() => {
    const el = ref.current
    const on = () => setI(Math.round(el.scrollLeft / el.clientWidth))
    el.addEventListener('scroll', on, { passive: true })
    return () => el.removeEventListener('scroll', on)
  }, [])
  return (
    <div className="banner-wrap">
      <div className="banner" ref={ref}>
        {slides.map((src, k) => (
          <div className="banner-slide" key={k}><img src={src} alt="" draggable="false" /></div>
        ))}
      </div>
      <div className="dots">
        {slides.map((_, k) => <span key={k} className={k === i ? 'on' : ''} />)}
      </div>
    </div>
  )
}

export function CategoryGrid({ onOpen, limit }) {
  const { flags } = useApp()
  return (
    <div className="cat-grid">
      {categories.slice(0, limit).map((c) => (
        <button className="cat-card" key={c.id} onClick={() => onOpen?.(c)}>
          {/* .cat-ic is display: contents in "Before"; visual polish turns it into the grey tile */}
          <span className="cat-ic"><img src={flags.visual ? c.img2 : c.img} alt="" draggable="false" /></span>
          <span>{c.name}</span>
        </button>
      ))}
    </div>
  )
}

export default function Home({ loading, onAdd, onAddress, onOpen, headerExtra, mismatch }) {
  const { flags, setTab } = useApp()
  const recipeList = recipes.concat(recipes.map((r) => ({ ...r, id: r.id + 'b' })))
  const recipesSection = (
    <div id="home-recipes">
      <SectionHead title="პოპულარული რეცეპტები" onAll={() => onOpen({ title: 'პოპულარული რეცეპტები', items: recipeList, recipes: true })} />
      <Row>
        {recipeList.map((r) => <RecipeCard key={r.id} r={r} />)}
      </Row>
    </div>
  )
  return (
    <div className="screen with-header">
      <Header onAddress={onAddress} mismatch={mismatch} />
      <div className="scroll">
        {/* Inside the scroll, so the location banner scrolls away instead of staying pinned under the header */}
        {headerExtra}
        {loading ? (
          <HomeSkeleton />
        ) : (
          <div className="home fade-in">
            <Row className="promos">
              {promos.map((p) => (
                <div className={`promo ${p.bg ? 'partial' : ''}`} key={p.id} style={{ borderColor: p.border, background: p.bg }}>
                  <img src={p.img} alt="" draggable="false" />
                </div>
              ))}
            </Row>

            <SectionHead title="პოპულარული პროდუქტები" onAll={() => onOpen({ title: 'პოპულარული პროდუქტები', items: popular })} />
            <ProductRow items={popular} onAdd={onAdd} />

            <SectionHead title="საქციო შეთავაზებები" onAll={() => onOpen({ catId: 'c1' })} />
            <ProductRow items={sale} onAdd={onAdd} />

            <Banner />

            <SectionHead title="კვერცხი და რძის ნაწარმი" onAll={() => onOpen({ catId: 'c11' })} />
            <ProductRow items={dairy} onAdd={onAdd} />

            {/* Visual polish: 6 categories plus "ყველა" (to the full list in search), like every other section */}
            {flags.visual
              ? <SectionHead title="კატეგორიები" onAll={() => setTab('search')} />
              : <h2 className="sec-title">კატეგორიები</h2>}
            <CategoryGrid limit={flags.visual ? 6 : undefined} onOpen={(c) => onOpen({ catId: c.id })} />

            {!flags.visual && recipesSection}

            <SectionHead title="სასმელი" onAll={() => onOpen({ catId: 'c3' })} />
            <ProductRow items={drinks} onAdd={onAdd} />

            {/* Visual polish: recipes are inspiration, not sales, so they close the home screen */}
            {flags.visual && recipesSection}
            <div style={{ height: 24 }} />
          </div>
        )}
      </div>
    </div>
  )
}
