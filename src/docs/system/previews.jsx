import { useState } from 'react'
import { ProductCard, ProductRow, SectionHead, Header, TabBar, Row } from '../../components'
import { CategoryGrid } from '../../screens/Home'
import { DeliveryBar, PointsNudge } from '../../improvements'
import { AddressSheetV2 } from '../../overlays'
import { products, popular, promos, recipes, banners, fmt } from '../../data'
import * as I from '../../icons'
import { Live, Sandbox, Pick, Shot } from './ui'

/* Live previews, one per component. Each renders the prototype's real component (or, where the markup lives
   inline in a screen, the same markup and class names) so index.css and visual.css draw it. */

const noop = () => {}

export function ProductCardPreview() {
  const [tile, setTile] = useState('grey')
  return (
    <>
      <Pick label="Tile" value={tile} onChange={setTile} options={[['grey', 'Grey'], ['shadow', 'White + shadow']]} />
      <Sandbox cart={{ milk: 2, potato: 1.5 }} className={`ds-states ${tile === 'shadow' ? 'cards-shadow' : ''}`}>
        <Shot label="Default"><ProductCard p={products.eggsZoge} /></Shot>
        <Shot label="On sale"><ProductCard p={products.banana} /></Shot>
        <Shot label="In cart"><ProductCard p={products.milk} /></Shot>
        <Shot label="In cart, by weight"><ProductCard p={products.potato} /></Shot>
        <Shot label="Out of stock"><ProductCard p={products.vOda1} /></Shot>
      </Sandbox>
      <h3>In a row</h3>
      <p className="ds-note">At phone width about 2.6 cards show, so the row reads as scrollable.</p>
      <Sandbox phone className="ds-pad-y"><ProductRow items={popular} /></Sandbox>
    </>
  )
}

// One stepper state, frozen, on an empty tile. The markup CornerStepper renders in components.jsx.
function StepperStill({ state, label, kg }) {
  return (
    <div className="pimg ds-still" inert>
      <div className={`cs cs-${state} ${kg ? 'cs-kg' : ''}`}>
        {state === 'empty' && <button className="cs-hit"><I.Plus /></button>}
        {state === 'folded' && <button className="cs-hit cs-num"><span>{label}</span></button>}
        {state === 'open' && (
          <>
            <button className="cs-btn"><I.Minus /></button>
            <span className="cs-q">{label}</span>
            <button className="cs-btn"><I.Plus /></button>
          </>
        )}
      </div>
    </div>
  )
}

export function StepperPreview() {
  return (
    <>
      <Live className="ds-states">
        <Shot label="Empty"><StepperStill state="empty" /></Shot>
        <Shot label="Open"><StepperStill state="open" label="2" /></Shot>
        <Shot label="Folded"><StepperStill state="folded" label="2" /></Shot>
        <Shot label="Folded, by weight"><StepperStill state="folded" label="1.5 კგ" kg /></Shot>
      </Live>
      <h3>Try it</h3>
      <p className="ds-note">Tap +. Leave it for 2.5 s and it folds. Tap the badge to open it again.</p>
      <Sandbox className="ds-states">
        <Shot label="Counts in pieces"><ProductCard p={products.borjomi} /></Shot>
        <Shot label="Counts in 0.5 kg"><ProductCard p={products.banana} /></Shot>
      </Sandbox>
    </>
  )
}

export function SectionHeaderPreview() {
  return (
    <Sandbox phone className="ds-pad-b">
      <div className="home">
        <SectionHead title="სასმელი" onAll={noop} />
        <SectionHead title="ხორცი, ნახევარფაბრიკატები და ზღვის პროდუქტები" onAll={noop} />
      </div>
    </Sandbox>
  )
}

export function CategoryTilePreview() {
  return (
    <Sandbox phone className="ds-pad-b">
      <div className="home">
        <SectionHead title="კატეგორიები" onAll={noop} />
        <CategoryGrid limit={6} />
      </div>
    </Sandbox>
  )
}

