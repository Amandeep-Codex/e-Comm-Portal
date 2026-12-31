import { seedCustomerLegacyIds, seedCustomers } from '../../customers/data/seed.ts'
import { seedProducts } from '../../products/data/seed.ts'
import type { Order, OrderStatus } from '../model/orders.ts'

const examples: [string, string, OrderStatus, [string, number][]][] = [
  ['ORD-1005', 'demo-maple', 'Pending', [['ELE-1001', 2], ['ELE-1004', 1]]],
  ['ORD-1004', 'demo-harbor', 'Processing', [['FAS-2002', 3]]],
  ['ORD-1003', 'demo-summit', 'Shipped', [['HOM-3001', 4], ['HOM-3003', 6]]],
  ['ORD-1002', 'demo-pine', 'Delivered', [['HOM-3002', 2]]],
  ['ORD-1001', 'demo-orbit', 'Cancelled', [['SPO-5001', 5]]],
]

export const seedOrders: Order[] = examples.map(([number, legacyCustomerId, status, items], index) => {
  const customerId = seedCustomerLegacyIds[legacyCustomerId]
  const customer = seedCustomers.find(({ id }) => id === customerId)
  if (!customer) throw new Error(`Missing demo customer ${customerId}`)
  return {
    id: `demo-${number}`, number, customerId, customerName: customer.name, status,
    placedAt: Date.UTC(2026, 11, 20 - index, 12),
    lines: items.map(([productId, quantity]) => {
      const product = seedProducts.find(({ id }) => id === productId)
      if (!product) throw new Error(`Missing demo product ${productId}`)
      return { productId, productName: product.name, sku: product.sku, unitPricePaise: product.pricePaise, quantity, discountBasisPoints: 0 }
    }),
  }
})
