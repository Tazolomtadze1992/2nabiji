import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Georgian subset only: Georgian glyphs use Noto Sans Georgian, Latin and digits fall back to the system (SF on Apple), like the app.
import '@fontsource/noto-sans-georgian/georgian-400.css'
import '@fontsource/noto-sans-georgian/georgian-500.css'
import '@fontsource/noto-sans-georgian/georgian-600.css'
import '@fontsource/noto-sans-georgian/georgian-700.css'
import './index.css'
import App from './App.jsx'
import Docs from './docs/Docs.jsx'
import { useDocRoute } from './docs/routes.js'

// #decisions and #system open the doc pages; any other hash is the prototype.
function Root() {
  const route = useDocRoute()
  return route ? <Docs route={route.route} sub={route.sub} /> : <App />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
