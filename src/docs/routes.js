import { useEffect, useState } from 'react'

// #decisions, #system, #system/colors, #system/components/product-card ...
export const DOC_ROUTES = ['decisions', 'system']
export const docRoute = () => {
  const [route, ...rest] = location.hash.replace('#', '').split('/')
  return DOC_ROUTES.includes(route) ? { route, sub: rest.join('/') } : null
}

export function useDocRoute() {
  const [r, setR] = useState(docRoute)
  useEffect(() => {
    const on = () => setR(docRoute())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return r
}
