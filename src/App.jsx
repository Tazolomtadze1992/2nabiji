import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { usePhoneScale } from './scale'
import { StatusBar, TabBar } from './components'
import Home from './screens/Home'
import Search from './screens/Search'
import Category from './screens/Category'
import Checkout from './screens/Checkout'
import CheckoutBefore from './screens/CheckoutBefore'
import Favourites from './screens/Favourites'
import { products, initialCart, initialRecent, stepOf, FREE_FROM } from './data'
import { AppCtx } from './ctx'
import { usePresence, MismatchModal, LoyaltyModal, AddressSheet, CategoryPicker } from './overlays'
import { LocationBanner, PointsNudge, DeliveryBar } from './improvements'
import { useFlags } from './DemoPanel'
import { useDemoDials } from './dials'
import { DialRoot } from 'dialkit'
import 'dialkit/styles.css'
import './visual.css'

// Screens built in parallel: load them if present so the app runs while they're in progress.
const mods = import.meta.glob('./screens/{Profile,Zoge,Cart}.jsx', { eager: true })
const pick = (n) => mods[`./screens/${n}.jsx`]?.default

function Stub({ title }) {
  return (
    <div className="screen">
      <div className="stub"><div className="stub-title">{title}</div></div>
    </div>
  )
}

/* Pushed page with slide-in from the right; keeps the last page rendered while it slides out. */
function PageLayer({ page, className = '', render }) {
  const [mounted, shown] = usePresence(!!page, 320)
  const last = useRef(page)
  if (page) last.current = page
  if (!mounted) return null
  return <div className={`page-layer ${className} ${shown ? 'in' : ''}`}>{render(last.current)}</div>
}

