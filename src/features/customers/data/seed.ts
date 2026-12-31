import { FIRST_CUSTOMER_NUMBER, customerIdFor, type Customer } from '../model/customers.ts'

const examples: Customer[] = [
  {
    id: 'demo-maple', name: 'Demo Maple Retail',
    address: '14 Sample Market Lane\nDemo City 000101', paymentTerm: 'Net 30', creditLimitPaise: 5_000_000,
  },
  {
    id: 'demo-harbor', name: 'Demo Harbor Goods',
    address: '8 Mock Harbor Avenue\nDemo City 000102', paymentTerm: 'Net 15', creditLimitPaise: 2_500_000,
  },
  {
    id: 'demo-pine', name: 'Demo Pine Studio',
    address: '22 Example Pine Court\nSample Town 000103', paymentTerm: 'Due on receipt', creditLimitPaise: 0,
  },
  {
    id: 'demo-summit', name: 'Demo Summit Supply',
    address: '31 Fictional Summit Road\nSample Town 000104', paymentTerm: 'Net 45', creditLimitPaise: 10_000_000,
  },
  {
    id: 'demo-orbit', name: 'Demo Orbit Outlets',
    address: '6 Test Orbit Square\nDemo City 000105', paymentTerm: 'Net 60', creditLimitPaise: 15_000_000,
  },
]

export const seedCustomers = examples.map((customer, index) => ({
  ...customer, id: customerIdFor(FIRST_CUSTOMER_NUMBER + index),
}))

export const seedCustomerLegacyIds = Object.fromEntries(examples.map(({ id }, index) => [id, seedCustomers[index].id]))
