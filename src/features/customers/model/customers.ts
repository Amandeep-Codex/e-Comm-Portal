import { moneyInputValue, parseInr } from '../../../shared/money.ts'

export const PAYMENT_TERMS = ['Due on receipt', 'Net 15', 'Net 30', 'Net 45', 'Net 60'] as const
export const NAME_LIMIT = 80
export const ADDRESS_LIMIT = 240
export const FIRST_CUSTOMER_NUMBER = 1001

export type PaymentTerm = typeof PAYMENT_TERMS[number]

export interface Customer {
  id: string
  name: string
  address: string
  paymentTerm: PaymentTerm
  creditLimitPaise: number
}

export interface CustomerFields {
  name: string
  address: string
  paymentTerm: string
  creditLimit: string
}

export type CustomerErrors = Partial<Record<keyof CustomerFields, string>>

export function customerIdFor(number: number) {
  return `CUST-${number}`
}

export function customerNumberFromId(id: string) {
  const match = /^CUST-([1-9]\d*)$/.exec(id)
  const number = Number(match?.[1])
  return Number.isSafeInteger(number) && number >= FIRST_CUSTOMER_NUMBER ? number : null
}

export function customerFormFields(customer?: Customer): CustomerFields {
  return {
    name: customer?.name ?? '',
    address: customer?.address ?? '',
    paymentTerm: customer?.paymentTerm ?? 'Due on receipt',
    creditLimit: customer ? moneyInputValue(customer.creditLimitPaise) : '0',
  }
}

export function validateCustomer(fields: CustomerFields) {
  const errors: CustomerErrors = {}
  const name = fields.name.trim()
  const address = fields.address.trim()
  const paymentTerm = PAYMENT_TERMS.find((term) => term === fields.paymentTerm)
  const creditLimitPaise = parseInr(fields.creditLimit)

  if (!name || name.length > NAME_LIMIT) errors.name = `Enter a customer name up to ${NAME_LIMIT} characters.`
  if (!address || address.length > ADDRESS_LIMIT) errors.address = `Enter a demo address up to ${ADDRESS_LIMIT} characters.`
  if (!paymentTerm) errors.paymentTerm = 'Choose a payment term.'
  if (creditLimitPaise === null) errors.creditLimit = 'Enter a nonnegative amount with up to two decimal places.'

  if (Object.keys(errors).length || !paymentTerm || creditLimitPaise === null) return { errors, customer: null }
  return { errors, customer: { name, address, paymentTerm, creditLimitPaise } }
}

export function filterCustomers(customers: Customer[], query: string) {
  const search = query.trim().toLowerCase()
  return customers.filter(({ id, name, address, paymentTerm }) =>
    [id, name, address, paymentTerm].some((value) => value.toLowerCase().includes(search)))
}
