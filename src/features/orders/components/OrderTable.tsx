import { PackageSearch, Pencil, Trash2 } from 'lucide-react'
import { formatInr } from '../../../shared/money'
import { orderAmounts, type Order, type OrderStatus } from '../model/orders'

const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' })
const statusTone: Record<OrderStatus, string> = {
  Pending: 'low', Processing: 'total', Shipped: 'total', Delivered: 'available', Cancelled: 'unavailable',
}

interface OrderTableProps {
  rows: Order[]
  filtered: boolean
  onClear: () => void
  onEdit: (order: Order) => void
  onDelete: (order: Order) => void
}

export function OrderTable({ rows, filtered, onClear, onEdit, onDelete }: OrderTableProps) {
  if (!rows.length) return (
    <div className="empty-state">
      <PackageSearch size={30} aria-hidden="true" />
      <h3>{filtered ? 'No matching orders' : 'No orders yet'}</h3>
      {filtered ? <button className="button secondary" onClick={onClear}>Clear filters</button> : <p>Use Add order to create a demo order.</p>}
    </div>
  )

  return (
    <div className="table-scroll" role="region" aria-label="Order table" tabIndex={0}>
      <table className="orders-table">
        <thead><tr>
          <th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Placed</th><th scope="col">Total</th>
          <th scope="col">Status</th><th scope="col" className="action-cell">Actions</th>
        </tr></thead>
        <tbody>
          {rows.map((order) => {
            const { total, discount } = orderAmounts(order.lines)
            return (
              <tr key={order.id}>
                <th scope="row"><span className="product-name">{order.number}</span>
                  <span className="product-sku">{order.lines.length} {order.lines.length === 1 ? 'product line' : 'product lines'}</span>
                </th>
                <td className="order-customer"><span className="product-name">{order.customerName}</span>
                  <span className="product-sku">{order.customerId}</span>
                </td>
                <td>{date.format(order.placedAt)}</td>
                <td className="numeric price-cell">{formatInr(total)}
                  {discount > 0 && <span className="product-sku">{formatInr(discount)} discount</span>}
                </td>
                <td><span className={`stock-badge ${statusTone[order.status]}`}>{order.status}</span></td>
                <td className="action-cell"><div className="row-actions">
                  <button className="icon-button row-button" type="button" aria-label={`Edit ${order.number}`}
                    onClick={() => onEdit(order)}><Pencil size={15} aria-hidden="true" /></button>
                  <button className="icon-button row-button delete-button" type="button" aria-label={`Delete ${order.number}`}
                    onClick={() => onDelete(order)}><Trash2 size={16} aria-hidden="true" /></button>
                </div></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
