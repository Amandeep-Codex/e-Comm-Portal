import type { OrderStatus } from '../model/orders'

const statusTone: Record<OrderStatus, string> = {
  Pending: 'low', Processing: 'total', Shipped: 'total', Delivered: 'available', Cancelled: 'unavailable',
}

const orderDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' })

export function formatOrderDate(timestamp: number) {
  return orderDate.format(timestamp)
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`stock-badge ${statusTone[status]}`}>{status}</span>
}
