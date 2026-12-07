import { useEffect, useRef, useState } from 'react'
import { useDialKitController } from 'dialkit'

/* The whole demo control surface lives in one DialKit panel: before/after per improvement, launch replay,
   and the card tuning. Flags stay the source of truth (localStorage + #before / #after); the panel mirrors them. */

// Flag key -> panel label key (DialKit turns camelCase keys into labels). On = After.
const FLAG_KEYS = {
  launch: 'launch',
  search: 'search',
  zoge: 'deliveryCost',
  stepper: 'addOnPhoto',
  visual: 'visualPolish',
}
const CARDS_KEY = '2nabiji-cards'
const LOC_KEY = '2nabiji-loc'
const LOC_STYLES = ['header', 'card', 'now']
const DBAR_KEY = '2nabiji-dbar'
const DBAR_STYLES = ['dock', 'ring', 'mini', 'float']
const TAB_KEY = '2nabiji-tabbar-v2' // v2: bubble became the default
const TAB_STYLES = ['bubble', 'flat'] // first is the default
const SEC_KEY = '2nabiji-seclink'
const SEC_STYLES = ['row', 'chevron']
const saved = (key, list) => (list.includes(localStorage.getItem(key)) ? localStorage.getItem(key) : list[0])

const sameFlags = (a, b) => Object.keys(FLAG_KEYS).every((k) => !!a[k] === !!b[k])
const toFlags = (after) => Object.fromEntries(Object.entries(FLAG_KEYS).map(([f, k]) => [f, !!after[k]]))
const toAfter = (flags) => Object.fromEntries(Object.entries(FLAG_KEYS).map(([f, k]) => [k, !!flags[f]]))

export function useDemoDials(flags, setFlags, onReplay) {
  const replayRef = useRef(onReplay)
  replayRef.current = onReplay

  // Built once from the current flags, so the panel opens in the state the app is in.
  const [config] = useState(() => ({
    replayLaunch: { type: 'action', label: 'Replay launch' },
    allBefore: { type: 'action', label: 'All before' },
    allAfter: { type: 'action', label: 'All after' },
    openDecisions: { type: 'action', label: 'Decisions' },
    openSystem: { type: 'action', label: 'Design system' },
    after: toAfter(flags), // toggle on = "After" for that improvement
    // Improvement 1: how the address mismatch is shown once it's no longer a blocking modal
    locationBanner: {
      type: 'select',
      options: [
        { value: 'header', label: 'A · In header' },
        { value: 'card', label: 'B · Quiet card' },
        { value: 'now', label: 'Strip (first try)' },
      ],
      // A is the pick: the warning sits on the address it's about, nothing added to the screen
      default: saved(LOC_KEY, LOC_STYLES),
    },
    // Improvement 3: how the free-delivery progress shows while shopping
    deliveryBar: {
      type: 'select',
      options: [
        { value: 'dock', label: 'A · Docked' },
        { value: 'ring', label: 'B · Cart ring' },
        { value: 'mini', label: 'C · Docked, minimal' },
        { value: 'float', label: 'Floating (first try)' },
      ],
      default: saved(DBAR_KEY, DBAR_STYLES),
    },
    // Visual polish: tab bar. The rounded sheet with its own shadow is neither iOS 18 nor iOS 26.
    tabBar: {
      type: 'select',
      options: [
        { value: 'flat', label: '1 · Flat (iOS)' },
        { value: 'bubble', label: '2 · Bubble (Claude-style)' },
      ],
      default: saved(TAB_KEY, TAB_STYLES),
    },
    tabLabels: localStorage.getItem('2nabiji-tablabels-v2') === 'on', // default off = icons only (labels stay for screen readers)
    // Visual polish: section headers are one tap target. A keeps "ყველა ›"; B is "Title ›" (Apple Music, App Store).
    sectionLink: {
      type: 'select',
      options: [
        { value: 'row', label: 'A · Whole row, ყველა' },
        { value: 'chevron', label: 'B · Title ›' },
      ],
      default: saved(SEC_KEY, SEC_STYLES),
    },
    cards: {
      style: {
        type: 'select',
        options: [{ value: 'grey', label: 'Grey' }, { value: 'shadow', label: 'Shadow' }],
        default: localStorage.getItem(CARDS_KEY) || 'grey',
      },
      tileRadius: [20, 0, 32, 1], // one radius for every photo tile: products, promos, banner, recipes
      gap: [12, 4, 24, 1], // between cards in a row: 16 read too wide between the colour promo tiles; 12 by eye, as in Bolt
      badge: {
        inset: [8, 4, 16, 1], // same 8px margin as the + button in the opposite corner
        radius: [9, 0, 9, 1], // 9 = full pill (the badge is 18px tall)
      },
    },
  }))

  const dial = useDialKitController('2 Nabiji', config, {
    id: 'demo',
    onAction: (path) => {
      if (path === 'replayLaunch') replayRef.current?.()
      if (path === 'openDecisions') location.hash = 'decisions'
      if (path === 'openSystem') location.hash = 'system'
      if (path === 'allBefore') setFlags(toFlags({}))
      if (path === 'allAfter') setFlags(toFlags(Object.fromEntries(Object.values(FLAG_KEYS).map((k) => [k, true]))))
    },
  })
  const v = dial.values

  // Panel -> flags
  useEffect(() => {
    const next = toFlags(v.after)
    setFlags((f) => (sameFlags(f, next) ? f : { ...f, ...next }))
  }, [v.after])

  // Flags -> panel (hash routes, All before/after)
  useEffect(() => {
    if (!sameFlags(toFlags(dial.getValues().after), flags)) dial.setValues({ after: toAfter(flags) })
  }, [flags])

  useEffect(() => { localStorage.setItem(CARDS_KEY, v.cards.style) }, [v.cards.style])
  useEffect(() => { localStorage.setItem(LOC_KEY, v.locationBanner) }, [v.locationBanner])
  useEffect(() => { localStorage.setItem(DBAR_KEY, v.deliveryBar) }, [v.deliveryBar])
  useEffect(() => { localStorage.setItem(TAB_KEY, v.tabBar) }, [v.tabBar])
  useEffect(() => { localStorage.setItem('2nabiji-tablabels-v2', v.tabLabels ? 'on' : 'off') }, [v.tabLabels])
  useEffect(() => { localStorage.setItem(SEC_KEY, v.sectionLink) }, [v.sectionLink])

  return { ...v.cards, loc: v.locationBanner, dbar: v.deliveryBar, tabBar: v.tabBar, tabLabels: v.tabLabels, secLink: v.sectionLink }
}