export function RecipeCardPreview() {
  return (
    <Live phone className="ds-pad-y">
      <Row>
        {recipes.map((r) => (
          <div className="recipe" key={r.id}>
            <span className="r-img"><img src={r.img2} alt="" draggable="false" /></span>
            <div className="r-body">
              <div className="r-cat">{r.cat}</div>
              <div className="r-name">{r.name}</div>
              <div className="r-time"><I.Clock width="16" height="16" /> {r.mins} წუთი</div>
            </div>
          </div>
        ))}
      </Row>
    </Live>
  )
}

export function PromoTilePreview() {
  return (
    <Live phone className="ds-pad-b">
      <Row className="promos">
        {promos.map((p) => (
          <div className={`promo ${p.bg ? 'partial' : ''}`} key={p.id} style={{ borderColor: p.border, background: p.bg }}>
            <img src={p.img} alt="" draggable="false" />
          </div>
        ))}
      </Row>
    </Live>
  )
}

export function BannerCardPreview() {
  return (
    <Live phone className="ds-pad-y">
      <div className="banner-wrap">
        <div className="banner">
          {[0, 1, 2, 3].map((k) => (
            <div className="banner-slide" key={k}><img src={banners[0]} alt="" draggable="false" /></div>
          ))}
        </div>
      </div>
    </Live>
  )
}

export function AppHeaderPreview() {
  return (
    <div className="ds-stack">
      <Shot label="Normal"><Sandbox phone><Header onAddress={noop} /></Sandbox></Shot>
      <Shot label="Address mismatch"><Sandbox phone><Header onAddress={noop} mismatch /></Sandbox></Shot>
    </div>
  )
}

export function AddressSheetPreview() {
  return (
    <>
      <p className="ds-note">Live: switch the tabs, search (try "kostava" or "ვაჟა") and pick a row. In the app the sheet closes 220 ms after the ✓ lands.</p>
      <Sandbox phone style={{ height: 480, overflow: 'hidden' }}><AddressSheetV2 open onClose={noop} /></Sandbox>
    </>
  )
}

export function DeliveryBarPreview() {
  const [total, setTotal] = useState(7.4)
  const [tab, setTab] = useState('home')
  return (
    <>
      <Pick label="Basket" value={total} onChange={setTotal} options={[[0, 'Empty'], [7.4, fmt(7.4)], [32, fmt(32)], [52.5, fmt(52.5)]]} />
      <Live phone className={`ds-bottom tb-flat dbar-dock ${total > 0 ? 'has-dbar' : ''}`} style={{ height: 168 }}>
        <DeliveryBar show={total > 0} total={total} onOpen={noop} variant="dock" />
        <TabBar tab={tab} setTab={setTab} total={total} bump />
      </Live>
    </>
  )
}

export function TabBarPreview({ initial = 'flat' }) {
  const [style, setStyle] = useState(initial)
  const [labels, setLabels] = useState('on')
  const [tab, setTab] = useState('home')
  return (
    <>
      <Pick label="Style" value={style} onChange={setStyle} options={[['flat', 'Flat'], ['bubble', 'Bubble']]} />
      <Pick label="Labels" value={labels} onChange={setLabels} options={[['on', 'On'], ['off', 'Off']]} />
      <Live phone className={`ds-bottom tb-${style} ${labels === 'off' ? 'tb-nolabels' : ''}`} style={{ height: 128 }}>
        <TabBar tab={tab} setTab={setTab} total={7.9} />
      </Live>
    </>
  )
}

export function PointsNudgePreview() {
  const [stamp, setStamp] = useState(1)
  return (
    <>
      <div className="ds-pick"><span>Hides after 7 s</span><button type="button" onClick={() => setStamp(Date.now())}>Show again</button></div>
      <Live phone className="ds-bottom" style={{ height: 104 }}>
        <PointsNudge stamp={stamp} points={74} onActivate={noop} onClose={() => setStamp(0)} />
      </Live>
    </>
  )
}
