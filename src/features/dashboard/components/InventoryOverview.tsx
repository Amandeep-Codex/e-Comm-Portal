import { Boxes, CircleAlert, CircleCheck, CircleX } from 'lucide-react'
import { CATEGORIES, STOCK_STATUSES, summarizeCatalog, type Product, type StockStatus } from '../../products/model/catalog'

const number = new Intl.NumberFormat('en-IN')
const percent = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 1 })
const categoryColors = ['#45cfaa', '#578bfa', '#ad91fa', '#f1ae65', '#e881ac', '#8595a9']
const stockStyles = {
  'In Stock': { tone: 'available', icon: CircleCheck },
  'Low Stock': { tone: 'low', icon: CircleAlert },
  'Out of Stock': { tone: 'unavailable', icon: CircleX },
}

interface StockFilterProps {
  activeStatus: StockStatus | ''
  onToggleStatus: (status: StockStatus) => void
}

function CategoryChart({ total, categories }: Pick<ReturnType<typeof summarizeCatalog>, 'total' | 'categories'>) {
  let cumulative = 0
  const segments = CATEGORIES.flatMap((category, index) => {
    const count = categories[category]
    if (!count) return []
    const start = cumulative / total
    cumulative += count
    return [`${categoryColors[index]} ${start * 100}% ${cumulative / total * 100}%`]
  })
  const background = total ? `conic-gradient(${segments.join(', ')})` : 'var(--surface-raised)'

  return <section className="panel chart-card" aria-labelledby="category-chart-title">
    <h2 id="category-chart-title">Products by category</h2>
    <p className="section-caption">Share of the catalog by category</p>
    <div className="category-chart">
      <div className="donut" style={{ background }} aria-hidden="true">
        <div className="donut-center"><strong>{number.format(total)}</strong><span>Products</span></div>
      </div>
      <ul className="chart-legend" aria-label="Products per category">
        {CATEGORIES.map((category, index) => (
          <li key={category}>
            <span className="legend-dot" style={{ backgroundColor: categoryColors[index] }} />
            <span>{category}</span>
            <span className="legend-count" aria-label={`${number.format(categories[category])} products`}>{number.format(categories[category])}</span>
            <strong>{percent.format(total ? categories[category] / total : 0)}</strong>
          </li>
        ))}
      </ul>
    </div>
  </section>
}

function StockChart({ stocks, activeStatus, onToggleStatus }:
  Pick<ReturnType<typeof summarizeCatalog>, 'stocks'> & StockFilterProps) {
  const max = Math.max(...Object.values(stocks))
  const interval = Math.max(1, Math.ceil(max / 4))
  const ticks = [interval * 4, interval * 3, interval * 2, interval, 0]

  return <section className="panel chart-card" aria-labelledby="stock-chart-title">
    <h2 id="stock-chart-title">Stock status</h2>
    <p className="section-caption">Products by current availability</p>
    <div className="stock-chart">
      <div className="chart-grid" aria-hidden="true">
        {ticks.map((tick) => <div className="chart-grid-line" key={tick}><span>{number.format(tick)}</span></div>)}
      </div>
      <ul className="bars" aria-label="Products per stock status">
        {STOCK_STATUSES.map((status) => (
          <li className="bar-column" key={status}>
            <button type="button" className="bar-filter" aria-pressed={activeStatus === status}
              aria-controls="products-list" onClick={() => onToggleStatus(status)}>
              <span className="bar-track">
                <span className={`bar ${stockStyles[status].tone}`} style={{ height: `${stocks[status] / ticks[0] * 100}%` }}>
                  <strong>{number.format(stocks[status])}</strong>
                </span>
              </span>
              <span className="bar-label">{status}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  </section>
}

export function InventoryOverview({ products, activeStatus, onToggleStatus, onClearStatus }: {
  products: Product[]
  onClearStatus: () => void
} & StockFilterProps) {
  const summary = summarizeCatalog(products)
  return <>
    <section className="summary-grid" aria-label="Inventory summary">
      <button className="panel summary-card summary-filter" type="button" aria-pressed={activeStatus === ''}
        aria-controls="products-list" onClick={onClearStatus}>
        <span className="summary-icon total"><Boxes size={19} aria-hidden="true" /></span>
        <span><span className="summary-label">Total products</span><strong>{number.format(summary.total)}</strong></span>
      </button>
      {STOCK_STATUSES.map((status) => {
        const { tone, icon: Icon } = stockStyles[status]
        return <button className="panel summary-card summary-filter" key={status} type="button"
          aria-pressed={status === activeStatus} aria-controls="products-list" onClick={() => onToggleStatus(status)}>
          <span className={`summary-icon ${tone}`}><Icon size={19} aria-hidden="true" /></span>
          <span><span className="summary-label">{status}</span><strong>{number.format(summary.stocks[status])}</strong></span>
        </button>
      })}
    </section>
    <div className="chart-grid-layout">
      <CategoryChart {...summary} />
      <StockChart stocks={summary.stocks} activeStatus={activeStatus} onToggleStatus={onToggleStatus} />
    </div>
  </>
}