export default function App() {
  const [flags, setFlags] = useFlags()
  const scale = usePhoneScale()

  const [run, setRun] = useState(0) // bump to replay the launch sequence
  const [phase, setPhase] = useState('splash') // splash -> loading -> ready
  const [splashLeaving, setSplashLeaving] = useState(false)
  const [tab, setTabRaw] = useState('home')
  const [page, setPage] = useState(null) // { catId } | { title, items }
  const [zoge, setZoge] = useState(false)
  const [checkout, setCheckout] = useState(false) // polished checkout, pushed over the tabs
  const [ckDone, setCkDone] = useState(false) // leaving checkout after an order: it fades away instead of sliding back
  const [cart, setCart] = useState(initialCart)
  const [recent, setRecent] = useState(initialRecent)

  const [modal, setModal] = useState(null) // 'mismatch' | 'loyalty'
  const [cardLinked, setCardLinked] = useState(false) // 2x2 card: "კი" in the loyalty prompt links it (checkout shows the state)
  const [sheet, setSheet] = useState(null) // 'address' | 'catpicker'
  const [place, setPlace] = useState({ mode: 'delivery', id: 'home' }) // chosen in the address sheet
  // Courier details per saved address (entrance, floor, apt, note), edited in the address sheet and shown at checkout. Home is seeded, made up.
  const [addrDetails, setAddrDetails] = useState({ home: { entrance: '2', floor: '5', apt: '18' } })
  const [locBanner, setLocBanner] = useState(false)
  const [nudge, setNudge] = useState(null) // points nudge after first add (improvement 1)
  const launchDone = useRef(false) // loyalty prompt already shown this launch
  const nudged = useRef(false)
  const flagsRef = useRef(flags)
  flagsRef.current = flags

  /* ---------- Launch sequence ---------- */
  useEffect(() => {
    launchDone.current = false
    nudged.current = false
    setPhase('splash'); setSplashLeaving(false); setTabRaw('home'); setPage(null); setZoge(false)
    setModal(null); setSheet(null); setNudge(null); setLocBanner(false)
    const t = [
      setTimeout(() => setSplashLeaving(true), 1300),
      setTimeout(() => setPhase('loading'), 1600),
      // Today: a blocking modal over the loading skeleton (frame 7). Improvement: an inline banner.
      setTimeout(() => (flagsRef.current.launch ? setLocBanner(true) : setModal('mismatch')), 2000),
      setTimeout(() => setPhase('ready'), 2700),
    ]
    return () => t.forEach(clearTimeout)
  }, [run])

  // Today: once the address question is out of the way, the loyalty popup interrupts again (frame 39).
  const afterAddress = useCallback(() => {
    if (flagsRef.current.launch || launchDone.current) return
    launchDone.current = true
    setTimeout(() => setModal('loyalty'), 650)
  }, [])

  /* ---------- Cart ---------- */
  const total = useMemo(
    () => Object.entries(cart).reduce((s, [id, q]) => s + products[id].price * q, 0),
    [cart]
  )
  const add = useCallback((id) => {
    const step = stepOf(products[id], flagsRef.current)
    setCart((c) => ({ ...c, [id]: Math.round(((c[id] || 0) + step) * 100) / 100 }))
    // Improvement 1: the loyalty ask moves to the first add-to-cart, framed as a benefit.
    if (flagsRef.current.launch && !nudged.current) {
      nudged.current = true
      setNudge(Date.now())
    }
  }, [])
  const dec = useCallback((id) => {
    const step = stepOf(products[id], flagsRef.current)
    setCart((c) => {
      const n = { ...c }
      const q = Math.round(((n[id] || 0) - step) * 100) / 100
      if (q > 0) n[id] = q
      else delete n[id]
      return n
    })
  }, [])

  // The points nudge is about this order: once the cart is empty (cleared or emptied) it has nothing to count.
  useEffect(() => { if (total === 0) setNudge(null) }, [total])

  const setTab = useCallback((t) => { setTabRaw(t); setPage(null); setZoge(false); setCheckout(false) }, [])
  const openPage = useCallback((p) => setPage(p), [])
  const openZoge = useCallback(() => setZoge(true), [])
  const replay = () => { setCart(initialCart); setRun((r) => r + 1) }
  // All demo controls (before/after, replay, card tuning) live in one DialKit panel.
  const dials = useDemoDials(flags, setFlags, replay)

  // Switching the location-banner style in the panel brings the mismatch back, so each variant can be seen.
  const firstLoc = useRef(true)
  useEffect(() => {
    if (firstLoc.current) { firstLoc.current = false; return }
    if (flagsRef.current.launch) setLocBanner(true)
  }, [dials.loc])
  const mismatch = flags.launch && locBanner

  const ctx = {
    cart, add, dec, flags, total, openPage, openZoge, setTab,
    replaceCart: setCart, // clear and undo in the polished cart
    openCheckout: () => { setCkDone(false); setCheckout(true) },
    secLink: dials.secLink, // section header style when visual polish is on
    place, setPlace,
    addrDetails, setAddrDetails,
    openAddresses: () => setSheet('address'),
    openLoyalty: () => setModal('loyalty'),
    cardLinked,
  }

  const Profile = pick('Profile')
  const Zoge = pick('Zoge')
  const Cart = pick('Cart')
  const showSplash = phase === 'splash'
  const dbar = dials.dbar
  const showDbar = flags.zoge && dbar !== 'ring' && phase === 'ready' && total > 0 && !zoge && (tab === 'home' || tab === 'search')
  // Variant B: no bar; the cart tab carries the progress as a ring.
  const ringProgress = flags.zoge && dbar === 'ring' && phase === 'ready' && total > 0 ? Math.min(1, total / FREE_FROM) : null

  return (
    <AppCtx.Provider value={ctx}>
      <div className="stage">
        <div className="phone-col">
        <div className="phone-box" style={{ width: 417 * scale, height: 876 * scale }}>
          <div className="phone" style={{ transform: `scale(${scale})`, top: 12 * scale, left: 12 * scale }}>
            <div style={{ '--card-r': `${dials.tileRadius}px`, '--row-gap': `${dials.gap}px`, '--badge-in': `${dials.badge.inset}px`, '--badge-r': `${dials.badge.radius}px` }} className={`screen-root ${flags.visual ? 'v2' : ''} ${flags.visual && dials.style === 'shadow' ? 'cards-shadow' : ''} ${showDbar ? 'has-dbar' : ''} dbar-${dbar} tb-${flags.visual ? dials.tabBar : 'current'} ${flags.visual && !dials.tabLabels ? 'tb-nolabels' : ''}`}>
              <StatusBar dark={showSplash} />
              <div className="screens">
                {tab === 'home' && (
                  <Home
                    loading={phase !== 'ready'}
                    onAddress={() => setSheet('address')}
                    onOpen={openPage}
                    mismatch={mismatch && dials.loc === 'header'}
                    headerExtra={flags.launch && (
                      <LocationBanner open={locBanner} variant={dials.loc} onChange={() => setSheet('address')} onClose={() => setLocBanner(false)} />
                    )}
                  />
                )}
                {tab === 'search' && <Search recent={recent} setRecent={setRecent} onOpen={openPage} />}
                {tab === 'cart' && (Cart ? <Cart /> : <Stub title="კალათა" />)}
                {tab === 'fav' && <Favourites />}
                {tab === 'profile' && (Profile
                  ? <Profile onOpenZoge={openZoge} onOpenAddresses={() => setSheet('address')} onOpenLoyalty={() => setModal('loyalty')} />
                  : <Stub title="პროფილი" />)}

                <PageLayer
                  page={page}
                  render={(p) => (
                    <Category
                      catId={p.catId}
                      title={p.title}
                      items={p.items}
                      recipes={p.recipes}
                      onBack={() => setPage(null)}
                      onPickCategory={() => setSheet('catpicker')}
                    />
                  )}
                />
              </div>

              <TabBar tab={tab} setTab={setTab} total={total} bump={flags.stepper} progress={ringProgress} />

              <DeliveryBar show={showDbar} variant={dbar} total={total} onOpen={() => setTab('cart')} />

              <PointsNudge
                stamp={nudge}
                points={Math.round(total * 10)}
                onActivate={() => { setNudge(null); setModal('loyalty') }}
                onClose={() => setNudge(null)}
              />

              <PageLayer
                page={checkout ? true : null}
                className={`above-tabs ${ckDone ? 'exit-fade' : ''}`}
                render={() => {
                  const done = () => { setCkDone(true); setCart({}); setTab('home') }
                  return flags.visual ? <Checkout onBack={() => setCheckout(false)} onDone={done} /> : <CheckoutBefore onBack={() => setCheckout(false)} onDone={done} />
                }}
              />

              <PageLayer
                page={zoge && Zoge ? true : null}
                className="above-tabs"
                render={() => Zoge && <Zoge onBack={() => setZoge(false)} />}
              />

              <AddressSheet open={sheet === 'address'} onClose={() => { setSheet(null); setLocBanner(false); afterAddress() }} />
              <CategoryPicker
                open={sheet === 'catpicker'}
                onClose={() => setSheet(null)}
                onPick={(id) => { setSheet(null); setPage({ catId: id }) }}
              />
              <MismatchModal
                open={modal === 'mismatch'}
                onChange={() => { setModal(null); setTimeout(() => setSheet('address'), 180) }}
                onContinue={() => { setModal(null); afterAddress() }}
              />
              <LoyaltyModal
                open={modal === 'loyalty'}
                onYes={() => { setCardLinked(true); setModal(null) }}
                onNo={() => setModal(null)}
                onClose={() => setModal(null)}
              />

              {showSplash && <div className={`splash ${splashLeaving ? 'leave' : ''}`} />}
              <div className="home-indicator" />
            </div>
          </div>
        </div>
        </div>
        {/* DialKit hides itself in production builds by default; the deployed demo needs it */}
        <DialRoot position="top-left" theme="light" productionEnabled />
      </div>
    </AppCtx.Provider>
  )
}
