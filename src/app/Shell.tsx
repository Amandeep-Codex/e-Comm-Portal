import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Archive, Boxes, LayoutDashboard, Menu, Moon, Package, PanelLeftClose, ShoppingBag, Sun, Tags, Users } from 'lucide-react'
import { SearchField } from '../shared/components/SearchField'

type Theme = 'dark' | 'light'
export type WorkspaceSection = 'overview' | 'products' | 'customers' | 'orders'
const THEME_KEY = 'stockroom.theme'
const sections = [
  { label: 'Overview', icon: LayoutDashboard, view: 'overview' },
  { label: 'Products', icon: Package, view: 'products' },
  { label: 'Categories', icon: Tags },
  { label: 'Inventory', icon: Archive },
  { label: 'Orders', icon: ShoppingBag, view: 'orders' },
  { label: 'Customers', icon: Users, view: 'customers' },
] as const
const sectionSearch = {
  products: { label: 'Search catalog', placeholder: 'Search by product, SKU, or category…' },
  customers: { label: 'Search customers', placeholder: 'Search by name, customer ID, address, or terms…' },
  orders: { label: 'Search orders', placeholder: 'Search by order, customer name or ID, or product…' },
}

function getTheme(): Theme {
  try {
    return window.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

type ShellProps = { children: ReactNode } & (
  | { section: 'overview'; query?: never; onSearch?: never }
  | { section: Exclude<WorkspaceSection, 'overview'>; query: string; onSearch: (query: string) => void }
)

export function Shell({ section, query, onSearch, children }: ShellProps) {
  const [theme, setTheme] = useState<Theme>(getTheme)
  const [navigationOpen, setNavigationOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useLayoutEffect(() => {
    if (navigationOpen) closeButton.current?.focus()
  }, [navigationOpen])

  function closeNavigation() {
    setNavigationOpen(false)
    menuButton.current?.focus()
  }

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      window.localStorage.setItem(THEME_KEY, next)
    } catch {
      // The active theme can still change when storage is blocked.
    }
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main" onClick={(event) => {
        event.preventDefault()
        main.current?.focus()
      }}>Skip to content</a>
      <aside id="sidebar" className={`sidebar ${navigationOpen ? 'sidebar-open' : ''}`} onKeyDown={(event) => {
        if (navigationOpen && event.key === 'Escape') closeNavigation()
      }}>
        <div className="brand">
          <div className="brand-icon"><Boxes size={21} aria-hidden="true" /></div>
          <div><strong>Stockroom</strong><span>Commerce admin</span></div>
          <button ref={closeButton} className="icon-button close-menu" type="button" aria-label="Close navigation"
            onClick={closeNavigation}><PanelLeftClose size={19} /></button>
        </div>
        <nav aria-label="Workspace navigation" className="side-nav">
          {sections.map((item) => {
            const { label, icon: Icon } = item
            if (!('view' in item)) return (
              <span className="nav-item" aria-disabled="true" key={label} title={`${label} is unavailable in this demo`}>
                <Icon size={18} aria-hidden="true" />{label}
              </span>
            )
            const current = item.view === section
            return (
              <a href={`#${item.view}`} aria-current={current ? 'page' : undefined} className={`nav-item${current ? ' current' : ''}`} key={label}
                onClick={() => {
                  if (!navigationOpen) return
                  setNavigationOpen(false)
                  main.current?.focus({ preventScroll: true })
                }}>
                <Icon size={18} aria-hidden="true" />{label}
              </a>
            )
          })}
        </nav>
        <div className="sidebar-footer"><span className="workspace-dot" /> Local workspace</div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button ref={menuButton} className="icon-button menu-button" type="button" aria-label={navigationOpen ? 'Collapse navigation' : 'Open navigation'}
            aria-expanded={navigationOpen} aria-controls="sidebar" onClick={() => navigationOpen ? closeNavigation() : setNavigationOpen(true)}><Menu size={20} /></button>
          {section !== 'overview' && <SearchField value={query} onChange={onSearch} {...sectionSearch[section]} />}
          <button className="icon-button theme-button" type="button" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </header>
        <main ref={main} id="main" tabIndex={-1} className="main-content">{children}</main>
      </div>
    </div>
  )
}
