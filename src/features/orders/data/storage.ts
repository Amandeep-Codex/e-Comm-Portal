import { loadCustomers } from '../../customers/data/storage.ts'
import { ORDER_STATUSES, isDiscountBasisPoints, orderSubtotal, type Order, type OrderLine } from '../model/orders.ts'
import { seedOrders } from './seed.ts'

export const ORDER_KEY = 'stockroom.orders.v1'

type StoredLine = Omit<OrderLine, 'discountBasisPoints'> & { discountBasisPoints?: number }
type StoredOrder = Omit<Order, 'lines'> & { lines: StoredLine[]; discountBasisPoints?: number }

function isLine(value: unknown): value is StoredLine {
  if (typeof value !== 'object' || value === null) return false
  const line = value as StoredLine
  return typeof line.productId === 'string' && typeof line.productName === 'string' && typeof line.sku === 'string'
    && Number.isSafeInteger(line.quantity) && line.quantity > 0
    && Number.isSafeInteger(line.unitPricePaise) && line.unitPricePaise >= 0
    && (line.discountBasisPoints === undefined || isDiscountBasisPoints(line.discountBasisPoints))
}

function isOrder(value: unknown): value is StoredOrder {
  if (typeof value !== 'object' || value === null) return false
  const order = value as StoredOrder
  return typeof order.id === 'string' && typeof order.number === 'string'
    && typeof order.customerId === 'string' && typeof order.customerName === 'string'
    && ORDER_STATUSES.includes(order.status)
    && typeof order.placedAt === 'number' && Number.isFinite(new Date(order.placedAt).getTime())
    && Array.isArray(order.lines) && order.lines.length > 0 && order.lines.every(isLine)
    && Number.isSafeInteger(orderSubtotal(order.lines))
    && (order.discountBasisPoints === undefined || isDiscountBasisPoints(order.discountBasisPoints))
}

export function loadOrders(storage?: Pick<Storage, 'getItem'>): { orders: Order[]; error: string } {
  try {
    const stored = (storage ?? window.localStorage).getItem(ORDER_KEY)
    if (stored === null) return { orders: seedOrders, error: '' }
    const parsed: unknown = JSON.parse(stored)
    if (Array.isArray(parsed) && parsed.every(isOrder)) {
      const { legacyIds } = loadCustomers(storage)
      const orders = parsed.map(({ discountBasisPoints: previousOrderRate, ...order }) => ({
        ...order,
        customerId: Object.hasOwn(legacyIds, order.customerId) ? legacyIds[order.customerId] : order.customerId,
        lines: order.lines.map((line) => ({ ...line, discountBasisPoints: line.discountBasisPoints ?? previousOrderRate ?? 0 })),
      }))
      return { orders, error: '' }
    }
  } catch {
    return { orders: seedOrders, error: 'Saved orders could not be loaded. Showing demo orders.' }
  }
  return { orders: seedOrders, error: 'Saved order records are invalid. Showing demo orders.' }
}

export function saveOrders(orders: Order[], storage: Pick<Storage, 'setItem'> = window.localStorage) {
  storage.setItem(ORDER_KEY, JSON.stringify(orders))
}
