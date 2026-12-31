import { FIRST_CUSTOMER_NUMBER, PAYMENT_TERMS, customerIdFor, customerNumberFromId, type Customer } from '../model/customers.ts'
import { seedCustomerLegacyIds, seedCustomers } from './seed.ts'

export const CUSTOMER_KEY = 'stockroom.customers.v1'

export interface CustomerDirectory {
  customers: Customer[]
  nextNumber: number
  legacyIds: Record<string, string>
}

const firstNewNumber = FIRST_CUSTOMER_NUMBER + seedCustomers.length

function seedDirectory(): CustomerDirectory {
  return { customers: seedCustomers, nextNumber: firstNewNumber, legacyIds: seedCustomerLegacyIds }
}

function isCustomer(value: unknown): value is Customer {
  if (typeof value !== 'object' || value === null) return false
  const customer = value as Customer
  return typeof customer.id === 'string' && typeof customer.name === 'string'
    && typeof customer.address === 'string' && PAYMENT_TERMS.includes(customer.paymentTerm)
    && Number.isSafeInteger(customer.creditLimitPaise) && customer.creditLimitPaise >= 0
}

function migrateLegacyDirectory(customers: Customer[]): CustomerDirectory {
  const legacyIds = new Map(Object.entries(seedCustomerLegacyIds))
  let nextNumber = firstNewNumber
  // Legacy records were prepended on creation. Assign IDs oldest first.
  const migrated = [...customers].reverse().map((customer) => {
    const existingId = legacyIds.get(customer.id)
    if (existingId) return { ...customer, id: existingId }
    const id = customerIdFor(nextNumber)
    nextNumber += 1
    legacyIds.set(customer.id, id)
    return { ...customer, id }
  })
  return { customers: migrated.reverse(), nextNumber, legacyIds: Object.fromEntries(legacyIds) }
}

function isDirectory(value: unknown): value is CustomerDirectory {
  if (typeof value !== 'object' || value === null) return false
  const directory = value as CustomerDirectory
  if (!Array.isArray(directory.customers) || !directory.customers.every(isCustomer)
    || !Number.isSafeInteger(directory.nextNumber) || directory.nextNumber < firstNewNumber
    || !directory.legacyIds || typeof directory.legacyIds !== 'object' || Array.isArray(directory.legacyIds)) return false

  const assignedIds = [...directory.customers.map(({ id }) => id), ...Object.values(directory.legacyIds)]
  return new Set(directory.customers.map(({ id }) => id)).size === directory.customers.length
    && assignedIds.every((id) => {
      const number = typeof id === 'string' ? customerNumberFromId(id) : null
      return number !== null && number < directory.nextNumber
    })
}

export function loadCustomers(storage?: Pick<Storage, 'getItem'>): CustomerDirectory & { error: string } {
  try {
    const stored = (storage ?? window.localStorage).getItem(CUSTOMER_KEY)
    if (stored === null) return { ...seedDirectory(), error: '' }
    const parsed: unknown = JSON.parse(stored)
    if (Array.isArray(parsed) && parsed.every(isCustomer)) return { ...migrateLegacyDirectory(parsed), error: '' }
    if (isDirectory(parsed)) return { ...parsed, error: '' }
  } catch {
    return { ...seedDirectory(), error: 'Saved customers could not be loaded. Showing demo customers.' }
  }
  return { ...seedDirectory(), error: 'Saved customer records are invalid. Showing demo customers.' }
}

export function addCustomer(directory: CustomerDirectory, data: Omit<Customer, 'id'>): CustomerDirectory {
  if (!Number.isSafeInteger(directory.nextNumber + 1)) throw new Error('Customer ID sequence exhausted')
  const customer = { ...data, id: customerIdFor(directory.nextNumber) }
  return { ...directory, customers: [customer, ...directory.customers], nextNumber: directory.nextNumber + 1 }
}

export function saveCustomers({ customers, nextNumber, legacyIds }: CustomerDirectory, storage: Pick<Storage, 'setItem'> = window.localStorage) {
  storage.setItem(CUSTOMER_KEY, JSON.stringify({ customers, nextNumber, legacyIds }))
}
