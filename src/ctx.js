import { createContext, useContext } from 'react'

/*
  App-wide state shared with screens.
  cart:   { [productId]: qty }
  add(id), dec(id)
  flags:  Phase 2 before/after switches. false = "before" (the app today), true = "after" (improvement).
          { launch, search, zoge, stepper }
  openPage({ catId } | { title, items }), openZoge(), setTab(id)
  onFirstAdd: internal hook used by the launch improvement
*/
export const AppCtx = createContext(null)
export const useApp = () => useContext(AppCtx)
