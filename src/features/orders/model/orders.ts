import type { Customer } from '../../customers/model/customers.ts'
import type { Product } from '../../products/model/catalog.ts'

export const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as const
const FULL_DISCOUNT_BASIS_POINTS = 10_000
export type OrderStatus = typeof ORDER_STATUSES[number]

export interface OrderLine {
  productId: string
  productName: string
  sku: string
  unitPricePaise: number
  quantity: number
  discountBasisPoints: number
}

export interface Order {
  id: string
  number: string
  customerId: string
  customerName: string
  status: OrderStatus
  placedAt: number
  lines: OrderLine[]
}

interface LineFields {
  productId: string
  quantity: string
  discountPercent: string
}

export interface OrderFields {
  customerId: string
  status: OrderStatus
  lines: LineFields[]
}

export interface OrderErrors {
  customerId?: string
  status?: string
  lines?: Array<Partial<Record<keyof LineFields, string>>>
  total?: string
}

export function orderSubtotal(lines: Pick<OrderLine, 'unitPricePaise' | 'quantity'>[]) {
  return lines.reduce((total, line) => total + line.unitPricePaise * line.quantity, 0)
}

export function isDiscountBasisPoints(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= FULL_DISCOUNT_BASIS_POINTS
}

export function parseDiscountPercent(input: string) {
  const value = input.trim()
  if (!value) return 0
  if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(value)) return null
  const basisPoints = Math.round(Number(value) * 100)
  return isDiscountBasisPoints(basisPoints) ? basisPoints : null
}

export function lineDiscount(subtotal: number, basisPoints: number) {
  const denominator = BigInt(FULL_DISCOUNT_BASIS_POINTS)
  return Number((BigInt(subtotal) * BigInt(basisPoints) + denominator / 2n) / denominator)
}

export function orderAmounts(lines: OrderLine[]) {
  const subtotal = orderSubtotal(lines)
  const discount = lines.reduce((total, line) => total + lineDiscount(line.unitPricePaise * line.quantity, line.discountBasisPoints), 0)
  return { subtotal, discount, total: subtotal - discount }
}

export function parseOrderQuantity(input: string) {
  const value = input.trim()
  const quantity = /^\d+$/.test(value) ? Number(value) : NaN
  return Number.isSafeInteger(quantity) && quantity > 0 ? quantity : null
}

export function orderFormFields(order?: Order): OrderFields {
  return {
    customerId: order?.customerId ?? '',
    status: order?.status ?? 'Pending',
    lines: order?.lines.map(({ productId, quantity, discountBasisPoints }) => ({
      productId, quantity: String(quantity), discountPercent: discountBasisPoints ? String(discountBasisPoints / 100) : '',
    })) ?? [{ productId: '', quantity: '1', discountPercent: '' }],
  }
}

export function orderProduct(productId: string, products: Product[], existing?: Order) {
  const previous = existing?.lines.find((line) => line.productId === productId)
  if (previous) return previous
  const product = products.find(({ id }) => id === productId)
  if (!product) return undefined
  return { productId: product.id, productName: product.name, sku: product.sku, unitPricePaise: product.pricePaise }
}

export function validateOrder(fields: OrderFields, customers: Customer[], products: Product[], existing?: Order) {
  const errors: OrderErrors = {}
  const customerName = fields.customerId === existing?.customerId
    ? existing.customerName
    : customers.find(({ id }) => id === fields.customerId)?.name
  if (!customerName) errors.customerId = 'Choose a customer.'
  if (!ORDER_STATUSES.includes(fields.status)) errors.status = 'Choose an order status.'
  const lines: OrderLine[] = []
  const seen = new Set<string>()
  const lineErrors = fields.lines.map(({ productId, quantity: input, discountPercent }) => {
    const lineError: NonNullable<OrderErrors['lines']>[number] = {}
    const product = orderProduct(productId, products, existing)
    const quantity = parseOrderQuantity(input)
    const discountBasisPoints = parseDiscountPercent(discountPercent)

    if (!product) lineError.productId = 'Choose a product.'
    else if (seen.has(productId)) lineError.productId = 'This product is already on the order.'
    if (quantity === null) lineError.quantity = 'Enter a positive whole number.'
    if (discountBasisPoints === null) lineError.discountPercent = 'Use 0–100 with up to two decimal places.'
    seen.add(productId)

    if (product && !lineError.productId && quantity !== null && discountBasisPoints !== null) {
      lines.push({ ...product, quantity, discountBasisPoints })
    }
    return lineError
  })

  if (!fields.lines.length) errors.total = 'Add at least one product.'
  if (lineErrors.some((error) => Object.keys(error).length > 0)) errors.lines = lineErrors
  if (!Number.isSafeInteger(orderSubtotal(lines))) errors.total = 'The order subtotal is too large.'
  if (!customerName || Object.keys(errors).length) return { order: null, errors }

  return { order: { customerId: fields.customerId, customerName, status: fields.status, lines }, errors }
}

export function filterOrders(orders: Order[], query: string, status: OrderStatus | '') {
  const search = query.trim().toLowerCase()
  return orders.filter((order) => (!status || order.status === status)
    && [order.number, order.customerId, order.customerName, ...order.lines.flatMap(({ productName, sku }) => [productName, sku])]
      .some((value) => value.toLowerCase().includes(search)))
    .sort((first, second) => second.placedAt - first.placedAt)
}
