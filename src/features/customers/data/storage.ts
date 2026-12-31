import { PAYMENT_TERMS, type Customer } from '../model/customers.ts'
import { seedCustomers } from './seed.ts'

export const CUSTOMER_KEY = 'stockroom.customers.v1'

function isCustomer(value: unknown): value is Customer {
  if (typeof value !== 'object' || value === null) return false
  const customer = value as Customer
  return typeof customer.id === 'string' && typeof customer.name === 'string'
    && typeof customer.address === 'string' && PAYMENT_TERMS.includes(customer.paymentTerm)
    && Number.isSafeInteger(customer.creditLimitPaise) && customer.creditLimitPaise >= 0
}

export function loadCustomers(storage?: Pick<Storage, 'getItem'>): { customers: Customer[]; error: string } {
  try {
    const stored = (storage ?? window.localStorage).getItem(CUSTOMER_KEY)
    if (stored === null) return { customers: seedCustomers, error: '' }
    const parsed: unknown = JSON.parse(stored)
    if (Array.isArray(parsed) && parsed.every(isCustomer)) return { customers: parsed, error: '' }
  } catch {
    return { customers: seedCustomers, error: 'Saved customers could not be loaded. Showing demo customers.' }
  }
  return { customers: seedCustomers, error: 'Saved customer records are invalid. Showing demo customers.' }
}

export function saveCustomers(customers: Customer[], storage: Pick<Storage, 'setItem'> = window.localStorage) {
  storage.setItem(CUSTOMER_KEY, JSON.stringify(customers))
}
