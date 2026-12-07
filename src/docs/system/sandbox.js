import { useCallback, useMemo, useState } from 'react'
import { products, stepOf } from '../../data'

/* A small stand-in for the app state in App.jsx, so real components (ProductCard, SectionHead, CategoryGrid)
   work inside a preview. All five improvements are on: these pages document the "After" design. */
export const FLAGS = { launch: true, search: true, zoge: true, stepper: true, visual: true }
const noop = () => {}
const round = (n) => Math.round(n * 100) / 100

export function useSandbox(initial = {}) {
  const [cart, setCart] = useState(initial)
  const [place, setPlace] = useState({ mode: 'delivery', id: 'home' })
  const [addrDetails, setAddrDetails] = useState({ home: { entrance: '2', floor: '5', apt: '18' } }) // as App.jsx seeds it
  const add = useCallback((id) => {
    setCart((c) => ({ ...c, [id]: round((c[id] || 0) + stepOf(products[id], FLAGS)) }))
  }, [])
  const dec = useCallback((id) => {
    setCart((c) => {
      const next = { ...c }
      const q = round((c[id] || 0) - stepOf(products[id], FLAGS))
      if (q > 0) next[id] = q
      else delete next[id]
      return next
    })
  }, [])
  const total = useMemo(() => Object.entries(cart).reduce((s, [id, q]) => s + products[id].price * q, 0), [cart])
  return useMemo(
    () => ({ cart, add, dec, total, flags: FLAGS, openPage: noop, openZoge: noop, setTab: noop, place, setPlace, addrDetails, setAddrDetails, cardLinked: false }),
    [cart, add, dec, total, place, addrDetails],
  )
}
