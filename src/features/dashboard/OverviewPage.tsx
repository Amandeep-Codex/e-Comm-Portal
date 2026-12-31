import { useState } from 'react'
import { ArrowRight, Boxes, CircleAlert, CircleCheck, CircleX, IndianRupee, ShoppingBag, Users } from 'lucide-react'
import { formatInr } from '../../shared/money'
import { loadCustomers } from '../customers/data/storage'
import { loadOrders } from '../orders/data/storage'
import { ORDER_STATUSES } from '../orders/model/orders'
import type { Product } from '../products/model/catalog'
import { RecentOrders } from './components/RecentOrders'
import { summarizeOverview } from './model/overview'
import './overview.css'

const number = new Intl.NumberFormat('en-IN')
const availability = [
  { label: 'In Stock', tone: 'available', icon: CircleCheck },
  { label: 'Low Stock', tone: 'low', icon: CircleAlert },
  { label: 'Out of Stock', tone: 'unavailable', icon: CircleX },
] as const

export function OverviewPage({ products, catalogError }: { products: Product[]; catalogError: string }) {
  const [customerData] = useState(() => loadCustomers())
  const [orderData] = useState(() => loadOrders())
  const summary = summarizeOverview(products, orderData.orders, customerData.customers.length)
  const notices = [catalogError, customerData.error, orderData.error].filter(Boolean)

  const metrics = [
    { title: 'Order value', value: formatInr(summary.orderValuePaise), note: 'After discounts, excluding cancelled orders', icon: IndianRupee, tone: 'available' },
    { title: 'Orders', value: number.format(summary.orderCount), href: '#orders', icon: ShoppingBag, tone: 'total' },
    { title: 'Products', value: number.format(summary.inventory.total), href: '#products', icon: Boxes, tone: 'low' },
    { title: 'Customers', value: number.format(summary.customerCount), href: '#customers', icon: Users, tone: 'total' },
  ]

  return (
    <>
      <div className="page-heading">
        <div><h1>Overview</h1><p>Track orders, stock levels, and customers in one place.</p></div>
      </div>
      {notices.length > 0 && <p className="form-notice" role="alert">{notices.join(' ')}</p>}
      <section className="summary-grid overview-metrics" aria-label="Store totals">
        {metrics.map(({ title, value, href, note, icon: Icon, tone }) => (
          <div className="panel overview-metric" key={title}>
            <div className="overview-metric-heading">
              <span className={`summary-icon ${tone}`}><Icon size={18} aria-hidden="true" /></span>
              {href && <a href={href} className="icon-button overview-metric-link" aria-label={`View ${title.toLowerCase()}`}>
                <ArrowRight size={16} aria-hidden="true" />
              </a>}
            </div>
            <h2>{title}</h2>
            <strong>{value}</strong>
            {note && <p>{note}</p>}
          </div>
        ))}
      </section>
      <div className="overview-content">
        <RecentOrders orders={summary.recentOrders} />
        <div className="overview-side">
          <section className="panel overview-panel" aria-labelledby="order-status-title">
            <div className="overview-panel-heading"><h2 id="order-status-title">Order status</h2></div>
            <dl className="overview-status-list">
              {ORDER_STATUSES.map((status) => {
                const count = summary.orderStatuses[status]
                return <div className="overview-status" key={status}>
                  <dt>{status}</dt><dd>
                    {number.format(count)}
                    <span className="overview-status-track" aria-hidden="true">
                      <span style={{ width: `${summary.orderCount ? count / summary.orderCount * 100 : 0}%` }} />
                    </span>
                  </dd>
                </div>
              })}
            </dl>
          </section>
          <section className="panel overview-panel" aria-labelledby="stock-health-title">
            <div className="overview-panel-heading"><h2 id="stock-health-title">Inventory health</h2></div>
            <dl className="overview-stock-list">
              {availability.map(({ label, tone, icon: Icon }) => (
                <div key={label}>
                  <dt><span className={`summary-icon ${tone}`}><Icon size={15} aria-hidden="true" /></span>{label}</dt>
                  <dd>{number.format(summary.inventory.stocks[label])}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </>
  )
}
