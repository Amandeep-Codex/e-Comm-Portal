import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CUSTOMER_KEY, loadCustomers, saveCustomers } from '../src/features/customers/data/storage.ts'
import { seedCustomers } from '../src/features/customers/data/seed.ts'
import { PAYMENT_TERMS, customerFormFields, filterCustomers, validateCustomer } from '../src/features/customers/model/customers.ts'
import { formatInr, moneyInputValue, parseInr } from '../src/shared/money.ts'

test('preloads fictional customers with searchable addresses and payment terms', () => {
  assert.equal(seedCustomers.length, 5)
  assert.deepEqual(new Set(seedCustomers.map(({ paymentTerm }) => paymentTerm)), new Set(PAYMENT_TERMS))
  assert.deepEqual(filterCustomers(seedCustomers, '  sample town ').map(({ id }) => id), ['demo-pine', 'demo-summit'])
  assert.equal(filterCustomers(seedCustomers, 'net 30')[0]?.id, 'demo-maple')
})

test('validates payment terms and stores exact nonnegative INR credit limits', () => {
  const fields = { ...customerFormFields(), name: ' Demo Nova ', address: ' 1 Mock Street\nDemo City ', creditLimit: '5000.05' }
  const result = validateCustomer(fields)
  assert.deepEqual(result.customer, {
    name: 'Demo Nova', address: '1 Mock Street\nDemo City', paymentTerm: 'Due on receipt', creditLimitPaise: 500005,
  })
  assert.ok(validateCustomer({ ...fields, creditLimit: '0' }).customer)
  assert.deepEqual(Object.keys(validateCustomer({
    name: ' ', address: '', paymentTerm: 'Net 999', creditLimit: '-5',
  }).errors).sort(), ['address', 'creditLimit', 'name', 'paymentTerm'])
  assert.ok(validateCustomer({ ...fields, creditLimit: '1.001' }).errors.creditLimit)
  assert.equal(formatInr(12345678), '₹1,23,456.78')
  assert.equal(parseInr(moneyInputValue(Number.MAX_SAFE_INTEGER)), Number.MAX_SAFE_INTEGER)
})

test('persists edits, preserves an empty directory, and leaves catalog storage alone', () => {
  const values = new Map([['stockroom.catalog.v1', 'product-data']])
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  assert.deepEqual(loadCustomers(storage).customers, seedCustomers)
  const updated = [{ ...seedCustomers[0], paymentTerm: 'Net 60', creditLimitPaise: 0 }]
  saveCustomers(updated, storage)
  assert.deepEqual(loadCustomers(storage), { customers: updated, error: '' })
  assert.equal(values.get('stockroom.catalog.v1'), 'product-data')

  saveCustomers([], storage)
  assert.deepEqual(loadCustomers(storage), { customers: [], error: '' })

  values.set(CUSTOMER_KEY, '{')
  assert.ok(loadCustomers(storage).error)
})
