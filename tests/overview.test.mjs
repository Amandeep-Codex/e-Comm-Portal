import assert from 'node:assert/strict'
import { test } from 'node:test'
import { summarizeOverview } from '../src/features/dashboard/model/overview.ts'
import { seedOrders } from '../src/features/orders/data/seed.ts'
import { seedProducts } from '../src/features/products/data/seed.ts'
import { formatInr } from '../src/shared/money.ts'

test('reports inventory and customer counts and values orders after line discounts', () => {
  const [pending, processing, , , cancelled] = seedOrders
  const discounted = { ...pending, lines: pending.lines.map((line) => ({ ...line, discountBasisPoints: 1000 })) }
  const summary = summarizeOverview(seedProducts, [processing, cancelled, discounted], 3)

  assert.equal(summary.orderValuePaise, 1_577_430n)
  assert.equal(summary.orderCount, 3)
  assert.equal(summary.customerCount, 3)
  assert.equal(summary.inventory.total, 24)
  assert.deepEqual(summary.inventory.stocks, { 'In Stock': 16, 'Low Stock': 5, 'Out of Stock': 3 })
  assert.deepEqual(summary.orderStatuses, { Pending: 1, Processing: 1, Shipped: 0, Delivered: 0, Cancelled: 1 })
  assert.deepEqual(summary.recentOrders.map(({ number }) => number), ['ORD-1005', 'ORD-1004', 'ORD-1001'])

  const afterCancellation = summarizeOverview(seedProducts, [processing, cancelled, { ...discounted, status: 'Cancelled' }], 3)
  assert.equal(afterCancellation.orderValuePaise, 569_700n)
  assert.equal(afterCancellation.orderCount, 3)
  assert.equal(afterCancellation.orderStatuses.Cancelled, 2)
})

test('limits recent orders to five and supports an empty workspace', () => {
  const additional = { ...seedOrders[0], id: 'new', number: 'ORD-1006', placedAt: seedOrders[0].placedAt + 1 }
  const summary = summarizeOverview([], [...seedOrders, additional], 0)
  assert.equal(summary.recentOrders.length, 5)
  assert.equal(summary.recentOrders[0].number, 'ORD-1006')
  assert.equal(summary.orderCount, 6)

  const empty = summarizeOverview([], [], 0)
  assert.equal(empty.orderValuePaise, 0n)
  assert.deepEqual(empty.recentOrders, [])
  assert.equal(empty.inventory.total, 0)
})

test('retains exact totals when multiple stored orders exceed the safe Number range together', () => {
  const template = seedOrders[0]
  const highest = { ...template.lines[0], unitPricePaise: Number.MAX_SAFE_INTEGER, quantity: 1 }
  const summary = summarizeOverview([], [
    { ...template, lines: [highest] },
    { ...template, id: 'second', lines: [{ ...highest, unitPricePaise: 2 }] },
  ], 1)
  assert.equal(summary.orderValuePaise, 9_007_199_254_740_993n)
  assert.equal(formatInr(summary.orderValuePaise), '₹9,00,71,99,25,47,409.93')
})
