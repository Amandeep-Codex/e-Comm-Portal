import assert from 'node:assert/strict'
import { test } from 'node:test'
import { seedProducts } from '../src/features/products/data/seed.ts'
import {
  DEFAULT_FILTERS, filterCatalog, formatPrice, paginate, productFormFields,
  stockStatus, summarizeCatalog, validateProduct,
} from '../src/features/products/model/catalog.ts'

test('uses an inclusive threshold and reserves zero for out of stock', () => {
  assert.deepEqual([0, 1, 25, 26].map((quantity) => stockStatus(quantity)),
    ['Out of Stock', 'Low Stock', 'Low Stock', 'In Stock'])
  assert.equal(stockStatus(4, 3), 'In Stock')
})

test('summarizes the complete seeded catalog by stock and category', () => {
  const { total, stocks, categories } = summarizeCatalog(seedProducts)
  assert.equal(total, 24)
  assert.deepEqual(stocks, { 'In Stock': 16, 'Low Stock': 5, 'Out of Stock': 3 })
  assert.equal(Object.values(categories).reduce((sum, count) => sum + count, 0), total)
})

test('combines normalized search with category and status, then applies the requested sort', () => {
  const result = filterCatalog(seedProducts, { ...DEFAULT_FILTERS, query: ' ele-', category: 'Electronics', status: 'Low Stock', sort: 'price' })
  assert.deepEqual(result.map(({ sku }) => sku), ['ELE-1007', 'ELE-1002', 'ELE-1003'])

  const byName = filterCatalog(seedProducts, { ...DEFAULT_FILTERS, query: 'home & living', sort: 'name' })
  assert.deepEqual(byName.map(({ name }) => name), [
    'Ceramic Planter', 'Ceramic Studio Vase', 'LED Table Lamp', 'Linen Hand Towel', 'Stoneware Mug',
  ])
  assert.equal(filterCatalog(seedProducts, DEFAULT_FILTERS)[0].sku, 'ELE-1001')
})

test('clamps pagination after deletion and handles an empty result', () => {
  assert.deepEqual(paginate(seedProducts, 3).rows.length, 4)
  assert.equal(paginate(seedProducts.slice(0, 20), 3).page, 2)
  assert.deepEqual(paginate([], 3), { rows: [], page: 1, pageCount: 1, first: 0, last: 0 })
})

test('normalizes and validates SKU, quantity, category, and prices', () => {
  const source = seedProducts[0]
  const input = { ...productFormFields(source), sku: ' ele-1001 ' }
  assert.equal(validateProduct(input, seedProducts).errors.sku, 'This SKU is already in use.')
  assert.equal(validateProduct(input, seedProducts, source.id).product?.sku, 'ELE-1001')

  const result = validateProduct({ ...input, sku: 'new-1', price: '1250.05', quantity: '0' }, seedProducts)
  assert.equal(result.product?.pricePaise, 125005)
  assert.equal(result.product?.quantity, 0)
  assert.equal(formatPrice(12345678), '₹1,23,456.78')

  const { errors } = validateProduct({ ...input, price: '1.125', quantity: '-2', category: 'Invalid',
    imagePath: 'https://example.com/image.jpg' }, seedProducts, source.id)
  assert.deepEqual(Object.keys(errors).sort(), ['category', 'imagePath', 'price', 'quantity'])
})

test('accepts a blank image on create and removes a previously saved image on edit', () => {
  const existing = seedProducts[0]
  assert.ok(existing.imagePath)
  assert.equal(productFormFields().imagePath, '')

  const fields = { ...productFormFields(existing), imagePath: '' }
  const created = validateProduct({ ...fields, sku: 'NEW-IMAGELESS' }, seedProducts).product
  const edited = validateProduct(fields, seedProducts, existing.id).product

  assert.ok(created)
  assert.ok(edited)
  assert.equal(created.imagePath, undefined)
  assert.equal(edited.imagePath, undefined)
  const saved = JSON.parse(JSON.stringify({ ...existing, ...edited }))
  assert.equal(productFormFields(saved).imagePath, '')
})
