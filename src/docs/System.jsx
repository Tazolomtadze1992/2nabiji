import '../visual.css'
import './system/system.css'
import { components } from './system/registry'
import { Overview, Typography, Colours, Spacing, Icons, Motion } from './system/Foundations'
import { ComponentsIndex, ComponentPage } from './system/Components'

/* Design system: #system (overview), #system/<foundation>, #system/components, #system/components/<slug>.
   Local only. Everything is read from index.css (:root) and visual.css (.v2); see system/tokens.js. */

const FOUNDATIONS = [
  ['typography', 'Typography', Typography],
  ['colors', 'Colours', Colours],
  ['spacing', 'Spacing', Spacing],
  ['icons', 'Icons', Icons],
  ['motion', 'Motion', Motion],
]

function Side({ sub }) {
  const link = (to, label) => {
    const href = to ? `#system/${to}` : '#system'
    return <li key={to}><a href={href} aria-current={sub === to ? 'page' : undefined}>{label}</a></li>
  }
  return (
    <nav className="ds-side" aria-label="Design system">
      <ul>{link('', 'Overview')}</ul>
      <h2>Foundations</h2>
      <ul>{FOUNDATIONS.map(([to, label]) => link(to, label))}</ul>
      <h2>Components</h2>
      <ul>
        {link('components', 'All components')}
        {components.map((c) => link(`components/${c.slug}`, c.title))}
      </ul>
    </nav>
  )
}

function Page({ sub }) {
  if (!sub) return <Overview />
  if (sub === 'components') return <ComponentsIndex />
  if (sub.startsWith('components/')) return <ComponentPage slug={sub.slice('components/'.length)} />
  const Found = FOUNDATIONS.find(([to]) => to === sub)?.[2]
  return Found ? <Found /> : <Overview />
}

export default function System({ sub = '' }) {
  const clean = sub.replace(/\/+$/, '')
  return (
    <div className="ds">
      <Side sub={clean} />
      <div className="ds-page"><Page sub={clean} /></div>
    </div>
  )
}
