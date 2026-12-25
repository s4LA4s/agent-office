import { make } from './dom'
import { tr } from '../hooks/tongue'
import type { Text } from '../hooks/tongue'

// Pages behind tabs, one seen at a time. All lie in one place, which is as high as the highest: so the tabs stay under the mouse. The arrow keys go from tab to tab.
export function newTabs(bar: HTMLElement, pages: HTMLElement, names: readonly { id: string; name: Text }[]) {
  bar.setAttribute('role', 'tablist')
  const all = names.map(({ id, name }) => {
    const [tab, page] = [make('button', '', tr(name)), make('div', 'choices')]
    Object.assign(tab, { type: 'button', id: `tab-${id}` })
    Object.assign(page, { id: `page-${id}` })
    tab.setAttribute('role', 'tab')
    tab.setAttribute('aria-controls', page.id)
    page.setAttribute('role', 'tabpanel')
    page.setAttribute('aria-labelledby', tab.id)
    bar.append(tab)
    pages.append(page)
    tab.onclick = () => show(id)

    return { id, tab, page }
  })
  function show(id: string) {
    for (const one of all) {
      one.page.classList.toggle('is-away', one.id !== id)
      one.tab.setAttribute('aria-selected', String(one.id === id))
      one.tab.tabIndex = one.id === id ? 0 : -1
    }
  }
  bar.onkeydown = event => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    const at = all.findIndex(one => one.tab === event.target)
    if (by === undefined || at < 0) return
    event.preventDefault()
    const next = all[(at + by + all.length) % all.length]!
    show(next.id)
    next.tab.focus()
  }
  show(names[0]!.id)

  return { show, pageOf: (id: string) => all.find(one => one.id === id)!.page }
}
