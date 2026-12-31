import { orderAmounts, type Order, type OrderStatus } from '../../orders/model/orders.ts'
import { summarizeCatalog, type Product } from '../../products/model/catalog.ts'

export function summarizeOverview(products: Product[], orders: Order[], customerCount: number) {
  const inventory = summarizeCatalog(products)
  const orderStatuses: Record<OrderStatus, number> = {
    Pending: 0, Processing: 0, Shipped: 0, Delivered: 0, Cancelled: 0,
  }
  let orderValuePaise = 0n

  for (const order of orders) {
    orderStatuses[order.status] += 1
    if (order.status !== 'Cancelled') orderValuePaise += BigInt(orderAmounts(order.lines).total)
  }

  return {
    inventory,
    customerCount,
    orderCount: orders.length,
    orderStatuses,
    orderValuePaise,
    recentOrders: [...orders].sort((first, second) => second.placedAt - first.placedAt).slice(0, 5),
  }
}
