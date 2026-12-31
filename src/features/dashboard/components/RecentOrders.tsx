import { ArrowRight, ShoppingBag } from 'lucide-react'
import { formatInr } from '../../../shared/money'
import { formatOrderDate, OrderStatusBadge } from '../../orders/components/OrderStatusBadge'
import { orderAmounts, type Order } from '../../orders/model/orders'

export function RecentOrders({ orders }: { orders: Order[] }) {
  return (
    <section className="panel overview-panel overview-recent" aria-labelledby="recent-orders-title">
      <div className="overview-panel-heading">
        <h2 id="recent-orders-title">Recent orders</h2>
        <a className="overview-link" href="#orders">View all orders <ArrowRight size={15} aria-hidden="true" /></a>
      </div>
      {orders.length ? (
        <div className="table-scroll" role="region" aria-label="Recent orders table" tabIndex={0}>
          <table className="overview-order-table">
            <thead><tr>
              <th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Status</th>
              <th scope="col" className="overview-order-total">Total</th>
            </tr></thead>
            <tbody>
              {orders.map((order) => <tr key={order.id}>
                <th scope="row">
                  <span className="product-name">{order.number}</span>
                  <time className="product-sku" dateTime={new Date(order.placedAt).toISOString()}>{formatOrderDate(order.placedAt)}</time>
                </th>
                <td className="overview-customer">{order.customerName}</td>
                <td><OrderStatusBadge status={order.status} /></td>
                <td className="numeric overview-order-total">{formatInr(orderAmounts(order.lines).total)}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <ShoppingBag size={25} aria-hidden="true" />
          <h3>No orders yet</h3>
          <p>Orders will appear here as you add them.</p>
        </div>
      )}
    </section>
  )
}
