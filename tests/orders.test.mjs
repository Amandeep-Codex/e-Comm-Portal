import assert from 'node:assert/strict'
import { test } from 'node:test'
import { seedCustomers } from '../src/features/customers/data/seed.ts'
import { CUSTOMER_KEY, loadCustomers, saveCustomers } from '../src/features/customers/data/storage.ts'
import { seedProducts } from '../src/features/products/data/seed.ts'
import { seedOrders } from '../src/features/orders/data/seed.ts'
import { ORDER_KEY, loadOrders, saveOrders } from '../src/features/orders/data/storage.ts'
import { filterOrders, lineDiscount, orderAmounts, orderFormFields, parseDiscountPercent, validateOrder } from '../src/features/orders/model/orders.ts'

test('filters fictional orders by status and product SKU or customer name', () => {
  assert.equal(seedOrders.length, 5)
  assert.equal(filterOrders(seedOrders, ' ele-1001 ', 'Pending')[0]?.number, 'ORD-1005')
  assert.equal(filterOrders(seedOrders, ' ele-1001 ', 'Delivered').length, 0)
  assert.equal(filterOrders(seedOrders, 'demo summit', '')[0]?.number, 'ORD-1003')
  assert.equal(filterOrders(seedOrders, 'cust-1001', '')[0]?.number, 'ORD-1005')
})

test('validates multi-product orders and calculates exact totals in paise', () => {
  const fields = orderFormFields(seedOrders[0])
  const result = validateOrder(fields, seedCustomers, seedProducts)
  assert.equal(orderAmounts(result.order.lines).total, 1_119_700)
  assert.equal(result.order.customerName, 'Demo Maple Retail')
  assert.equal(result.order.customerId, 'CUST-1001')
  const duplicateName = { ...seedCustomers[0], id: 'CUST-1006' }
  const byId = validateOrder({ ...fields, customerId: duplicateName.id }, [...seedCustomers, duplicateName], seedProducts)
  assert.equal(byId.order.customerId, 'CUST-1006')
  const invalid = validateOrder({
    customerId: '', status: 'Invalid', lines: [
      { productId: 'ELE-1001', quantity: '0', discountPercent: '' },
      { productId: 'ELE-1001', quantity: '2', discountPercent: '' },
      { productId: 'missing', quantity: '1.5', discountPercent: '' },
    ],
  }, seedCustomers, seedProducts)
  assert.equal(invalid.order, null)
  assert.ok(invalid.errors.customerId)
  assert.ok(invalid.errors.status)
  assert.ok(invalid.errors.lines[0].quantity)
  assert.ok(invalid.errors.lines[1].productId)
  assert.ok(invalid.errors.lines[2].productId && invalid.errors.lines[2].quantity)
  assert.ok(validateOrder({ ...fields, lines: [] }, seedCustomers, seedProducts).errors.total)
})

test('applies a separate percentage to each product line and rounds discounts to the nearest paise', () => {
  const fields = orderFormFields(seedOrders[0])
  fields.lines[0].discountPercent = '12.50'
  fields.lines[1].discountPercent = '20'
  const { order } = validateOrder(fields, seedCustomers, seedProducts)
  assert.deepEqual(order.lines.map(({ discountBasisPoints }) => discountBasisPoints), [1250, 2000])
  assert.deepEqual(orderAmounts(order.lines), { subtotal: 1_119_700, discount: 148_955, total: 970_745 })
  assert.deepEqual(orderFormFields({ ...seedOrders[0], ...order }).lines.map(({ discountPercent }) => discountPercent), ['12.5', '20'])
  assert.equal(lineDiscount(5, 1000), 1)
  assert.equal(lineDiscount(100, 10_000), 100)
  assert.equal(parseDiscountPercent(''), 0)
  assert.equal(parseDiscountPercent('.5'), 50)
  for (const discountPercent of ['-1', '100.01', '5.001', '1e1']) {
    fields.lines[0].discountPercent = discountPercent
    assert.ok(validateOrder(fields, seedCustomers, seedProducts).errors.lines[0].discountPercent)
  }
})

test('backfills legacy discounts onto product lines and persists independent rates', () => {
  const legacyOrder = {
    ...seedOrders[0], lines: seedOrders[0].lines.map(({ discountBasisPoints, ...line }) => line),
  }
  let stored = JSON.stringify([legacyOrder])
  const storage = { getItem: (key) => key === ORDER_KEY ? stored : null, setItem: (_, value) => { stored = value } }
  const rates = () => loadOrders(storage).orders[0].lines.map(({ discountBasisPoints }) => discountBasisPoints)
  assert.deepEqual(rates(), [0, 0])
  stored = JSON.stringify([{ ...legacyOrder, discountBasisPoints: 1250 }])
  assert.deepEqual(rates(), [1250, 1250])
  assert.equal(loadOrders(storage).orders[0].discountBasisPoints, undefined)
  const [first, second] = loadOrders(storage).orders[0].lines
  saveOrders([{ ...seedOrders[0], lines: [{ ...first, discountBasisPoints: 1000 }, { ...second, discountBasisPoints: 0 }] }], storage)
  assert.deepEqual(rates(), [1000, 0])
})

test('updates legacy order references while retaining archived customer snapshots', () => {
  const oldCustomer = { ...seedCustomers[0], id: 'old-uuid' }
  const oldOrder = { ...seedOrders[0], customerId: oldCustomer.id }
  const values = new Map([
    [CUSTOMER_KEY, JSON.stringify([oldCustomer])],
    [ORDER_KEY, JSON.stringify([oldOrder, { ...seedOrders[1], customerId: 'previously-deleted-uuid' }])],
  ])
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  const directory = loadCustomers(storage)
  assert.equal(loadOrders(storage).orders[0].customerId, 'CUST-1006')
  saveCustomers({ ...directory, customers: [] }, storage)
  const { orders } = loadOrders(storage)
  assert.equal(orders[0].customerId, 'CUST-1006')
  assert.equal(orders[0].customerName, oldOrder.customerName)
  assert.equal(orders[1].customerId, 'previously-deleted-uuid')
  assert.equal(orders[1].customerName, seedOrders[1].customerName)
})

test('retains customer and price snapshots when the source records change or are removed', () => {
  const existing = seedOrders[0]
  const products = seedProducts.filter(({ id }) => id !== existing.lines[1].productId)
    .map((product) => ({ ...product, pricePaise: 1 }))
  const fields = { ...orderFormFields(existing), status: 'Shipped' }
  const result = validateOrder(fields, [], products, existing)
  assert.equal(result.order.customerName, existing.customerName)
  assert.equal(result.order.status, 'Shipped')
  assert.deepEqual(result.order.lines, existing.lines)
  assert.ok(validateOrder(fields, [], products).errors.customerId)
})

test('keeps order history separate from customer and catalog records', () => {
  const values = new Map([['stockroom.catalog.v1', 'catalog'], ['stockroom.customers.v1', 'customers']])
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  assert.deepEqual(loadOrders(storage).orders, seedOrders)
  const updated = [{ ...seedOrders[0], status: 'Delivered' }]
  saveOrders(updated, storage)
  assert.deepEqual(loadOrders(storage).orders, updated)
  saveOrders([], storage)
  assert.deepEqual(loadOrders(storage), { orders: [], error: '' })
  assert.equal(values.get('stockroom.catalog.v1'), 'catalog')
  assert.equal(values.get('stockroom.customers.v1'), 'customers')
  values.set(ORDER_KEY, 'true')
  assert.ok(loadOrders(storage).error)
})
